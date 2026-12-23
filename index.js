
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

const ACE_KEY = process.env.ACE_MUSIC_API_KEY || '';

app.use(express.static(__dirname));
app.get('/api/health', (_, res) => res.json({ ok: true, ace: !!ACE_KEY }));

app.post('/api/generate', async (req, res) => {
  const { prompt, genre = 'Поп' } = req.body || {};
  if (!prompt) return res.status(400).json({ error: 'prompt required' });
  if (!ACE_KEY) return res.status(500).json({ error: 'ACE_MUSIC_API_KEY не задан' });

  try {
    const result = await generateWithACE(prompt, genre);
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

async function generateWithACE(prompt, genre) {
  // 1. Создаём задачу на генерацию музыки
  const createRes = await fetch('https://api.acemusic.ai/v1/tasks', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${ACE_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      capability: 'song_generate',
      params: {
        prompt: `${genre} music, ${prompt}`,
        duration: 30
      }
    })
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`ACE create error (${createRes.status}): ${errText}`);
  }

  const task = await createRes.json();
  const taskId = task.id || task.task_id || (task.data && task.data.id);
  if (!taskId) {
    throw new Error('ACE не вернул task_id: ' + JSON.stringify(task).slice(0, 200));
  }

  // 2. Ждём завершения задачи (до 120 секунд)
  for (let i = 0; i < 60; i++) {
    await new Promise(r => setTimeout(r, 2000));

    const pollRes = await fetch(`https://api.acemusic.ai/v1/tasks/${taskId}`, {
      headers: { 'Authorization': `Bearer ${ACE_KEY}` }
    });
    const status = await pollRes.json();

    const state = status.status || (status.data && status.data.status);

    if (state === 'succeeded' || state === 'completed') {
      // Ищем ссылку на аудио в ответе
      const audioUrl = status.audio_url ||
        (status.data && status.data.audio_url) ||
        (status.result && status.result.audio_url) ||
        (status.data && status.data.result && status.data.result.audio_url);

      if (!audioUrl) {
        throw new Error('ACE: нет ссылки на аудио: ' + JSON.stringify(status).slice(0, 300));
      }

      const audioRes = await fetch(audioUrl);
      const buf = Buffer.from(await audioRes.arrayBuffer());
      return { audio: buf.toString('base64'), mime: 'audio/mpeg' };
    }

    if (state === 'failed' || state === 'error') {
      throw new Error(`ACE failed: ${status.error || JSON.stringify(status).slice(0, 200)}`);
    }
  }

  throw new Error('ACE: превышено время ожидания');
}

app.listen(process.env.PORT || 3000, () => {
  console.log('Backend on :' + (process.env.PORT || 3000));
});
