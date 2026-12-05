import { createApp } from './app.js';
import { getConfig, validateEmailServiceConfig } from './config/env.js';

const cfg = getConfig();
const emailCheck = validateEmailServiceConfig(cfg);

if (!emailCheck.configured) {
  console.warn(`[portal] Warning: ${emailCheck.reason}`);
}

const app = createApp({ cfg });

app.listen(cfg.port, () => {
  console.log(`[portal] Server listening on port ${cfg.port} (${cfg.nodeEnv})`);
});
