import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import { validateEmailServiceConfig } from '../config/env.js';
import { buildAdminEmail, buildEmployeeConfirmationEmail } from './emailTemplates.js';

export function createEmailSender(cfg, customSendFn = null) {
  if (typeof customSendFn === 'function') {
    return customSendFn;
  }

  const check = validateEmailServiceConfig(cfg);
  if (!check.configured) {
    return async () => {
      const err = new Error(check.reason);
      err.code = 'EMAIL_NOT_CONFIGURED';
      throw err;
    };
  }

  if (cfg.emailProvider === 'resend') {
    const resend = new Resend(cfg.resendApiKey);
    return async ({ to, replyTo, subject, html, text }) => {
      const payload = {
        from: cfg.fromEmail,
        to: [to],
        subject,
        html,
        text,
      };
      if (replyTo) {
        payload.replyTo = replyTo;
      }
      const { data, error } = await resend.emails.send(payload);
      if (error) {
        const err = new Error(error.message || 'Resend email delivery failed.');
        err.code = 'RESEND_DELIVERY_FAILED';
        throw err;
      }
      return { messageId: data?.id || null };
    };
  }

  const transporter = nodemailer.createTransport({
    host: cfg.smtp.host,
    port: cfg.smtp.port,
    secure: cfg.smtp.secure,
    auth: {
      user: cfg.smtp.user,
      pass: cfg.smtp.pass,
    },
  });

  return async ({ to, replyTo, subject, html, text }) => {
    const info = await transporter.sendMail({
      from: cfg.fromEmail,
      to,
      replyTo: replyTo || undefined,
      subject,
      html,
      text,
    });
    return { messageId: info.messageId || null };
  };
}

export async function dispatchAccessRequestEmails({ cfg, requestRecord, sendEmail }) {
  const adminTemplate = buildAdminEmail(requestRecord);
  await sendEmail({
    to: cfg.adminEmail,
    replyTo: requestRecord.companyEmail,
    subject: adminTemplate.subject,
    html: adminTemplate.html,
    text: adminTemplate.text,
  });

  let acknowledgementEmailSent = false;
  try {
    const employeeTemplate = buildEmployeeConfirmationEmail(requestRecord);
    await sendEmail({
      to: requestRecord.companyEmail,
      subject: employeeTemplate.subject,
      html: employeeTemplate.html,
      text: employeeTemplate.text,
    });
    acknowledgementEmailSent = true;
  } catch (ackError) {
    // Do not fail the accepted request if employee confirmation delivery encounters a transient error
    console.warn(
      `[portal] Acknowledgement email failed for Request ID ${requestRecord.requestId}: ${ackError.code || 'SEND_ERROR'}`
    );
  }

  return {
    adminEmailSent: true,
    acknowledgementEmailSent,
  };
}
