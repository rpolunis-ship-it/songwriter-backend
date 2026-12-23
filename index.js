import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

const REPLICATE_TOKEN = process.env.REPLICATE_API_TOKEN || '';

app.use(express.static(__dirname));
app.get('/api/health', (_, res) => res.json({ ok: true, replicate: !!REPLICATE_TOKEN }));

app.post('/api/generate', async (req, res) => {
  const { prompt, genre = 'Поп' } = req.body || {};
  if (!prompt) return res.status(400).json({ error: 'prompt required' });
  if (!REPLICATE_TOKEN) return res.status(500).json({ error: 'REPLICATE_API_TOKEN не задан' });

  try {
    const result = await generateWithReplicate(prompt, genre);
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

async function generateWithReplicate(prompt, genre) {
  const startRes = await fetch('https://api.replicate.com/v1/predictions', {
    method: 'POST',
    headers: {
      'Authorization': `Token ${REPLICATE_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      version: "meta/musicgen:671ac645ce5e552cc63a54a2bbff63fcf798043055d2dac5fc9e36a837eedcfb",
      input: {
        prompt: `${genre} music, ${prompt}`,
        duration: 12
      }
    })
  });

  if (!startRes.ok) {
    const errText = await startRes.text();
    throw new Error(`Replicate start error (${startRes.status}): ${errText}`);
  }

  const prediction = await startRes.json();
  const pollUrl = prediction.urls?.get;
  if (!pollUrl) throw new Error('Replicate не вернул URL для отслеживания');

  for (let i = 0; i < 60; i++) {
    await new Promise(r => setTimeout(r, 2000));
    const pollRes = await fetch(pollUrl, {
      headers: { 'Authorization': `Token ${REPLICATE_TOKEN}` }
    });
    const status = await pollRes.json();

    if (status.status === 'succeeded') {
      const audioUrl = Array.isArray(status.output) ? status.output[0] : status.output;
      const audioRes = await fetch(audioUrl);
      const buf = Buffer.from(await audioRes.arrayBuffer());
      return { audio: buf.toString('base64'), mime: 'audio/wav' };
    }
    if (status.status === 'failed') {
      throw new Error(`Replicate failed: ${status.error}`);
    }
  }
  throw new Error('Replicate: превышено время ожидания');
}

app.listen(process.env.PORT || 3000, () => {
  console.log('Backend on :' + (process.env.PORT || 3000));
});
