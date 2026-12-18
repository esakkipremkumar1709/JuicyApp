import { useEffect } from 'react';
import { getFallbackReplies } from '../services/jerryFallback';
import { callGroqModel as callGroqModelApi } from '../services/jerryBotApi';

const useJerryAssist = ({
  showJerryBubble,
  setShowJerryBubble,
  showJerryPanel,
  setShowJerryPanel,
  jerrySuggestions,
  setJerrySuggestions,
  jerryLoading,
  setJerryLoading,
  jerryPanelRef,
  showEmojiPicker,
  setShowEmojiPicker,
  emojiPickerRef,
  showAttachMenu,
  setShowAttachMenu,
  attachMenuRef,
  messageInputRef,
}) => {
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (showEmojiPicker && emojiPickerRef.current && !emojiPickerRef.current.contains(e.target)) {
        const emojiBtn = document.getElementById('emoji-picker-button');
        if (!emojiBtn || !emojiBtn.contains(e.target)) {
          setShowEmojiPicker(false);
        }
      }
      if (showAttachMenu && attachMenuRef.current && !attachMenuRef.current.contains(e.target)) {
        const attachBtn = document.getElementById('attach-menu-button');
        if (!attachBtn || !attachBtn.contains(e.target)) {
          setShowAttachMenu(false);
        }
      }
      if (showJerryPanel && jerryPanelRef.current && !jerryPanelRef.current.contains(e.target)) {
        const bubbleBtn = document.getElementById('jerry-assist-bubble-btn');
        if (!bubbleBtn || !bubbleBtn.contains(e.target)) {
          setShowJerryPanel(false);
        }
      }
      if (showJerryBubble) {
        const bubbleBtn = document.getElementById('jerry-assist-bubble-btn');
        const panelEl = jerryPanelRef.current;
        const inputEl = messageInputRef.current;
        const clickedBubble = bubbleBtn && bubbleBtn.contains(e.target);
        const clickedPanel = panelEl && panelEl.contains(e.target);
        const clickedInput = inputEl && (inputEl === e.target || inputEl.contains(e.target));
        if (!clickedBubble && !clickedPanel && !clickedInput) {
          setShowJerryBubble(false);
          setShowJerryPanel(false);
        }
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => {
      document.removeEventListener('click', handleOutsideClick);
    };
  }, [showEmojiPicker, showAttachMenu, showJerryPanel, showJerryBubble]);

  // ── Jerry Bot In-Chat Assist: fetch reply suggestions ───────────────────
  const fetchJerrySuggestions = async (lastMsg) => {
    setJerryLoading(true);
    setJerrySuggestions([]);

    const cleanMsg = (typeof lastMsg === 'string' ? lastMsg : '').trim();

    // If there is no incoming message to respond to, provide starter replies with a natural buffer loading delay
    if (!cleanMsg) {
      setTimeout(() => {
        setJerrySuggestions(getFallbackReplies(''));
        setJerryLoading(false);
      }, 550);
      return;
    }

    try {
      const apiKey = (process.env.REACT_APP_GEMINI_API_KEY || '').trim();
      if (!apiKey) {
        setTimeout(() => {
          setJerrySuggestions(getFallbackReplies(cleanMsg));
          setJerryLoading(false);
        }, 550);
        return;
      }

      const now = new Date();
      const currentDate = now.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      const currentTime = now.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });

      const prompt = `You are Jerry Bot ✨ in the Juicy chat app.
Current local date and time: ${currentDate}, ${currentTime}. Always use this exact date, day of the week, and time if the message asks about today, the date, day, or time.
The user received this incoming chat message: "${cleanMsg}".
Analyze what this message is actually asking, saying, or calculating:
- If it is a question, math problem (e.g. "1+1=?"), riddle, or fact query: YOU MUST PROVIDE THE ACTUAL CORRECT ANSWER/SOLUTION (e.g. "It's 2! 😄", "The answer is 2", "2! Easy one 😉") along with natural reply options.
- If it is a conversation, plan, greeting, or comment: provide smart, natural, contextual replies matching the conversation.
Format: Return ONLY a valid JSON array of 5 short strings. No markdown, no intro.
Example: ["Answer 1", "Answer 2", "Answer 3", "Answer 4", "Answer 5"]`;

      const callGroqModel = async (modelName) => {
        return callGroqModelApi(modelName, prompt, apiKey);
      };

      const modelsToTry = ['gemini-3.5-flash-lite', 'gemini-3.6-flash', 'gemini-flash-lite-latest'];
      for (const m of modelsToTry) {
        const results = await callGroqModel(m);
        if (results && results.length > 0) {
          setJerrySuggestions(results);
          setJerryLoading(false);
          return;
        }
      }
    } catch (e) {
      console.warn('Jerry assist fetch failed:', e);
    }

    // Fallback if API fails or parse fails
    setJerrySuggestions(getFallbackReplies(cleanMsg));
    setJerryLoading(false);
  };

  return {
    fetchJerrySuggestions,
  };
};

export default useJerryAssist;