"""
OpenVoice V2 TTS API Server

A FastAPI server that provides text-to-speech generation with voice cloning
using OpenVoice V2 and MeloTTS.
"""

import os
import time
import torch
from pathlib import Path
from typing import Optional
from fastapi import FastAPI, HTTPException, File, UploadFile, Form
from fastapi.responses import FileResponse
from pydantic import BaseModel
import uvicorn

# OpenVoice imports
from openvoice import se_extractor
from openvoice.api import ToneColorConverter
from melo.api import TTS

app = FastAPI(title="OpenVoice V2 TTS Service", version="2.0.0")

# Configuration
CHECKPOINTS_DIR = Path(os.getenv("CHECKPOINTS_DIR", "./checkpoints_v2"))
AUDIO_DIR = Path(os.getenv("AUDIO_DIR", "/tmp/audio"))
AUDIO_DIR.mkdir(parents=True, exist_ok=True)

# Global models - will be initialized on startup
tone_color_converter = None
device = "cuda:0" if torch.cuda.is_available() else "cpu"


class TTSRequest(BaseModel):
    text: str
    voice_id: str
    language: str = "EN"
    speed: float = 1.0


class TTSResponse(BaseModel):
    audio_url: str


class VoiceEmbedding(BaseModel):
    voice_id: str
    embedding_path: str


@app.on_event("startup")
async def startup_event():
    """Initialize models on startup"""
    global tone_color_converter
    
    try:
        # Initialize ToneColorConverter
        ckpt_converter = CHECKPOINTS_DIR / "converter"
        if not ckpt_converter.exists():
            print(f"WARNING: Checkpoint directory not found at {ckpt_converter}")
            print("Voice cloning will not work until checkpoints are downloaded.")
            return
            
        tone_color_converter = ToneColorConverter(
            str(ckpt_converter / "config.json"), 
            device=device
        )
        tone_color_converter.load_ckpt(str(ckpt_converter / "checkpoint.pth"))
        print(f"OpenVoice V2 initialized successfully on {device}")
    except Exception as e:
        print(f"Error initializing OpenVoice V2: {e}")
        print("Voice cloning features will be disabled.")


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "openvoice-v2-tts",
        "version": "2.0.0",
        "device": device,
        "model_loaded": tone_color_converter is not None
    }


@app.post("/api/extract-voice", response_model=VoiceEmbedding)
async def extract_voice_embedding(
    voice_id: str = Form(...),
    audio_file: UploadFile = File(...)
):
    """
    Extract tone color embedding from a reference audio file.
    This creates a voice profile that can be used for TTS generation.
    
    Args:
        voice_id: Unique identifier for this voice
        audio_file: Reference audio file (WAV, MP3, etc.)
        
    Returns:
        VoiceEmbedding with voice_id and path to embedding file
    """
    if tone_color_converter is None:
        raise HTTPException(
            status_code=503,
            detail="ToneColorConverter not initialized. Please check checkpoints."
        )
    
    try:
        # Save uploaded audio temporarily
        temp_audio = AUDIO_DIR / f"temp_{voice_id}_{int(time.time())}.wav"
        with open(temp_audio, "wb") as f:
            content = await audio_file.read()
            f.write(content)
        
        # Extract tone color embedding
        target_se, _ = se_extractor.get_se(
            str(temp_audio), 
            tone_color_converter, 
            vad=True
        )
        
        # Save embedding
        embedding_path = AUDIO_DIR / f"voice_{voice_id}_embedding.pth"
        torch.save(target_se, embedding_path)
        
        # Clean up temp audio
        temp_audio.unlink()
        
        return VoiceEmbedding(
            voice_id=voice_id,
            embedding_path=str(embedding_path)
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Voice extraction failed: {str(e)}"
        )


@app.post("/api/tts", response_model=TTSResponse)
async def generate_tts(request: TTSRequest):
    """
    Generate text-to-speech audio using voice cloning.
    
    Args:
        request: TTSRequest containing text, voice_id, language, and speed
        
    Returns:
        TTSResponse with audio_url pointing to the generated audio file
    """
    if tone_color_converter is None:
        raise HTTPException(
            status_code=503,
            detail="ToneColorConverter not initialized. Please check checkpoints."
        )
    
    try:
        # Validate input
        if not request.text.strip():
            raise HTTPException(status_code=400, detail="Text cannot be empty")
        
        # Load target voice embedding
        embedding_path = AUDIO_DIR / f"voice_{request.voice_id}_embedding.pth"
        if not embedding_path.exists():
            raise HTTPException(
                status_code=404,
                detail=f"Voice embedding not found for voice_id: {request.voice_id}"
            )
        
        target_se = torch.load(embedding_path, map_location=device)
        
        # Initialize MeloTTS for the requested language
        tts_model = TTS(language=request.language, device=device)
        speaker_ids = tts_model.hps.data.spk2id
        
        # Use first available speaker as base
        speaker_key = list(speaker_ids.keys())[0]
        speaker_id = speaker_ids[speaker_key]
        speaker_key_normalized = speaker_key.lower().replace('_', '-')
        
        # Load source speaker embedding
        source_se_path = CHECKPOINTS_DIR / "base_speakers" / "ses" / f"{speaker_key_normalized}.pth"
        if not source_se_path.exists():
            raise HTTPException(
                status_code=500,
                detail=f"Base speaker embedding not found: {source_se_path}"
            )
        
        source_se = torch.load(source_se_path, map_location=device)
        
        # Generate base speech with MeloTTS
        timestamp = int(time.time() * 1000)
        temp_audio = AUDIO_DIR / f"temp_{timestamp}.wav"
        
        # Fix for Apple Silicon
        if torch.backends.mps.is_available() and device == 'cpu':
            torch.backends.mps.is_available = lambda: False
            
        tts_model.tts_to_file(
            request.text, 
            speaker_id, 
            str(temp_audio), 
            speed=request.speed
        )
        
        # Apply voice cloning
        output_filename = f"cloned_{request.voice_id}_{timestamp}.wav"
        output_path = AUDIO_DIR / output_filename
        
        tone_color_converter.convert(
            audio_src_path=str(temp_audio),
            src_se=source_se,
            tgt_se=target_se,
            output_path=str(output_path),
            message="@MyShell"
        )
        
        # Clean up temp file
        temp_audio.unlink()
        
        # Return audio URL
        audio_url = f"/api/audio/{output_filename}"
        return TTSResponse(audio_url=audio_url)
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"TTS generation failed: {str(e)}"
        )


@app.get("/api/audio/{filename}")
async def serve_audio(filename: str):
    """
    Serve generated audio files.
    
    Args:
        filename: Name of the audio file to serve
        
    Returns:
        FileResponse with the audio file
    """
    audio_path = AUDIO_DIR / filename
    
    if not audio_path.exists():
        raise HTTPException(status_code=404, detail="Audio file not found")
    
    return FileResponse(
        audio_path,
        media_type="audio/wav",
        filename=filename
    )


@app.get("/")
async def root():
    """Root endpoint with service information"""
    return {
        "service": "OpenVoice V2 TTS API",
        "version": "2.0.0",
        "endpoints": {
            "health": "/health",
            "extract_voice": "/api/extract-voice",
            "tts": "/api/tts",
            "audio": "/api/audio/{filename}"
        },
        "docs": "/docs",
        "supported_languages": ["EN", "ES", "FR", "ZH", "JP", "KR"]
    }


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
