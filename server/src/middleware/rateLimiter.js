import rateLimit from 'express-rate-limit';

function getClientIpKey(req) {
  const nfIp = req.get('x-nf-client-connection-ip');
  if (nfIp) {
    return nfIp.trim();
  }
  const forwarded = req.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

export function createAccessRequestLimiter() {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: getClientIpKey,
    validate: {
      ip: false,
      trustProxy: false,
      xForwardedForHeader: false,
    },
    message: {
      success: false,
      message: 'Too many access requests from this network address. Please try again after 15 minutes.',
    },
  });
}

export function createGeneralApiLimiter() {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: getClientIpKey,
    validate: {
      ip: false,
      trustProxy: false,
      xForwardedForHeader: false,
    },
    message: {
      success: false,
      message: 'Too many requests. Please try again later.',
    },
  });
}
