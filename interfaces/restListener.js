import express from "express";
import bodyParser from "body-parser"


function setupRest(serverConfig = {}, commandProcessor) {
  const app = express();
  app.use(bodyParser.json());


  app.post('/api/command', async (req, res) => {
    // body: { type, deviceId, payload, context }
    try {
      const { deviceId, action, context } = req.body;
      if (!deviceId) return res.status(400).json({ error: 'missing deviceId' });

      const cmd = { deviceId, action };
      const result = await commandProcessor.handle(cmd, context || {});

      if (result && typeof result.then === 'function') {
        // wait for resolution
        const resolved = await result;
        return res.json({ ok: true, result: resolved });
      }

      return res.json({ ok: true, result });
    } catch (err) {
      console.error('rest command error', err);
      return res.status(500).json({ error: err.message });
    }
  });


  const port = serverConfig.port || 9600;
  const server = app.listen(port, () => console.log(`REST API listening on port ${port}`));
  return server;
}

export default setupRest;
