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

const TUNOVA_KEY = process.env.TUNOVA_API_KEY || '';

app.use(express.static(__dirname));
app.get('/api/health', (_, res) => res.json({ ok: true, tunova: !!TUNOVA_KEY }));

app.post('/api/generate', async (req, res) => {
  const { prompt, genre = 'Поп', voice = 'Женский', timbre = 'Мягкий', instruments = [], instrumental = false, lyrics = '' } = req.body || {};
  if (!prompt && !lyrics) return res.status(400).json({ error: 'prompt or lyrics required' });
  if (!TUNOVA_KEY) return res.status(500).json({ error: 'TUNOVA_API_KEY не задан' });

  const voiceMap = { 'Женский': 'female vocal', 'Мужской': 'male vocal', 'Дуэт': 'duet vocals', 'Хор': 'choir vocals' };
  const timbreMap = { 'Мягкий': 'soft timbre', 'Глубокий': 'deep timbre', 'Звонкий': 'bright timbre', 'Хриплый': 'raspy timbre' };
  const genreMap = { 'Поп':'pop','Рок':'rock','Рэп':'rap','Лирика':'lyrical ballad','Танцевальная':'dance','Лоу-фай':'lofi','Джаз':'jazz','Блюз':'blues','Электроника':'electronic','Фолк':'folk','R&B':'rnb','Металл':'metal','Кантри':'country','Регги':'reggae','Классика':'classical' };

  let fullPrompt = `${genreMap[genre] || genre} music`;
  if (!instrumental) fullPrompt += `, ${voiceMap[voice] || voice}, ${timbreMap[timbre] || timbre}`;
  if (instruments.length) fullPrompt += `, instruments: ${instruments.join(', ')}`;
  if (prompt) fullPrompt += `, ${prompt}`;
  if (instrumental) fullPrompt += `, instrumental, no vocals`;
  if (lyrics) fullPrompt += `, lyrics: ${lyrics}`;

  try {
    const result = await generateWithTunova(fullPrompt, instrumental);
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

async function generateWithTunova(prompt, instrumental = false) {
  const startRes = await fetch('https://api.tunova.ai/api/generate', {
    method: 'POST',
    headers: { 'X-API-Key': TUNOVA_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, make_instrumental: instrumental })
  });

  if (!startRes.ok) {
    const errText = await startRes.text();
    throw new Error(`Tunova start error (${startRes.status}): ${errText}`);
  }

  const startData = await startRes.json();
  const jobId = startData.job_id;
  if (!jobId) throw new Error('Tunova не вернул job_id');

  for (let i = 0; i < 90; i++) {
    await new Promise(r => setTimeout(r, 3000));

    const pollRes = await fetch(`https://api.tunova.ai/api/jobs/${jobId}`, {
      headers: { 'X-API-Key': TUNOVA_KEY }
    });
    const status = await pollRes.json();

    if (status.status === 'complete') {
      const audioUrl = status.clips && status.clips[0] && status.clips[0].audio_url;
      if (!audioUrl) throw new Error('Tunova: нет audio_url');
      const audioRes = await fetch(audioUrl);
      const buf = Buffer.from(await audioRes.arrayBuffer());
      return { audio: buf.toString('base64'), mime: 'audio/mpeg' };
    }

    if (status.status === 'failed' || status.status === 'error') {
      throw new Error(`Tunova failed: ${status.error || 'unknown'}`);
    }
  }

  throw new Error('Tunova: превышено время ожидания');
}

app.listen(process.env.PORT || 3000, () => {
  console.log('Backend on :' + (process.env.PORT || 3000));
});
