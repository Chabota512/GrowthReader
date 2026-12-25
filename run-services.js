#!/usr/bin/env node

/**
 * Service Runner for OpenVoice TTS + Node.js App
 * Runs both services concurrently
 */

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🚀 Starting services...\n');

// Start Python OpenVoice service
const pythonService = spawn('python3', [join(__dirname, 'chatterbox-tts', 'server.py')], {
  cwd: __dirname,
  env: { ...process.env },
  stdio: 'inherit'
});

pythonService.on('error', (error) => {
  console.error('❌ Failed to start Python service:', error.message);
  console.log('⚠️  Voice cloning will fallback to browser TTS');
});

// Wait a moment for Python service to start
await new Promise(resolve => setTimeout(resolve, 3000));

// Start Node.js application  
const nodeService = spawn('tsx', ['server/index.ts'], {
  cwd: __dirname,
  env: { ...process.env, NODE_ENV: 'development' },
  stdio: 'inherit'
});

nodeService.on('error', (error) => {
  console.error('❌ Failed to start Node.js service:', error);
  process.exit(1);
});

// Handle shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down services...');
  pythonService.kill();
  nodeService.kill();
  process.exit(0);
});

process.on('SIGTERM', () => {
  pythonService.kill();
  nodeService.kill();
  process.exit(0);
});

console.log('✅ Services started!');
console.log('  - OpenVoice TTS: http://localhost:8000');
console.log('  - Main App: http://localhost:5000');
console.log('\nPress Ctrl+C to stop all services\n');
