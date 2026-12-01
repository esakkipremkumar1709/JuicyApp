// Contextual fallback reply generator
export const getFallbackReplies = (msg) => {
  const trimmed = (msg || '').trim();
  const lower = trimmed.toLowerCase();
  if (!trimmed) {
    return [
      "Hey! How's your day going? 😊",
      "Hey there! 👋",
      "What are you up to today?",
      "Hope you're having a great day! ✨",
      "Hey, got a quick minute?"
    ];
  }

  // Check for simple math expressions (e.g., 1+1=?, 5*5, 100/4)
  const mathMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*([\+\-\*\/xX×÷])\s*(\d+(?:\.\d+)?)/);
  if (mathMatch) {
    const n1 = parseFloat(mathMatch[1]);
    const op = mathMatch[2];
    const n2 = parseFloat(mathMatch[3]);
    let ans = null;
    if (op === '+') ans = n1 + n2;
    else if (op === '-') ans = n1 - n2;
    else if (op === '*' || op.toLowerCase() === 'x' || op === '×') ans = n1 * n2;
    else if ((op === '/' || op === '÷') && n2 !== 0) ans = n1 / n2;
    if (ans !== null) {
      const resStr = Number.isInteger(ans) ? String(ans) : ans.toFixed(2);
      return [
        `It's ${resStr}! 😄`,
        `${resStr}, easy one 😉`,
        `The answer is ${resStr}!`,
        `${resStr} obviously! 💯`,
        `Haha ${resStr} of course! ✨`
      ];
    }
  }

  if (lower.includes('?') || lower.startsWith('can ') || lower.startsWith('are ') || lower.startsWith('do ') || lower.startsWith('will ') || lower.startsWith('how ') || lower.startsWith('what ') || lower.startsWith('where ') || lower.startsWith('when ')) {
    return [
      "Yes, absolutely! 😊",
      "Not really, what about you?",
      "Let me check and get back to you 🤔",
      "Sounds like a plan! Let's do it 🎉",
      "Tell me more about it!"
    ];
  }
  if (lower.includes('hi') || lower.includes('hello') || lower.includes('hey')) {
    return [
      "Hey! Great to hear from you 😊",
      "Hello! How have you been? 👋",
      "Hey! What's up? ✨",
      "Hi! Hope your day is going well!",
      "Hey there, good to see you!"
    ];
  }
  if (lower.includes('thank') || lower.includes('thx')) {
    return [
      "You're welcome! 😊",
      "Anytime! 👍",
      "Glad I could help! ✨",
      "No problem at all!",
      "Always happy to help! 🎉"
    ];
  }
  if (lower.includes('bye') || lower.includes('goodnight') || lower.includes('night') || lower.includes('see you')) {
    return [
      "See you later! 👋",
      "Take care! Have a great one 😊",
      "Good night, sleep well! 🌙",
      "Catch you soon! ✨",
      "Bye for now! 👋"
    ];
  }
  return [
    "Sounds good! 😊",
    "Sure, sounds fun! 👍",
    "Tell me more 👀",
    "Let's go! 🎉",
    "Totally agree! 😂"
  ];
};
