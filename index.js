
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
        model: 'acemusic1.1-preview',
        caption: `${genre} music, ${prompt}`,
        duration_sec: 30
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
