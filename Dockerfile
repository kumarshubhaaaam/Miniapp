FROM python:3.12-slim AS frontend
WORKDIR /app
COPY requirements-build.lock .
RUN pip install --no-cache-dir -r requirements-build.lock
COPY public public
COPY stable-admin-dist stable-admin-dist
COPY tools/build.py tools/build.py
RUN python tools/build.py

FROM python:3.12-slim
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 NX_DATA=/app/data
WORKDIR /app
COPY requirements.lock .
RUN pip install --no-cache-dir -r requirements.lock && groupadd -g 10001 nx && useradd --no-log-init -u 10001 -g nx nx && install -d -m 0700 -o nx -g nx /app/data
COPY backend backend
COPY --from=frontend /app/dist dist
RUN chmod -R a+rX /app/dist
USER nx
EXPOSE 8000
CMD ["uvicorn","backend.main:app","--host","0.0.0.0","--port","8000","--no-proxy-headers"]
