#!/bin/bash

# Start OpenVoice Python Service and Node.js Application
# This script runs both services concurrently

echo "Starting services..."

# Function to cleanup background processes on exit
cleanup() {
    echo "Stopping services..."
    kill $(jobs -p) 2>/dev/null
    exit
}

trap cleanup SIGINT SIGTERM

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "Python3 is not installed. Please install Python 3.9 or higher."
    exit 1
fi

# Check if Python service dependencies are installed
if [ ! -d "chatterbox-tts/venv" ]; then
    echo "Setting up Python virtual environment..."
    cd chatterbox-tts
    python3 -m venv venv
    source venv/bin/activate
    
    echo "Installing Python dependencies..."
    pip install --upgrade pip
    pip install -r requirements.txt
    
    echo "Downloading OpenVoice checkpoints..."
    python download_checkpoints.py
    
    echo "Installing unidic for MeloTTS..."
    python -m unidic download
    
    cd ..
else
    echo "Python environment already set up."
fi

# Start Python OpenVoice service in background
echo "Starting OpenVoice V2 service on port 8000..."
cd chatterbox-tts
source venv/bin/activate
python server.py &
PYTHON_PID=$!
cd ..

# Wait a moment for Python service to start
sleep 3

# Start Node.js application
echo "Starting Node.js application on port 5000..."
NODE_ENV=development tsx server/index.ts &
NODE_PID=$!

# Wait for both processes
echo "Services started!"
echo "  - OpenVoice V2: http://localhost:8000"
echo "  - Main App: http://localhost:5000"
echo "Press Ctrl+C to stop all services"

wait
