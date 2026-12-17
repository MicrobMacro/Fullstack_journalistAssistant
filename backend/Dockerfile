FROM python:3.12-slim

WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app
COPY alembic.ini .
COPY migrations ./migrations

CMD ["sh", "-ec", "python -m alembic upgrade head; if [ -z \"$JWT_SECRET\" ]; then JWT_SECRET=$(python -c 'import secrets; print(secrets.token_urlsafe(48))'); export JWT_SECRET; fi; exec uvicorn app.main:app --host 0.0.0.0 --port 8000"]
