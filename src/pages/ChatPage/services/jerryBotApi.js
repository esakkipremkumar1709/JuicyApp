export const callGroqModel = async (modelName, prompt, apiKey) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.6, maxOutputTokens: 500 }
        })
      }
    );
    clearTimeout(timeoutId);
    if (res.ok) {
      const data = await res.json();
      const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const match = raw.match(/\[[\s\S]*\]/);
      if (match) {
        const arr = JSON.parse(match[0]);
        if (Array.isArray(arr) && arr.length > 0) {
          return arr.slice(0, 5).map(s => String(s).trim());
        }
      }
    } else {
      clearTimeout(timeoutId);
      const errData = await res.json().catch(() => ({}));
      console.warn(`Gemini error (${modelName}):`, errData);
    }
  } catch (err) {
    clearTimeout(timeoutId);
    console.warn(`Gemini assist failed with model ${modelName}:`, err);
  }
  return null;
};
