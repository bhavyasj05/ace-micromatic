import path from 'node:path';
import dotenv from 'dotenv';

// The Netlify function receives environment variables from the platform.
// Resolve local .env files relative to the working directory instead of
// import.meta.url, which is undefined when esbuild bundles to CommonJS.
if (process.env.NETLIFY !== 'true' && !process.env.AWS_LAMBDA_FUNCTION_NAME) {
  const workingDirectory = process.cwd();
  const projectRoot = path.basename(workingDirectory) === 'server'
    ? path.resolve(workingDirectory, '..')
    : workingDirectory;

  dotenv.config({ path: path.join(projectRoot, '.env') });
  dotenv.config({ path: path.join(projectRoot, 'server', '.env'), override: false });
}

function parseCommaList(raw, fallback = []) {
  if (!raw || typeof raw !== 'string') {
    return fallback;
  }
  return raw
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function parseOriginsList(raw, port = 5000) {
  if (!raw || typeof raw !== 'string') {
    return [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      `http://localhost:${port}`,
      `http://127.0.0.1:${port}`,
    ];
  }
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function getConfig() {
  const port = Number(process.env.PORT || 5000);
  const emailProvider = (process.env.EMAIL_PROVIDER || '').trim().toLowerCase() ||
    (process.env.RESEND_API_KEY ? 'resend' : 'smtp');

  const adminEmail = (process.env.ADMIN_EMAIL || 'Poorchandran@acemicromatic.com').trim();
  const fromEmail = (process.env.FROM_EMAIL || '').trim();
  const resendApiKey = (process.env.RESEND_API_KEY || '').trim();

  const smtpHost = (process.env.SMTP_HOST || '').trim();
  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const smtpSecure = String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true';
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();

  const allowedEmailDomains = parseCommaList(
    process.env.ALLOWED_COMPANY_EMAIL_DOMAINS,
    ['acemicromatic.com']
  );

  const allowedOrigins = parseOriginsList(process.env.ALLOWED_ORIGINS, port);
  if (process.env.URL) {
    allowedOrigins.push(process.env.URL.trim());
  }
  if (process.env.DEPLOY_PRIME_URL) {
    allowedOrigins.push(process.env.DEPLOY_PRIME_URL.trim());
  }
  if (process.env.DEPLOY_URL) {
    allowedOrigins.push(process.env.DEPLOY_URL.trim());
  }

  const supportContact = {
    teamName: (process.env.SUPPORT_TEAM_NAME || 'Ace Micromatic Group – IT & OMS Support').trim(),
    email: (process.env.SUPPORT_EMAIL || '').trim(),
    phone: (process.env.SUPPORT_PHONE || '').trim(),
    hours: (process.env.SUPPORT_HOURS || '').trim(),
  };

  return {
    port,
    nodeEnv: (process.env.NODE_ENV || 'development').trim(),
    trustProxy:
      process.env.NETLIFY === 'true' ||
      String(process.env.TRUST_PROXY || 'false').toLowerCase() === 'true',
    allowedOrigins,
    allowedEmailDomains,
    adminEmail,
    fromEmail,
    emailProvider,
    resendApiKey,
    smtp: {
      host: smtpHost,
      port: Number.isFinite(smtpPort) ? smtpPort : 587,
      secure: smtpSecure,
      user: smtpUser,
      pass: smtpPass,
    },
    supportContact,
  };
}

export function validateEmailServiceConfig(cfg) {
  if (!cfg.adminEmail || cfg.adminEmail.includes('[ENTER MY EMAIL ADDRESS]')) {
    return {
      configured: false,
      reason: 'Administrator email address (ADMIN_EMAIL) is not configured on the server.',
    };
  }
  if (!cfg.fromEmail) {
    return {
      configured: false,
      reason: 'Sender email address (FROM_EMAIL) is not configured on the server.',
    };
  }
  if (cfg.emailProvider === 'resend') {
    if (!cfg.resendApiKey) {
      return {
        configured: false,
        reason: 'RESEND_API_KEY is not configured on the server.',
      };
    }
    return { configured: true };
  }
  if (cfg.emailProvider === 'smtp') {
    if (!cfg.smtp.host || !cfg.smtp.user || !cfg.smtp.pass) {
      return {
        configured: false,
        reason: 'SMTP credentials (SMTP_HOST, SMTP_USER, SMTP_PASS) are not fully configured.',
      };
    }
    return { configured: true };
  }
  return {
    configured: false,
    reason: `Unsupported EMAIL_PROVIDER "${cfg.emailProvider}". Use "resend" or "smtp".`,
  };
}
