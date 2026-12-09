/**
 * SAINIK SAMBAL Application Entry Point.
 */

import { SERVER_CONFIG } from './config/constants.mjs';
import { createAppServer } from './server/app.mjs';
import { logEvent } from './utils/logger.mjs';

const server = createAppServer();

server.listen(SERVER_CONFIG.port, SERVER_CONFIG.host, () => {
  logEvent('info', 'server_started', {
    url: `http://${SERVER_CONFIG.host}:${SERVER_CONFIG.port}`,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY)
  });
});

function shutdown(signal) {
  logEvent('info', 'server_shutdown', { signal });
  server.close(() => process.exit(0));
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
