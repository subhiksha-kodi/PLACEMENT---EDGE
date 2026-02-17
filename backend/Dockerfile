# Backend Dockerfile
FROM python:3.10-slim

WORKDIR /app

# Install system dependencies for Tesseract, Magic, and spaCy
RUN apt-get update && apt-get install -y \
    tesseract-ocr \
    libmagic1 \
    libgl1 \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
RUN python -m spacy download en_core_web_sm

COPY . .

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
