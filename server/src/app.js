import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { getConfig } from './config/env.js';
import { createAccessRequestLimiter, createGeneralApiLimiter } from './middleware/rateLimiter.js';
import { createSecurityMiddleware, enforceApprovedOrigin } from './middleware/security.js';
import { createAccessRequestRouter } from './routes/accessRequest.js';
import { createEmailSender } from './services/emailService.js';


export function createApp(options = {}) {
  const cfg = options.cfg || getConfig();
  const sendEmail = options.sendEmail || createEmailSender(cfg, options.customSendFn);

  const app = express();
  app.disable('x-powered-by');

  if (cfg.trustProxy) {
    app.set('trust proxy', 1);
  }

  const { helmetMiddleware, corsMiddleware } = createSecurityMiddleware(cfg);
  app.use(helmetMiddleware);
  app.use(express.json({ limit: '32kb' }));

  const generalApiLimiter = options.generalApiLimiter || createGeneralApiLimiter();
  const accessRequestLimiter = options.accessRequestLimiter || createAccessRequestLimiter();

  app.get('/api/health', corsMiddleware, (req, res) => {
    res.json({
      status: 'ok',
      service: 'ace-micromatic-order-portal',
    });
  });

  app.use('/api', corsMiddleware, generalApiLimiter, enforceApprovedOrigin(cfg));
  app.use('/api', createAccessRequestRouter({ cfg, sendEmail, accessRequestLimiter }));

  // Serve built client assets locally/on Node host when not running on Netlify CDN
  let clientDistPath = null;
  if (process.env.NETLIFY !== 'true' && !process.env.AWS_LAMBDA_FUNCTION_NAME) {
    const workingDirectory = process.cwd();
    const projectRoot = path.basename(workingDirectory) === 'server'
      ? path.resolve(workingDirectory, '..')
      : workingDirectory;
    clientDistPath = path.join(projectRoot, 'client', 'dist');
  }
  if (clientDistPath && fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      return res.sendFile(path.join(clientDistPath, 'index.html'));
    });
  }

  app.use((err, req, res, _next) => {
    if (err && err.status === 403) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: origin is not permitted.',
      });
    }
    if (err && err.type === 'entity.parse.failed') {
      return res.status(400).json({
        success: false,
        message: 'Invalid JSON request payload.',
      });
    }
    return res.status(500).json({
      success: false,
      message: 'An unexpected server error occurred.',
    });
  });

  return app;
}
