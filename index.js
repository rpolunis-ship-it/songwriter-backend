
async function generateWithSpace(prompt, genre) {
  // Правильный эндпоинт публичного Space facebook/MusicGen
  const startRes = await fetch('https://facebook-musicgen.hf.space/gradio_api/call/predict_batched', {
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

  // Ждём результата (поток SSE)
  const resultRes = await fetch(`https://facebook-musicgen.hf.space/gradio_api/call/predict_batched/${eventId}`);
  const text = await resultRes.text();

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
