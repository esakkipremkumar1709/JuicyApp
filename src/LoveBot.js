const getEffectiveApiKey = () => {
  return (process.env.REACT_APP_GEMINI_API_KEY || '').trim();
};

const GEMINI_MODEL = 'gemini-3.6-flash';
const GEMINI_FALLBACK_MODEL = 'gemini-3.5-flash-lite';

/**
 * Cleans and formats AI response strings into clean plain text with proper line breaks,
 * converting raw HTML (<br>) and markdown table syntax (|) into readable bullet points.
 */
const cleanAndFormatAiResponse = (text) => {
  if (!text || typeof text !== 'string') return text;

  let cleaned = text;

  // Replace HTML line breaks (<br>, <br/>, <br />) with real newlines
  cleaned = cleaned.replace(/<br\s*\/?>/gi, '\n');

  // Convert markdown table rows with pipes '|' into clean bullet points
  if (cleaned.includes('|')) {
    const lines = cleaned.split('\n');
    const processedLines = lines.map(line => {
      // Ignore separator lines like |---|---|
      if (/^\|[\s\-:|]+\|$/.test(line.trim())) {
        return '';
      }
      // If line contains markdown table cells
      if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
        const parts = line.split('|').map(p => p.trim()).filter(Boolean);
        if (parts.length >= 2) {
          // Skip table header row if it contains generic labels like "Topic" & "Key Points"
          if (parts[0].toLowerCase() === 'topic' && parts[1].toLowerCase().includes('point')) {
            return '';
          }
          return `• **${parts[0]}**: ${parts[1]}`;
        }
      }
      // Replace inline pipes used as column separators with clean spacing/bullets
      if (line.includes('||')) {
        return line.replace(/\|\|/g, '\n• ');
      }
      return line;
    });

    cleaned = processedLines.filter(line => line !== '').join('\n');
  }

  // Normalize 3+ consecutive newlines into double newlines
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n');

  return cleaned.trim();
};

/**
 * Calls Google Gemini AI to get a response to user message.
 * Supports conversational flow with history context.
 * @param {string} userMessage - The current message from the user.
 * @param {Array} history - The message history in local state.
 * @returns {Promise<string>} The response text from the AI.
 */
export const getLoveBotResponse = async (userMessage, history = []) => {
  if (!userMessage || !userMessage.trim()) {
    return "Hi! How can I assist you today? 😊";
  }

  const cleanUserMessage = userMessage.trim();
  const apiKey = getEffectiveApiKey();

  if (!apiKey) {
    console.error('REACT_APP_GEMINI_API_KEY is not defined in environment variables.');
    return "⚠️ Gemini API key is not configured. Please ensure REACT_APP_GEMINI_API_KEY is set in your .env file.";
  }

  const systemPrompt = `You are jerry Bot ✨, an intelligent, versatile, and friendly AI personal assistant (built into the Juicy app). You function like ChatGPT and Meta AI. Provide clear, smart, concise answers to any question. IMPORTANT: Always format output as clean plain text with standard line breaks (\n) and bullet points. Never use Markdown tables (no '|' pipes) or HTML tags like <br>.`;

  // Build conversation history in Gemini format
  const recentHistory = (history || [])
    .slice(-6)
    .map(msg => ({
      role: (msg.sender === 'You' || msg.senderId !== 'lovebot') ? 'user' : 'model',
      parts: [{ text: typeof msg.text === 'string' ? msg.text : '' }]
    }))
    .filter(m => m.parts[0].text.trim() !== '');

  const contents = [
    ...recentHistory,
    { role: 'user', parts: [{ text: cleanUserMessage }] }
  ];

  const callGemini = async (modelName) => {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: contents,
          generationConfig: { temperature: 0.7, maxOutputTokens: 1000 }
        })
      }
    );

    if (response.ok) {
      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        return cleanAndFormatAiResponse(text.trim());
      }
    } else {
      const errData = await response.json().catch(() => ({}));
      console.warn(`Gemini API error (${modelName}):`, errData);
      throw new Error(`Gemini API failed with status ${response.status}`);
    }
  };

  try {
    return await callGemini(GEMINI_MODEL);
  } catch (primaryError) {
    console.warn('Attempting fallback model due to:', primaryError.message);
    try {
      return await callGemini(GEMINI_FALLBACK_MODEL);
    } catch (fallbackError) {
      console.warn('Fallback model also failed:', fallbackError.message);
    }
  }

  // Fallback error message if all attempts fail
  return "⚠️ I'm having trouble connecting right now. Please check your internet connection and try again shortly.";
};
