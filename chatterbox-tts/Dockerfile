FROM python:3.9-slim

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    ffmpeg \
    libsndfile1 \
    git \
    wget \
    unzip \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first for better caching
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Download unidic for MeloTTS
RUN python -m unidic download

# Create directories
RUN mkdir -p /app/checkpoints_v2 /tmp/audio

# Copy the server script
COPY server.py .
COPY download_checkpoints.py .

# Download OpenVoice V2 checkpoints
RUN python download_checkpoints.py

# Expose port
EXPOSE 8000

# Set environment variables
ENV PYTHONUNBUFFERED=1
ENV CHECKPOINTS_DIR=/app/checkpoints_v2
ENV AUDIO_DIR=/tmp/audio

# Start the server
CMD ["uvicorn", "server:app", "--host", "0.0.0.0", "--port", "8000"]
