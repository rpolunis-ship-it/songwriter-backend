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

app.use(express.static(__dirname));

app.get('/api/health', (_, res) => res.json({ ok: true, hf: !!HF_TOKEN }));

app.post('/api/generate', async (req, res) => {
  const { prompt, genre = 'Поп' } = req.body || {};
  if (!prompt) return res.status(400).json({ error: 'prompt required' });
  if (!HF_TOKEN) return res.status(500).json({ error: 'HF_TOKEN не задан' });

  try {
    const result = await generateWithRetry(prompt, genre);
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

async function generateWithRetry(prompt, genre, maxAttempts = 4) {
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      // НОВЫЙ АДРЕС HUGGING FACE
      const r = await fetch(
        'https://router.huggingface.co/hf-inference/models/facebook/musicgen-small',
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
          timeout: 180000
        }
      );

      if (r.status === 503) {
        const waitTime = (attempt * 10) * 1000;
        console.log(`Модель загружается (попытка ${attempt}), ждем ${waitTime / 1000} сек...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
        continue;
      }

      if (!r.ok) {
        const errText = await r.text();
        throw new Error(`HF error ${r.status}: ${errText}`);
      }

      const buf = Buffer.from(await r.arrayBuffer());
      return { audio: buf.toString('base64'), mime: 'audio/wav' };

    } catch (e) {
      lastError = e;
      console.log(`Попытка ${attempt} не удалась: ${e.message}`);
      if (attempt < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }
  }
  throw new Error(`Не удалось сгенерировать после ${maxAttempts} попыток. Последняя ошибка: ${lastError.message}`);
}

app.listen(process.env.PORT || 3000, () => {
  console.log('Backend on :' + (process.env.PORT || 3000));
});
