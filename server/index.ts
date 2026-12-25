import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { spawn } from "child_process";
import { join } from "path";

const app = express();
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: false, limit: '100mb' }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  // Start OpenVoice Python service in background (optional, non-blocking)
  try {
    const pythonServerPath = join(process.cwd(), 'chatterbox-tts', 'server.py');
    const pythonProcess = spawn('python3', [pythonServerPath], {
      cwd: join(process.cwd(), 'chatterbox-tts'),
      env: { ...process.env },
      stdio: ['ignore', 'pipe', 'pipe']
    });

    pythonProcess.stdout?.on('data', (data) => {
      console.log(`[OpenVoice] ${data.toString().trim()}`);
    });

    pythonProcess.stderr?.on('data', (data) => {
      // Only log critical errors, not library loading issues
      const errorMsg = data.toString().trim();
      if (!errorMsg.includes('ImportError') && !errorMsg.includes('libstdc++')) {
        console.error(`[OpenVoice] ${errorMsg}`);
      }
    });

    pythonProcess.on('error', (error) => {
      console.warn('[OpenVoice] Python service unavailable:', error.message);
      console.log('[OpenVoice] Voice cloning will use browser TTS fallback');
    });

    pythonProcess.on('exit', (code) => {
      if (code !== null && code !== 0) {
        console.warn(`[OpenVoice] Python service not available (exit code ${code})`);
        console.log('[OpenVoice] Continuing with browser TTS fallback');
      }
    });

    // Cleanup on exit
    process.on('SIGINT', () => {
      pythonProcess.kill();
      process.exit(0);
    });

    process.on('SIGTERM', () => {
      pythonProcess.kill();
      process.exit(0);
    });
  } catch (error) {
    console.warn('[OpenVoice] Could not start Python service, using browser TTS fallback');
  }

  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();
