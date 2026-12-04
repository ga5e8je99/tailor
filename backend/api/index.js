// Vercel serverless entry: builds the Nest app once per instance and reuses it.
let handler;
module.exports = async (req, res) => {
  if (!handler) {
    const { createApp } = require('../dist/app.factory');
    const app = await createApp();
    await app.init();
    handler = app.getHttpAdapter().getInstance();
  }
  return handler(req, res);
};
