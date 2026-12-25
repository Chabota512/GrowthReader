"""
Download OpenVoice V2 checkpoints from S3
"""

import os
import urllib.request
import zipfile
from pathlib import Path

CHECKPOINT_URL = "https://myshell-public-repo-host.s3.amazonaws.com/openvoice/checkpoints_v2_0417.zip"
CHECKPOINT_DIR = Path("./checkpoints_v2")

def download_and_extract():
    """Download and extract OpenVoice V2 checkpoints"""
    
    # Create checkpoint directory
    CHECKPOINT_DIR.mkdir(parents=True, exist_ok=True)
    
    # Download checkpoint zip
    zip_path = "checkpoints_v2.zip"
    
    if not os.path.exists(zip_path):
        print(f"Downloading checkpoints from {CHECKPOINT_URL}...")
        urllib.request.urlretrieve(CHECKPOINT_URL, zip_path)
        print("Download complete!")
    else:
        print("Checkpoint file already exists, skipping download.")
    
    # Extract checkpoints
    print("Extracting checkpoints...")
    with zipfile.ZipFile(zip_path, 'r') as zip_ref:
        zip_ref.extractall(".")
    
    print(f"Checkpoints extracted to {CHECKPOINT_DIR}")
    
    # Clean up zip file
    os.remove(zip_path)
    print("Cleanup complete!")

if __name__ == "__main__":
    download_and_extract()
