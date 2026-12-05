import assert from 'node:assert/strict';
import http from 'node:http';
import { Duplex } from 'node:stream';
import test from 'node:test';
import { createApp } from '../src/app.js';

function createTestConfig(overrides = {}) {
  return {
    port: 0,
    nodeEnv: 'test',
    trustProxy: false,
    allowedOrigins: ['http://localhost:5173'],
    allowedEmailDomains: ['acemicromatic.com'],
    adminEmail: 'admin@acemicromatic.com',
    fromEmail: 'Order Management Portal <no-reply@acemicromatic.com>',
    emailProvider: 'resend',
    resendApiKey: 'test-key',
    smtp: { host: '', port: 587, secure: false, user: '', pass: '' },
    supportContact: {
      teamName: 'Ace Micromatic Group – IT & OMS Support',
      email: '',
      phone: '',
      hours: '',
    },
    ...overrides,
  };
}

class MockSocket extends Duplex {
  constructor() {
    super();
    this.remoteAddress = '127.0.0.1';
    this.encrypted = false;
    this.chunks = [];
  }
  _read() {}
  _write(chunk, _encoding, callback) {
    this.chunks.push(Buffer.from(chunk));
    callback();
  }
  destroy() {
    return this;
  }
}

async function invokeApp(app, { method = 'GET', path = '/', headers = {}, body = null }) {
  const socket = new MockSocket();
  const req = new http.IncomingMessage(socket);
  req.method = method;
  req.url = path;
  req.headers = Object.fromEntries(
    Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])
  );

  const payload = body !== null ? Buffer.from(JSON.stringify(body), 'utf8') : null;
  if (payload) {
    req.headers['content-length'] = String(payload.length);
  }

  const res = new http.ServerResponse(req);
  res.assignSocket(socket);

  const responseDone = new Promise((resolve) => {
    res.on('finish', () => {
      const raw = Buffer.concat(socket.chunks).toString('utf8');
      const headerEnd = raw.indexOf('\r\n\r\n');
      const rawBody = headerEnd >= 0 ? raw.slice(headerEnd + 4) : raw;
      let parsedBody = rawBody;
      try {
        parsedBody = JSON.parse(rawBody);
      } catch {
        // keep text body
      }
      resolve({
        status: res.statusCode,
        headers: res.getHeaders(),
        body: parsedBody,
      });
    });
  });

  app(req, res);

  if (payload) {
    req.push(payload);
  }
  req.push(null);

  return responseDone;
}

function validPayload(overrides = {}) {
  return {
    employeeName: 'Rohan Kulkarni',
    employeeId: 'AMG1042',
    designation: 'Senior Assembly Engineer',
    companyEmail: 'rohan.kulkarni@acemicromatic.com',
    phoneNumber: '+91 98765 43210',
    department: 'Assembly',
    otherDepartment: '',
    businessDivision: 'TCD',
    plantUnit: 'P002',
    applicationAccess: 'Both POP App and OMS Web',
    remarks: 'Need access for line 2 dispatch tracking.',
    website: '',
    ...overrides,
  };
}

test('POST /api/access-request succeeds for valid TCD payload and sends admin + employee emails', async () => {
  const sentEmails = [];
  const app = createApp({
    cfg: createTestConfig(),
    customSendFn: async (email) => {
      sentEmails.push(email);
      return { messageId: `msg-${sentEmails.length}` };
    },
  });

  const res = await invokeApp(app, {
    method: 'POST',
    path: '/api/access-request',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'http://localhost:5173',
    },
    body: validPayload({ clientRequestId: 'req-1' }),
  });

  assert.equal(res.status, 201);
  assert.equal(res.body.success, true);
  assert.match(res.body.requestId, /^AMG-OMS-\d{8}-[A-F0-9]{6}$/);
  assert.match(res.body.submittedAtIST, /IST$/);
  assert.equal(res.body.acknowledgementEmailSent, true);
  assert.equal(
    res.body.message,
    'Your login request has been submitted successfully. The concerned team will review your request and provide the necessary credentials upon approval.'
  );

  assert.equal(sentEmails.length, 2);
  const [adminEmail, employeeEmail] = sentEmails;
  assert.equal(adminEmail.to, 'admin@acemicromatic.com');
  assert.equal(adminEmail.replyTo, 'rohan.kulkarni@acemicromatic.com');
  assert.equal(adminEmail.subject, 'New POP / OMS Login Request – Rohan Kulkarni – AMG1042');
  assert.match(adminEmail.html, /<table/i);
  assert.match(adminEmail.text, /Business Division: TCD/);
  assert.match(adminEmail.text, /Plant \/ Unit: P002/);
  assert.match(adminEmail.text, new RegExp(res.body.requestId));

  assert.equal(employeeEmail.to, 'rohan.kulkarni@acemicromatic.com');
  assert.equal(employeeEmail.subject, 'Login Request Received – POP App / OMS Web');
  assert.match(employeeEmail.text, new RegExp(`Request ID: ${res.body.requestId}`));
  assert.match(employeeEmail.text, /Application Requested: Both POP App and OMS Web/);
});

