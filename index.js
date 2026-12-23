
async function generateWithReplicate(prompt, genre) {
  const startRes = await fetch('https://api.replicate.com/v1/predictions', {
    method: 'POST',
    headers: {
      'Authorization': `Token ${REPLICATE_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      version: "671ac645ce5e552cc63a54a2bbff63fcf798043055d2b43c18a9f16e11e82434",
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
