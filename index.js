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

const HF_TOKEN = process.env.HF_TOKEN || '';

// Раздаём index.html и статику из корня проекта
app.use(express.static(__dirname));

app.get('/api/health', (_, res) => res.json({ ok: true, hf: !!HF_TOKEN }));

app.post('/api/generate', async (req, res) => {
  const { prompt, genre = 'Поп' } = req.body || {};
  if (!prompt) return res.status(400).json({ error: 'prompt required' });
  if (!HF_TOKEN) return res.status(500).json({ error: 'HF_TOKEN не задан' });

  try {
    const r = await fetch(
      'https://api-inference.huggingface.co/models/facebook/musicgen-small',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${HF_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: `${genre} music, ${prompt}`,
          options: { wait_for_model: true },
        }),
      }
    );
    if (!r.ok) throw new Error('HF: ' + (await r.text()));
    const buf = Buffer.from(await r.arrayBuffer());
    res.json({ audio: buf.toString('base64'), mime: 'audio/wav' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log('Backend on :' + (process.env.PORT || 3000));
});
});
