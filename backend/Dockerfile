FROM python:3.11-slim

WORKDIR /app

# Install system dependencies if any library needs compiling
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copy core requirements list
COPY requirements-core.txt .

# Install dependencies
RUN pip install --no-cache-dir -r requirements-core.txt

# Copy backend source code
COPY . .

# Expose FastAPI default port
EXPOSE 8000

# Run uvicorn webserver
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
