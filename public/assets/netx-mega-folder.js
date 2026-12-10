// MEGA public-folder reader. The folder key stays in the browser; the server only sees the folder handle.
const subtle = globalThis.crypto.subtle;
const KINDS = {
  videos: "mp4 m4v mkv webm mov avi wmv flv ts m2ts mpg mpeg 3gp ogv".split(" "),
  images: "jpg jpeg png webp gif avif bmp heic svg".split(" "),
  audio: "mp3 m4a aac wav flac ogg opus wma".split(" "),
};
export const SECTION_LABELS = {
  videos: "Videos",
  images: "Images",
  audio: "Audio",
  files: "Files",
};
export function b64d(s) {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  const bin = atob(s),
    out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
const importKey = (raw) =>
  subtle.importKey("raw", raw, { name: "AES-CBC" }, false, ["encrypt", "decrypt"]);
const ZERO = new Uint8Array(16);
// WebCrypto has no raw AES-CBC/ECB: append one padding block so PKCS7 validates, then strip it.
async function cbcZero(key, data) {
  const pad = new Uint8Array(
    await subtle.encrypt(
      { name: "AES-CBC", iv: data.slice(data.length - 16) },
      key,
      new Uint8Array(0),
    ),
  );
  const joined = new Uint8Array(data.length + 16);
  joined.set(data);
  joined.set(pad.slice(0, 16), data.length);
  return new Uint8Array(
    await subtle.decrypt({ name: "AES-CBC", iv: ZERO }, key, joined),
  );
}
async function ecb(key, data) {
  const out = new Uint8Array(data.length);
  for (let i = 0; i < data.length; i += 16)
    out.set(await cbcZero(key, data.slice(i, i + 16)), i);
  return out;
}
export function kindOf(name) {
  const ext = (name.split(".").pop() || "").toLowerCase();
  for (const [k, list] of Object.entries(KINDS)) if (list.includes(ext)) return k;
  return "files";
}
export async function decodeNodes(nodes, folderKey) {
  const master = await importKey(b64d(folderKey));
  const out = [];
  for (const n of nodes) {
    if (!n || (n.t !== 0 && n.t !== 1) || typeof n.k !== "string" || !n.a) continue;
    try {
      const wrapped = b64d(n.k.split("/")[0].split(":").slice(1).join(":"));
      if (wrapped.length !== 16 && wrapped.length !== 32) continue;
      let k = await ecb(master, wrapped);
      if (k.length === 32) {
        const f = new Uint8Array(16);
        for (let i = 0; i < 16; i++) f[i] = k[i] ^ k[i + 16];
        k = f;
      }
      const raw = await cbcZero(await importKey(k), b64d(n.a));
      const text = new TextDecoder().decode(raw).replace(/\0+$/, "");
      if (!text.startsWith("MEGA{")) continue;
      const name = String(JSON.parse(text.slice(4)).n || "").slice(0, 300);
      if (name) out.push({ id: n.h, parent: n.p, dir: n.t === 1, name, size: n.s || 0, ts: n.ts || 0 });
    } catch {}
  }
  return out;
}
export function organize(decoded, handle, key) {
  const byId = new Map(decoded.map((n) => [n.id, n]));
  const root = byId.get(handle) || decoded.find((n) => n.dir && !byId.has(n.parent));
  const pathOf = (n) => {
    const parts = [];
    for (let p = byId.get(n.parent), i = 0; p && p !== root && i < 32; p = byId.get(p.parent), i++)
      parts.unshift(p.name);
    return parts.join(" / ");
  };
  const sections = { videos: [], images: [], audio: [], files: [] };
  for (const n of decoded) {
    if (n.dir) continue;
    const kind = kindOf(n.name);
    sections[kind].push({
      id: n.id,
      name: n.name,
      size: n.size,
      path: pathOf(n),
      kind,
      embed: `https://mega.nz/embed/${handle}#${key}/file/${n.id}`,
      open: `https://mega.nz/folder/${handle}#${key}/file/${n.id}`,
    });
  }
  const sort = (a, b) =>
    a.path.localeCompare(b.path, undefined, { numeric: true }) ||
    a.name.localeCompare(b.name, undefined, { numeric: true });
  for (const k in sections) sections[k].sort(sort);
  return { name: root ? root.name : "MEGA folder", sections };
}
export async function loadFolder(handle, key, signal) {
  const res = await fetch("/api/mega/folder?h=" + encodeURIComponent(handle), { signal });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Error(body.error || "Could not read the MEGA folder.");
  const decoded = await decodeNodes(body.nodes || [], key);
  if (!decoded.length)
    throw Error("Folder is empty, or the key in the link is wrong.");
  return organize(decoded, handle, key);
}
export function formatSize(n) {
  if (!n) return "";
  const u = ["B", "KB", "MB", "GB", "TB"];
  let i = 0;
  while (n >= 1024 && i < u.length - 1) (n /= 1024), i++;
  return (n >= 100 || i === 0 ? Math.round(n) : n.toFixed(1)) + " " + u[i];
}
