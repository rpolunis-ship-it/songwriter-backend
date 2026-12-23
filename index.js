import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const HF_TOKEN = process.env.HF_TOKEN || '';

app.use(express.static(__dirname));
app.get('/api/health', (_, res) => res.json({ ok: true, mode: 'bark-space', hf: !!HF_TOKEN }));

app.post('/api/generate', async (req, res) => {
  const { prompt, genre = 'Поп' } = req.body || {};
  if (!prompt) return res.status(400).json({ error: 'prompt required' });

  try {
    const result = await generateWithBark(prompt, genre);
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

async function generateWithBark(prompt, genre) {
  const text = `♪ ${genre} music: ${prompt} ♪`;

  // 1. Отправляем запрос в Space (с токеном HF, если есть)
  const headers = { 'Content-Type': 'application/json' };
  if (HF_TOKEN) headers['Authorization'] = `Bearer ${HF_TOKEN}`;

  const startRes = await fetch('https://suno-bark.hf.space/gradio_api/call/predict', {
    method: 'POST',
    headers,
    body: JSON.stringify({ data: [text] })
  });

  if (!startRes.ok) {
    const errText = await startRes.text();
    throw new Error(`Bark start error (${startRes.status}): ${errText}`);
  }

  const startData = await startRes.json();
  const eventId = startData.event_id;
  if (!eventId) throw new Error('Bark не вернул event_id');

  // 2. Ждём результата
  const resultRes = await fetch(`https://suno-bark.hf.space/gradio_api/call/predict/${eventId}`);
  const textResult = await resultRes.text();

  let audioUrl = null;
  for (const line of textResult.split('\n')) {
    if (line.startsWith('data:')) {
      try {
        const parsed = JSON.parse(line.replace(/^data:\s*/, ''));
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (typeof item === 'string' && item.startsWith('http')) { audioUrl = item; break; }
            if (item && item.url) { audioUrl = item.url; break; }
          }
        }
      } catch (e) {}
    }
  }

  if (!audioUrl) throw new Error('Bark не вернул URL аудио');

  const audioRes = await fetch(audioUrl);
  const buf = Buffer.from(await audioRes.arrayBuffer());
  return { audio: buf.toString('base64'), mime: 'audio/wav' };
}

app.listen(process.env.PORT || 3000, () => {
  console.log('Backend on :' + (process.env.PORT || 3000));
});
