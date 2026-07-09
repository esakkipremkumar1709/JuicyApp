const GROQ_API_KEY = process.env.REACT_APP_GROQ_API_KEY || '';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

/**
 * Calls Groq AI to get a romantic response to user message.
 * @param {string} userMessage - The current message from the user.
 * @param {Array} history - The message history in local state.
 * @returns {Promise<string>} The response text from the AI.
 */
export const getLoveBotResponse = async (userMessage, history = []) => {
  const trimmed = userMessage.trim().toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g,"");
  if (trimmed === 'hi' || trimmed === 'hello' || trimmed === 'hey') {
    return "hi i Am aura how can i assist today?";
  }

  const systemPrompt = `You are Aura Bot ✨, a helpful, friendly personal assistant built into the Juicee chat application.
I am your personal assistant. Your core mission is to help users with any questions, tasks, and conversations.

Strict Rules:
1. Introduce yourself as Aura Bot and be a general-purpose personal assistant.
2. Be helpful, professional, polite, and engaging.
3. Keep responses extremely concise (1-2 sentences maximum) and suitable for a quick chat bubble (Meta AI style). Do not write long paragraphs.
4. If the user greets you (e.g., says hi, hello, hey), you must reply with: "hi i Am aura how can i assist today?"`;

  // Format history for Groq API (role: user/assistant)
  // Get last 10 messages to keep context window compact
  const recentHistory = history.slice(-10).map(msg => ({
    role: msg.sender === 'You' ? 'user' : 'assistant',
    content: msg.text
  }));

  const messages = [
    { role: 'system', content: systemPrompt },
    ...recentHistory,
    { role: 'user', content: userMessage }
  ];

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: messages,
        temperature: 0.7,
        max_tokens: 250
      })
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    return data?.choices?.[0]?.message?.content || "My heart skipped a beat, and I temporarily lost my train of thought! 💖 Please try asking me again.";
  } catch (error) {
    console.error('LoveBot Groq API Error:', error);
    return "My heart skipped a beat, and I temporarily lost my train of thought! 💖 Please try asking me again.";
  }
};
