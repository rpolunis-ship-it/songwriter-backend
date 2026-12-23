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

app.use(express.static(__dirname));
app.get('/api/health', (_, res) => res.json({ ok: true, mode: 'huggingface-space' }));

app.post('/api/generate', async (req, res) => {
  const { prompt, genre = 'Поп' } = req.body || {};
  if (!prompt) return res.status(400).json({ error: 'prompt required' });

  try {
    const result = await generateWithSpace(prompt, genre);
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

async function generateWithSpace(prompt, genre) {
  // Публичный Space Hugging Face: facebook/MusicGen (Gradio API)
  // Шаг 1: отправляем предикт
  const startRes = await fetch('https://facebook-musicgen.hf.space/gradio_api/call/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      data: [`${genre} music, ${prompt}`]
    })
  });

  if (!startRes.ok) {
    const errText = await startRes.text();
    throw new Error(`Space start error (${startRes.status}): ${errText}`);
  }

  const startData = await startRes.json();
  const eventId = startData.event_id;
  if (!eventId) throw new Error('Space не вернул event_id: ' + JSON.stringify(startData));

  // Шаг 2: слушаем поток событий результата
  const resultRes = await fetch(`https://facebook-musicgen.hf.space/gradio_api/call/predict/${eventId}`);
  const text = await resultRes.text();

  // Поток содержит строки вида: data: [...]
  const dataLine = text.split('\n').find(l => l.startsWith('data:'));
  if (!dataLine) throw new Error('Space не вернул данные: ' + text.slice(0, 200));

  const parsed = JSON.parse(dataLine.replace(/^data:\s*/, ''));

  // Результат обычно содержит URL файла аудио
  let audioUrl = null;
  if (Array.isArray(parsed)) {
    for (const item of parsed) {
      if (typeof item === 'string' && (item.startsWith('http') || item.includes('.wav'))) {
        audioUrl = item;
        break;
      }
      if (item && item.url) { audioUrl = item.url; break; }
    }
  }

  if (!audioUrl) {
    throw new Error('Space не вернул URL аудио: ' + JSON.stringify(parsed).slice(0, 300));
  }

  const audioRes = await fetch(audioUrl);
  const buf = Buffer.from(await audioRes.arrayBuffer());
  return { audio: buf.toString('base64'), mime: 'audio/wav' };
}

app.listen(process.env.PORT || 3000, () => {
  console.log('Backend on :' + (process.env.PORT || 3000));
});