test('POST /api/access-request rejects invalid division-plant combinations', async () => {
  const app = createApp({
    cfg: createTestConfig(),
    customSendFn: async () => ({ messageId: 'unused' }),
  });

  const res1 = await invokeApp(app, {
    method: 'POST',
    path: '/api/access-request',
    headers: { 'Content-Type': 'application/json' },
    body: validPayload({ businessDivision: 'TCD', plantUnit: 'P100' }),
  });
  assert.equal(res1.status, 400);
  assert.ok(res1.body.errors.plantUnit);

  const res2 = await invokeApp(app, {
    method: 'POST',
    path: '/api/access-request',
    headers: { 'Content-Type': 'application/json' },
    body: validPayload({ businessDivision: 'MCD', plantUnit: 'P001' }),
  });
  assert.equal(res2.status, 400);
  assert.ok(res2.body.errors.plantUnit);
});

test('POST /api/access-request enforces Others department specification and approved email domain', async () => {
  const app = createApp({
    cfg: createTestConfig(),
    customSendFn: async () => ({ messageId: 'unused' }),
  });

  const res = await invokeApp(app, {
    method: 'POST',
    path: '/api/access-request',
    headers: { 'Content-Type': 'application/json' },
    body: validPayload({
      department: 'Others',
      otherDepartment: '',
      companyEmail: 'user@gmail.com',
    }),
  });
  assert.equal(res.status, 400);
  assert.ok(res.body.errors.otherDepartment);
  assert.ok(res.body.errors.companyEmail);
});

test('POST /api/access-request handles employee acknowledgement email failure gracefully after admin email succeeds', async () => {
  let callCount = 0;
  const app = createApp({
    cfg: createTestConfig(),
    customSendFn: async () => {
      callCount += 1;
      if (callCount === 2) {
        throw new Error('Employee mailbox temporarily unreachable');
      }
      return { messageId: 'admin-ok' };
    },
  });

  const res = await invokeApp(app, {
    method: 'POST',
    path: '/api/access-request',
    headers: { 'Content-Type': 'application/json' },
    body: validPayload({ businessDivision: 'MCD', plantUnit: 'P104' }),
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.success, true);
  assert.equal(res.body.acknowledgementEmailSent, false);
});

test('POST /api/access-request prevents duplicate submission and returns 502 when admin email fails', async () => {
  let failAdmin = true;
  let sendAttempts = 0;
  const app = createApp({
    cfg: createTestConfig(),
    customSendFn: async () => {
      sendAttempts += 1;
      if (failAdmin) {
        const err = new Error('SMTP timeout');
        err.code = 'SMTP_ERROR';
        throw err;
      }
      return { messageId: 'ok' };
    },
  });

  const failedRes = await invokeApp(app, {
    method: 'POST',
    path: '/api/access-request',
    headers: { 'Content-Type': 'application/json' },
    body: validPayload({ clientRequestId: 'retry-1' }),
  });
  assert.equal(failedRes.status, 502);

  failAdmin = false;
  const okRes = await invokeApp(app, {
    method: 'POST',
    path: '/api/access-request',
    headers: { 'Content-Type': 'application/json' },
    body: validPayload({ clientRequestId: 'retry-1' }),
  });
  assert.equal(okRes.status, 201);
  assert.equal(sendAttempts, 3);

  const dupRes = await invokeApp(app, {
    method: 'POST',
    path: '/api/access-request',
    headers: { 'Content-Type': 'application/json' },
    body: validPayload({ clientRequestId: 'retry-1' }),
  });
  assert.equal(dupRes.status, 409);
  assert.equal(sendAttempts, 3);
});

test('API rejects unapproved Origin headers with 403', async () => {
  const app = createApp({
    cfg: createTestConfig(),
    customSendFn: async () => ({ messageId: 'unused' }),
  });

  const res = await invokeApp(app, {
    method: 'POST',
    path: '/api/access-request',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://untrusted-site.example',
    },
    body: validPayload(),
  });
  assert.equal(res.status, 403);
});

test('GET /api/health and /api/portal-config return expected non-secret metadata', async () => {
  const app = createApp({
    cfg: createTestConfig({
      supportContact: {
        teamName: 'Ace Micromatic Group – IT & OMS Support',
        email: '',
        phone: '',
        hours: 'Monday to Saturday, 9:00 AM – 6:00 PM IST',
      },
    }),
    customSendFn: async () => ({ messageId: 'unused' }),
  });

  const healthRes = await invokeApp(app, { method: 'GET', path: '/api/health' });
  assert.equal(healthRes.status, 200);
  assert.equal(healthRes.body.status, 'ok');

  const configRes = await invokeApp(app, { method: 'GET', path: '/api/portal-config' });
  assert.equal(configRes.status, 200);
  assert.deepEqual(configRes.body.allowedEmailDomains, ['acemicromatic.com']);
  assert.equal(configRes.body.supportContact.hours, 'Monday to Saturday, 9:00 AM – 6:00 PM IST');
  assert.equal(configRes.body.resendApiKey, undefined);
  assert.equal(configRes.body.adminEmail, undefined);
});

test('Static frontend HTML and built assets load cleanly with browser Origin header', async () => {
  const app = createApp({
    cfg: createTestConfig(),
    customSendFn: async () => ({ messageId: 'unused' }),
  });

  const htmlRes = await invokeApp(app, {
    method: 'GET',
    path: '/',
    headers: { Host: 'localhost:5000', Origin: 'http://localhost:5000' },
  });
  assert.equal(htmlRes.status, 200);
  assert.match(String(htmlRes.body), /Ace Micromatic Group/);
  assert.match(String(htmlRes.body), /favicon\.png/);
  assert.match(String(htmlRes.headers['content-type']), /text\/html/);
});
