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
  // ... остальной код без изменений (poll /api/jobs/{id}, clips[0].audio_url)
}
