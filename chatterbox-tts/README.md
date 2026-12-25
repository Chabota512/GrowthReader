# OpenVoice V2 TTS Service

A FastAPI server providing text-to-speech capabilities with voice cloning using OpenVoice V2 and MeloTTS.

## Features

- **Voice Cloning**: Clone any voice from a short audio sample (~10 seconds)
- **Multi-lingual Support**: English, Spanish, French, Chinese, Japanese, Korean
- **High Quality**: Better audio quality than V1
- **MIT Licensed**: Free for commercial use

## Quick Start

### Using Docker

```bash
# Build the image
docker build -t openvoice-v2-tts .

# Run the container
docker run -p 8000:8000 openvoice-v2-tts
```

### Using Docker Compose

```bash
# From the project root
docker-compose up -d chatterbox-tts
```

### Direct Python Setup

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Download checkpoints
python download_checkpoints.py

# Download unidic for MeloTTS
python -m unidic download

# Run the server
python server.py
```

## API Endpoints

### Health Check
```bash
GET /health
```

Returns service status and model availability.

### Extract Voice Embedding
```bash
POST /api/extract-voice
Content-Type: multipart/form-data

voice_id: unique-voice-id
audio_file: <audio file>
```

Extracts tone color embedding from reference audio for voice cloning.

### Generate TTS with Voice Cloning
```bash
POST /api/tts
Content-Type: application/json

{
  "text": "Text to convert to speech",
  "voice_id": "unique-voice-id",
  "language": "EN",
  "speed": 1.0
}
```

Generates speech using the cloned voice.

### Serve Audio
```bash
GET /api/audio/{filename}
```

Serves generated audio files.

## Supported Languages

- `EN`: English (American, British, Indian, Australian)
- `ES`: Spanish
- `FR`: French
- `ZH`: Chinese
- `JP`: Japanese
- `KR`: Korean

## Configuration

Environment variables:
- `CHECKPOINTS_DIR`: Directory containing OpenVoice checkpoints (default: `./checkpoints_v2`)
- `AUDIO_DIR`: Directory for audio files (default: `/tmp/audio`)

## Integration with Node.js

Set the TTS service URL in your application:
```bash
export TTS_SERVICE_URL=http://localhost:8000
```

## How It Works

1. **Voice Extraction**: Upload a reference audio → System extracts tone color embedding
2. **TTS Generation**: 
   - MeloTTS generates base speech from text
   - ToneColorConverter applies the reference voice characteristics
   - Result: High-quality cloned voice output

## Resources

- [OpenVoice GitHub](https://github.com/myshell-ai/OpenVoice)
- [MeloTTS](https://github.com/myshell-ai/MeloTTS)
- [Research Paper](https://arxiv.org/abs/2312.01479)

## License

MIT License - Free for commercial use
