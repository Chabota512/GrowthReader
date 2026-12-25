# Voice Training & TTS Setup Guide

This guide explains how to set up and use the Chatterbox TTS service for custom voice training and text-to-speech generation in the Think and Grow Rich app.

## 📋 Table of Contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Quick Start with Docker](#quick-start-with-docker)
- [Alternative: Local Python Setup](#alternative-local-python-setup)
- [Training Custom Voice Models](#training-custom-voice-models)
- [Using Custom Voices in the App](#using-custom-voices-in-the-app)
- [Troubleshooting](#troubleshooting)
- [Advanced Configuration](#advanced-configuration)

## 🎯 Overview

The voice training feature allows you to create personalized text-to-speech voices for reading books. The system uses Chatterbox TTS for high-quality voice synthesis with custom voice models.

**Key Features:**
- Train custom voices using audio samples
- Generate natural-sounding speech from text
- Seamless integration with the reading experience
- Fallback to browser TTS if service unavailable

## 📦 Prerequisites

### For Docker Setup (Recommended)
- [Docker](https://docs.docker.com/get-docker/) (version 20.10 or later)
- [Docker Compose](https://docs.docker.com/compose/install/) (version 1.29 or later)
- At least 4GB of available RAM
- 2GB of free disk space

### For Local Python Setup
- Python 3.11 or later
- pip (Python package manager)
- ffmpeg (for audio processing)
- 2GB of free disk space

## 🚀 Quick Start with Docker

### Step 1: Prepare the Environment

1. **Create the voice models directory:**
   ```bash
   mkdir -p voice-models
   ```

2. **Create audio output directory (optional):**
   ```bash
   mkdir -p audio-output
   ```

### Step 2: Build and Start the TTS Service

1. **Build the Docker image:**
   ```bash
   cd chatterbox-tts
   docker build -t chatterbox-tts .
   ```

2. **Start the service using Docker Compose:**
   ```bash
   cd ..  # Return to project root
   docker-compose up -d
   ```

3. **Verify the service is running:**
   ```bash
   curl http://localhost:8000/health
   ```
   
   You should see:
   ```json
   {
     "status": "healthy",
     "service": "chatterbox-tts",
     "version": "1.0.0"
   }
   ```

### Step 3: Configure the Main Application

1. **Set the environment variable:**
   
   Create or update your `.env` file in the project root:
   ```bash
   TTS_SERVICE_URL=http://localhost:8000
   ```

2. **Restart your application:**
   ```bash
   npm run dev
   ```

### Step 4: Test the Integration

The app will automatically detect the TTS service. When you use the audio features, it will:
- ✅ Use Chatterbox TTS if the service is available
- 🔄 Fall back to browser TTS if the service is unavailable

## 🐍 Alternative: Local Python Setup

If you prefer not to use Docker, you can run the TTS service directly with Python.

### Step 1: Install System Dependencies

**On Ubuntu/Debian:**
```bash
sudo apt-get update
sudo apt-get install -y python3.11 python3-pip ffmpeg libsndfile1
```

**On macOS:**
```bash
brew install python@3.11 ffmpeg libsndfile
```

**On Windows:**
- Install [Python 3.11](https://www.python.org/downloads/)
- Install [FFmpeg](https://ffmpeg.org/download.html)

### Step 2: Install Python Dependencies

```bash
cd chatterbox-tts
pip install chatterbox-tts fastapi uvicorn python-multipart
```

### Step 3: Start the Server

```bash
python server.py
```

The server will start on `http://localhost:8000`.

### Step 4: Configure the App

Set the environment variable:
```bash
export TTS_SERVICE_URL=http://localhost:8000
```

Or add it to your `.env` file as shown in the Docker setup.

## 🎤 Training Custom Voice Models

### What You Need

- **Audio samples:** 10-30 minutes of clear audio from the target speaker
- **Transcripts:** Text transcripts matching the audio samples
- **Clean audio:** Minimal background noise, consistent volume

### Training Process

1. **Prepare your audio samples:**
   ```
   voice-models/
   └── my-voice/
       ├── sample1.wav
       ├── sample2.wav
       ├── sample3.wav
       └── transcripts.txt
   ```

2. **Use Chatterbox training tools:**
   
   Follow the official [Chatterbox documentation](https://github.com/ShoukanLabs/Chatterbox) for training:
   
   ```bash
   # Example training command (adjust based on Chatterbox docs)
   python -m chatterbox.train \
     --audio_dir voice-models/my-voice \
     --output_dir voice-models/my-voice/model \
     --transcripts voice-models/my-voice/transcripts.txt
   ```

3. **Trained model location:**
   
   After training, your model will be saved in:
   ```
   voice-models/my-voice/model/voice_model.pth
   ```

### Using Your Trained Model

Reference your trained model in the app:
```javascript
const voiceModelPath = "my-voice/model/voice_model.pth";
```

## 📱 Using Custom Voices in the App

### Via the Voice Training Page

1. Navigate to **Settings** → **Voice Training**
2. Select or upload your trained voice model
3. Test the voice with sample text
4. Set as default for reading

### Programmatically

The TTS service is automatically used when available:

```typescript
import { ttsService } from '@/server/tts-service';

// Generate speech with custom voice
const audioUrl = await ttsService.generateSpeech(
  "Your text here",
  "my-voice/model/voice_model.pth"
);

// Use the audio URL in your player
audioPlayer.src = audioUrl;
```

## 🔧 Troubleshooting

### Service Not Starting

**Problem:** Docker container fails to start

**Solutions:**
1. Check Docker logs:
   ```bash
   docker-compose logs chatterbox-tts
   ```

2. Ensure port 8000 is not in use:
   ```bash
   lsof -i :8000
   ```

3. Rebuild the image:
   ```bash
   docker-compose down
   docker-compose build --no-cache
   docker-compose up -d
   ```

### TTS Not Working

**Problem:** App falls back to browser TTS

**Solutions:**
1. Verify service is running:
   ```bash
   curl http://localhost:8000/health
   ```

2. Check environment variable:
   ```bash
   echo $TTS_SERVICE_URL
   ```

3. Check application logs for TTS errors

### Voice Model Not Found

**Problem:** "Voice model not found" error

**Solutions:**
1. Verify model file exists:
   ```bash
   ls -la voice-models/
   ```

2. Check file path in request:
   - Use relative path: `my-voice/model/voice_model.pth`
   - Not absolute path: `/models/my-voice/model/voice_model.pth`

3. Ensure Docker volume is mounted:
   ```bash
   docker inspect chatterbox-tts | grep -A 10 Mounts
   ```

### Poor Audio Quality

**Solutions:**
1. Use higher quality training samples
2. Increase training duration (20-30 min recommended)
3. Ensure clean audio with minimal background noise
4. Try different voice model configurations

## ⚙️ Advanced Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `TTS_SERVICE_URL` | `http://localhost:8000` | URL of the TTS service |
| `MODELS_DIR` | `/models` | Directory containing voice models |
| `AUDIO_DIR` | `/tmp/audio` | Directory for generated audio files |

### Custom Docker Compose Configuration

**Change TTS port:**
```yaml
services:
  chatterbox-tts:
    ports:
      - "9000:8000"  # Custom port
```

**Add resource limits:**
```yaml
services:
  chatterbox-tts:
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 4G
        reservations:
          memory: 2G
```

**Enable GPU support (if available):**
```yaml
services:
  chatterbox-tts:
    runtime: nvidia
    environment:
      - NVIDIA_VISIBLE_DEVICES=all
```

### Production Deployment

For production environments:

1. **Use a reverse proxy (nginx/Traefik):**
   ```nginx
   location /tts/ {
       proxy_pass http://chatterbox-tts:8000/;
       proxy_set_header Host $host;
       proxy_set_header X-Real-IP $remote_addr;
   }
   ```

2. **Enable HTTPS:**
   ```yaml
   services:
     chatterbox-tts:
       environment:
         - CERT_PATH=/certs/cert.pem
         - KEY_PATH=/certs/key.pem
   ```

3. **Set up monitoring:**
   - Use health checks
   - Monitor container logs
   - Set up alerts for service failures

## 📚 Additional Resources

- [Chatterbox TTS Documentation](https://github.com/ShoukanLabs/Chatterbox)
- [Docker Documentation](https://docs.docker.com/)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [Audio Processing Best Practices](https://en.wikipedia.org/wiki/Audio_signal_processing)

## 🆘 Getting Help

If you encounter issues:

1. Check the [Troubleshooting](#troubleshooting) section
2. Review Docker/Python logs for errors
3. Consult the Chatterbox documentation
4. Open an issue on the project repository

---

**Note:** The Chatterbox integration is optional. The app will work with browser-based TTS if the Chatterbox service is not available.
