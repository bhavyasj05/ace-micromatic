import cors from 'cors';
import helmet from 'helmet';

function isSameServerOrigin(origin, req) {
  if (!origin || !req) {
    return false;
  }
  const forwardedHost = req.get('x-forwarded-host');
  const host = (forwardedHost ? forwardedHost.split(',')[0].trim() : req.get('host')) || '';
  if (!host) {
    return false;
  }
  const normalizedOrigin = origin.replace(/\/+$/, '').toLowerCase();
  return (
    normalizedOrigin === `http://${host.toLowerCase()}` ||
    normalizedOrigin === `https://${host.toLowerCase()}`
  );
}

export function createSecurityMiddleware(cfg) {
  const helmetMiddleware = helmet({
    contentSecurityPolicy: cfg.nodeEnv === 'production'
      ? {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            fontSrc: ["'self'", 'https://fonts.gstatic.com'],
            imgSrc: ["'self'", 'data:'],
            connectSrc: ["'self'"],
          },
        }
      : false,
    hsts: cfg.nodeEnv === 'production',
    crossOriginEmbedderPolicy: false,
  });

  const allowedSet = new Set(
    cfg.allowedOrigins.map((origin) => origin.replace(/\/+$/, '').toLowerCase())
  );

  const corsMiddleware = (req, res, next) =>
    cors({
      origin(origin, callback) {
        if (!origin) {
          return callback(null, true);
        }
        const normalized = origin.replace(/\/+$/, '').toLowerCase();
        if (allowedSet.has(normalized) || isSameServerOrigin(origin, req)) {
          return callback(null, true);
        }
        const err = new Error('Origin not allowed by CORS policy.');
        err.status = 403;
        return callback(err);
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type'],
      credentials: false,
    })(req, res, next);

  return { helmetMiddleware, corsMiddleware };
}

export function enforceApprovedOrigin(cfg) {
  const allowedSet = new Set(
    cfg.allowedOrigins.map((origin) => origin.replace(/\/+$/, '').toLowerCase())
  );

  return (req, res, next) => {
    const originHeader = req.get('origin');
    if (originHeader) {
      const normalized = originHeader.replace(/\/+$/, '').toLowerCase();
      if (!allowedSet.has(normalized) && !isSameServerOrigin(originHeader, req)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied: unapproved request origin.',
        });
      }
    }
    return next();
  };
}
