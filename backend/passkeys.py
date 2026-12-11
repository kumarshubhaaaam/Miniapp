"""Administrator WebAuthn: single-use challenge, HTTPS origin, UV required."""
import json, os, secrets, time
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import Field
from . import auth
from .db import database, audit
from .models import Model
router=APIRouter(prefix='/api/admin/passkeys')
def lib():
    try:import webauthn; return webauthn
    except ImportError:raise HTTPException(503,'WebAuthn dependency unavailable')
def rp():
    host=os.getenv('NX_ADMIN_HOST','').strip().lower()
    if not host or ':' in host or '/' in host:raise HTTPException(503,'Dedicated HTTPS admin host required')
    return host

def origin(request):
    if request.headers.get('origin')!='https://'+rp():raise HTTPException(403,'Invalid origin')

def challenge(purpose,username,options):
    ident=secrets.token_urlsafe(32)
    with database(True) as db:
        db.execute('DELETE FROM nx_challenges WHERE expires<=?',(int(time.time()),))
        db.execute('INSERT INTO nx_challenges VALUES(?,?,?,?,?)',(ident,purpose,username,options.challenge,int(time.time())+180))
    return {'challenge_id':ident,'options':json.loads(lib().options_to_json(options))}
def consume(ident,purpose,username=None):
    with database(True) as db:
        row=db.execute('SELECT * FROM nx_challenges WHERE id=? AND purpose=? AND expires>?',(ident,purpose,int(time.time()))).fetchone()
        if not row or (username is not None and row['username']!=username):raise HTTPException(400,'Expired or invalid challenge')
        db.execute('DELETE FROM nx_challenges WHERE id=?',(ident,))
    return row
class Finish(Model):
    challenge_id:str=Field(max_length=100)
    credential:dict
class Start(Model):
    username:str=Field(min_length=1,max_length=100)
class Register(Model):
    password:str=Field(min_length=1,max_length=256)
@router.post('/register/options')
def register_options(data:Register,request:Request,user=Depends(auth.current)):
    origin(request); w=lib()
    from webauthn.helpers.structs import AuthenticatorSelectionCriteria, UserVerificationRequirement, ResidentKeyRequirement, PublicKeyCredentialDescriptor
    auth.rate('passkey-register:'+user['username'],10,300)
    with database() as db:
        row=db.execute('SELECT * FROM admins WHERE username=?',(user['username'],)).fetchone()
        salt,expected=row['password_hash'].split('.')
        import hmac
        if not hmac.compare_digest(auth.derive(data.password,salt),expected):raise HTTPException(401,'Incorrect password')
        keys=[PublicKeyCredentialDescriptor(id=r[0]) for r in db.execute('SELECT id FROM nx_passkeys WHERE admin_id=?',(row['id'],))]
    options=w.generate_registration_options(rp_id=rp(),rp_name='NetXStream Admin',user_id=str(row['id']).encode(),user_name=user['username'],exclude_credentials=keys,authenticator_selection=AuthenticatorSelectionCriteria(user_verification=UserVerificationRequirement.REQUIRED,resident_key=ResidentKeyRequirement.PREFERRED))
    return challenge('register',user['username'],options)
@router.post('/register/finish')
def register_finish(data:Finish,request:Request,user=Depends(auth.current)):
    origin(request); w=lib(); row=consume(data.challenge_id,'register',user['username'])
    try:v=w.verify_registration_response(credential=data.credential,expected_challenge=row['challenge'],expected_origin='https://'+rp(),expected_rp_id=rp(),require_user_verification=True)
    except Exception:raise HTTPException(400,'Passkey registration could not be verified')
    with database(True) as db:
        admin=db.execute('SELECT id FROM admins WHERE username=?',(user['username'],)).fetchone()
        db.execute('INSERT INTO nx_passkeys VALUES(?,?,?,?)',(v.credential_id,admin[0],v.credential_public_key,v.sign_count));audit(db,user['username'],'Register passkey','WebAuthn')
    return {'ok':True}
@router.post('/login/options')
def login_options(data:Start,request:Request):
    origin(request); w=lib()
    from webauthn.helpers.structs import PublicKeyCredentialDescriptor,UserVerificationRequirement
    auth.rate('passkey-login:'+request.client.host,20,300)
    with database() as db:keys=[PublicKeyCredentialDescriptor(id=r[0]) for r in db.execute('SELECT k.id FROM nx_passkeys k JOIN admins a ON a.id=k.admin_id WHERE username=?',(data.username,))]
    if not keys:keys=[PublicKeyCredentialDescriptor(id=secrets.token_bytes(32))]
    return challenge('login',data.username,w.generate_authentication_options(rp_id=rp(),allow_credentials=keys,user_verification=UserVerificationRequirement.REQUIRED))
@router.post('/login/finish')
def login_finish(data:Finish,request:Request,response:Response):
    origin(request); w=lib(); auth.rate('passkey-finish:'+request.client.host,20,300); ch=consume(data.challenge_id,'login')
    try:ident=w.base64url_to_bytes(data.credential['id'])
    except Exception:raise HTTPException(401,'Invalid passkey')
    with database(True) as db:
        row=db.execute('SELECT k.*,a.username FROM nx_passkeys k JOIN admins a ON a.id=k.admin_id WHERE k.id=? AND a.username=?',(ident,ch['username'])).fetchone()
        if not row:raise HTTPException(401,'Invalid passkey')
        try:v=w.verify_authentication_response(credential=data.credential,expected_challenge=ch['challenge'],expected_rp_id=rp(),expected_origin='https://'+rp(),credential_public_key=row['public_key'],credential_current_sign_count=row['counter'],require_user_verification=True)
        except Exception:raise HTTPException(401,'Passkey verification failed')
        db.execute('UPDATE nx_passkeys SET counter=? WHERE id=?',(v.new_sign_count,ident))
        token,csrf=secrets.token_urlsafe(32),secrets.token_urlsafe(32)
        db.execute('DELETE FROM sessions WHERE expires<=? OR token=?',(int(time.time()),auth.digest(request.cookies.get(auth.COOKIE,''))))
        db.execute('INSERT INTO sessions VALUES(?,?,?,?)',(auth.digest(token),row['admin_id'],csrf,int(time.time())+auth.TTL))
        audit(db,row['username'],'Sign in with passkey',row['username'])
    response.set_cookie(auth.COOKIE,token,max_age=auth.TTL,httponly=True,samesite='strict',secure=True,path='/api/admin')
    return {'username':row['username'],'csrf':csrf}
@router.get('')
def list_keys(user=Depends(auth.current)):
    import base64
    with database() as db:return [{'id':base64.urlsafe_b64encode(r[0]).decode().rstrip('=')} for r in db.execute('SELECT k.id FROM nx_passkeys k JOIN admins a ON a.id=k.admin_id WHERE a.username=?',(user['username'],))]
@router.delete('/{ident}')
def revoke(ident:str,request:Request,user=Depends(auth.current)):
    origin(request);w=lib()
    try:key=w.base64url_to_bytes(ident)
    except Exception:raise HTTPException(400,'Invalid passkey')
    with database(True) as db:
        db.execute('DELETE FROM nx_passkeys WHERE id=? AND admin_id=(SELECT id FROM admins WHERE username=?)',(key,user['username']));audit(db,user['username'],'Revoke passkey','WebAuthn')
    return {'ok':True}
