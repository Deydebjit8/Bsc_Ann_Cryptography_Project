FROM python:3.13-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

EXPOSE 8000

# DATABASE_URL is supplied by docker-compose / the platform; PORT lets the
# container adapt to hosts (Render, Railway, Cloud Run, ...) that inject it.
CMD uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}
