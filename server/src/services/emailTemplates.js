import { escapeHtml, stripHeaderInjection } from '../utils/sanitize.js';

export function buildAdminEmail(data) {
  const safeName = stripHeaderInjection(data.employeeName);
  const safeId = stripHeaderInjection(data.employeeId);
  const subject = `New POP / OMS Login Request – ${safeName} – ${safeId}`;
  const remarksDisplay = data.remarks ? data.remarks : 'None';

  const rows = [
    ['Employee Name', data.employeeName],
    ['Employee ID', data.employeeId],
    ['Designation', data.designation],
    ['Company Email ID', data.companyEmail],
    ['Phone Number', data.phoneNumber],
    ['Department', data.displayDepartment],
    ['Business Division', data.businessDivision],
    ['Plant / Unit', data.plantUnit],
    ['Application Access Required', data.applicationAccess],
    ['Additional Remarks', remarksDisplay],
    ['Request ID', data.requestId],
    ['Submitted Date and Time', data.submittedAtIST],
  ];

  const text = [
    'Dear Admin,',
    '',
    'A new login credentials request has been submitted through the Order Management Access Portal.',
    '',
    'Employee Details:',
    ...rows.map(([label, value]) => `- ${label}: ${value}`),
    '',
    'Kindly review the request and provide the necessary application access after verification and approval.',
    '',
    'Regards,',
    'Order Management Access Portal',
  ].join('\n');

  const htmlRows = rows
    .map(
      ([label, value], index) => `
      <tr style="background-color: ${index % 2 === 0 ? '#ffffff' : '#f8fafc'};">
        <td style="padding: 10px 14px; border: 1px solid #cbd5e1; font-weight: 600; color: #0b2239; width: 38%; vertical-align: top;">${escapeHtml(label)}</td>
        <td style="padding: 10px 14px; border: 1px solid #cbd5e1; color: #1e293b; vertical-align: top; white-space: pre-wrap;">${escapeHtml(String(value))}</td>
      </tr>`
    )
    .join('');

  const html = `
<!DOCTYPE html>
<html lang="en">
  <body style="margin: 0; padding: 24px; background-color: #f1f5f9; font-family: Inter, Segoe UI, Arial, sans-serif; color: #1e293b;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 660px; margin: 0 auto; background-color: #ffffff; border: 1px solid #cbd5e1; border-radius: 6px; overflow: hidden;">
      <tr>
        <td style="background-color: #0b2239; padding: 18px 24px; border-bottom: 4px solid #378c87;">
          <p style="margin: 0; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #b7e4e1; font-weight: 600;">Ace Micromatic Group</p>
          <h1 style="margin: 4px 0 0; font-size: 18px; color: #ffffff; font-weight: 600;">Order Management Access Portal – New Login Request</h1>
        </td>
      </tr>
      <tr>
        <td style="padding: 24px;">
          <p style="margin: 0 0 12px; font-size: 14px; line-height: 1.6;">Dear Admin,</p>
          <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.6;">A new login credentials request has been submitted through the Order Management Access Portal.</p>
          <p style="margin: 0 0 10px; font-size: 14px; font-weight: 600; color: #0b2239;">Employee Details:</p>
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse: collapse; font-size: 13px; line-height: 1.5;">
            ${htmlRows}
          </table>
          <p style="margin: 20px 0 14px; font-size: 14px; line-height: 1.6;">Kindly review the request and provide the necessary application access after verification and approval.</p>
          <p style="margin: 0; font-size: 14px; line-height: 1.6;">Regards,<br /><strong>Order Management Access Portal</strong></p>
        </td>
      </tr>
    </table>
  </body>
</html>
  `.trim();

  return { subject, text, html };
}

export function buildEmployeeConfirmationEmail(data) {
  const subject = 'Login Request Received – POP App / OMS Web';

  const text = [
    `Dear ${data.employeeName},`,
    '',
    'Your request for new login credentials has been successfully submitted.',
    '',
    `Request ID: ${data.requestId}`,
    '',
    `Application Requested: ${data.applicationAccess}`,
    '',
    'The concerned team will review your request and provide the necessary login credentials upon approval.',
    '',
    'Thank you.',
    '',
    'Regards,',
    'Ace Micromatic Group',
    'Order Management Support Team',
  ].join('\n');

  const html = `
<!DOCTYPE html>
<html lang="en">
  <body style="margin: 0; padding: 24px; background-color: #f1f5f9; font-family: Inter, Segoe UI, Arial, sans-serif; color: #1e293b;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 620px; margin: 0 auto; background-color: #ffffff; border: 1px solid #cbd5e1; border-radius: 6px; overflow: hidden;">
      <tr>
        <td style="background-color: #0b2239; padding: 18px 24px; border-bottom: 4px solid #378c87;">
          <p style="margin: 0; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #b7e4e1; font-weight: 600;">Ace Micromatic Group</p>
          <h1 style="margin: 4px 0 0; font-size: 18px; color: #ffffff; font-weight: 600;">Order Management Access Portal</h1>
        </td>
      </tr>
      <tr>
        <td style="padding: 24px;">
          <p style="margin: 0 0 12px; font-size: 14px; line-height: 1.6;">Dear ${escapeHtml(data.employeeName)},</p>
          <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6;">Your request for new login credentials has been successfully submitted.</p>
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse: collapse; margin: 0 0 18px; font-size: 13px; background-color: #f8fafc; border: 1px solid #cbd5e1;">
            <tr>
              <td style="padding: 10px 14px; border-bottom: 1px solid #cbd5e1; font-weight: 600; color: #0b2239; width: 40%;">Request ID</td>
              <td style="padding: 10px 14px; border-bottom: 1px solid #cbd5e1; font-family: Consolas, monospace; color: #378c87; font-weight: 600;">${escapeHtml(data.requestId)}</td>
            </tr>
            <tr>
              <td style="padding: 10px 14px; font-weight: 600; color: #0b2239;">Application Requested</td>
              <td style="padding: 10px 14px; color: #1e293b;">${escapeHtml(data.applicationAccess)}</td>
            </tr>
          </table>
          <p style="margin: 0 0 14px; font-size: 14px; line-height: 1.6;">The concerned team will review your request and provide the necessary login credentials upon approval.</p>
          <p style="margin: 0 0 14px; font-size: 14px; line-height: 1.6;">Thank you.</p>
          <p style="margin: 0; font-size: 14px; line-height: 1.6;">Regards,<br /><strong>Ace Micromatic Group</strong><br />Order Management Support Team</p>
        </td>
      </tr>
    </table>
  </body>
</html>
  `.trim();

  return { subject, text, html };
}
