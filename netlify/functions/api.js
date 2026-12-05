import serverless from 'serverless-http';
import { createApp } from '../../server/src/app.js';

const app = createApp();

export const handler = serverless(app, {
  request(req) {
    if (typeof req.url === 'string' && req.url.startsWith('/.netlify/functions/api')) {
      req.url = req.url.replace(/^\/\.netlify\/functions\/api/, '/api') || '/api';
    }
  },
});
