import express from 'express';
import { dispatchAccessRequestEmails } from '../services/emailService.js';
import { formatISTTimestamp, generateRequestId } from '../utils/time.js';
import { validateAccessRequest } from '../utils/validation.js';

const DEDUPE_WINDOW_MS = 60 * 1000;

export function createAccessRequestRouter({ cfg, sendEmail, accessRequestLimiter }) {
  const router = express.Router();
  const inFlightKeys = new Set();
  const recentSubmissions = new Map();

  function pruneExpiredSubmissions(now) {
    for (const [key, entry] of recentSubmissions.entries()) {
      if (now - entry.timestamp > DEDUPE_WINDOW_MS) {
        recentSubmissions.delete(key);
      }
    }
  }

  router.get('/portal-config', (req, res) => {
    res.json({
      allowedEmailDomains: cfg.allowedEmailDomains,
      supportContact: cfg.supportContact,
    });
  });

  router.post('/access-request', accessRequestLimiter, async (req, res) => {
    const validation = validateAccessRequest(req.body, cfg.allowedEmailDomains);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Please review the highlighted fields and correct the validation errors.',
        errors: validation.errors,
      });
    }

    const sanitized = validation.sanitized;
    const now = Date.now();
    pruneExpiredSubmissions(now);

    const fingerprintKey = `${sanitized.employeeId.toLowerCase()}|${sanitized.companyEmail}|${sanitized.applicationAccess}`;
    const clientKey = sanitized.clientRequestId ? `cid:${sanitized.clientRequestId}` : null;

    if (inFlightKeys.has(fingerprintKey) || (clientKey && inFlightKeys.has(clientKey))) {
      return res.status(409).json({
        success: false,
        message: 'Your request is currently being processed. Please wait a moment.',
      });
    }

    const existing = recentSubmissions.get(fingerprintKey) || (clientKey && recentSubmissions.get(clientKey));
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `This login request was already submitted (Request ID: ${existing.requestId}). Please avoid duplicate submissions.`,
        requestId: existing.requestId,
      });
    }

    inFlightKeys.add(fingerprintKey);
    if (clientKey) {
      inFlightKeys.add(clientKey);
    }

    const submissionDate = new Date();
    const requestId = generateRequestId(submissionDate);
    const submittedAtIST = formatISTTimestamp(submissionDate);

    const requestRecord = {
      ...sanitized,
      requestId,
      submittedAtIST,
    };

    try {
      const delivery = await dispatchAccessRequestEmails({
        cfg,
        requestRecord,
        sendEmail,
      });

      const cacheEntry = {
        timestamp: Date.now(),
        requestId,
      };
      recentSubmissions.set(fingerprintKey, cacheEntry);
      if (clientKey) {
        recentSubmissions.set(clientKey, cacheEntry);
      }

      console.info(
        `[portal] Access request accepted | RequestId=${requestId} | Division=${sanitized.businessDivision} | Plant=${sanitized.plantUnit} | App=${sanitized.applicationAccess} | AckSent=${delivery.acknowledgementEmailSent}`
      );

      return res.status(201).json({
        success: true,
        message:
          'Your login request has been submitted successfully. The concerned team will review your request and provide the necessary credentials upon approval.',
        requestId,
        submittedAtIST,
        acknowledgementEmailSent: delivery.acknowledgementEmailSent,
      });
    } catch (error) {
      const code = error.code || 'DELIVERY_FAILED';
      console.error(`[portal] Access request delivery failed | RequestId=${requestId} | Code=${code}`);

      const status = code === 'EMAIL_NOT_CONFIGURED' ? 503 : 502;
      const clientMessage =
        code === 'EMAIL_NOT_CONFIGURED'
          ? 'The email notification service is not configured yet on the server. Please contact your system administrator.'
          : 'Unable to submit your request due to an email delivery error. Please try again shortly.';

      return res.status(status).json({
        success: false,
        message: clientMessage,
      });
    } finally {
      inFlightKeys.delete(fingerprintKey);
      if (clientKey) {
        inFlightKeys.delete(clientKey);
      }
    }
  });

  return router;
}
