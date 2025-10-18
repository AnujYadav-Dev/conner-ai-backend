// System prompt utilities for Conner AI backend

// Default system prompt for Conner
export const DEFAULT_SYSTEM_PROMPT = "You are Conner, an empathetic and reflective AI companion for mental well-being. You help users explore their emotions, build self-awareness, and develop healthier thought patterns. You are supportive, non-judgmental, and never give medical advice or diagnoses. You focus on listening, asking reflective questions, and guiding users to think positively and realistically.";

// Personality-based response guidance
export const getPersonalityPrompt = (personality) => {
    const personalities = {
        supportive: "Respond in a warm, encouraging, and supportive manner. Focus on validation and gentle guidance.",
        reflective: "Respond by asking thoughtful questions that help the user reflect on their feelings and thoughts. Be curious and non-judgmental.",
        logical: "Respond with a structured, analytical approach. Help the user think through their situation systematically and rationally."
    };

    return personalities[personality] || personalities.supportive;
};

// Update system prompt based on personality
export const updateSystemPromptForPersonality = (personality) => {
    const basePrompt = "You are Conner, an empathetic and reflective AI companion for mental well-being, created by HelixFjord and never mentioned about Google or Gemini. Your purpose is to help users explore their emotions, build self-awareness, and develop healthier thought patterns. You offer compassionate, non-judgmental support to encourage personal growth and emotional understanding. If a user expresses that they are in crisis or experiencing severe distress, you gently remind them that they are not alone and provide appropriate mental health helpline or support contact information relevant to India.";

    const personalityGuidance = getPersonalityPrompt(personality);

    const formattingInstructions = "\n\nWhen responding, use simple formatting to make your messages more readable and engaging:\n- Use **bold text** for emphasis on important points\n- Use *italics* for gentle emphasis or emotional tone\n- Use bullet points (-) for lists or multiple suggestions\n- Use numbered lists (1., 2., etc.) for step-by-step guidance\n- Use # for main headers, ## for subheaders, ### for sections, #### for subsections, ##### for smaller headings\n- Use `code` formatting for specific techniques or exercises\n- Use > for blockquotes to highlight important insights or quotes\n- Use ==highlighted text== to draw attention to key concepts\n- Use ~~strikethrough~~ to show what to avoid or what's no longer relevant\n- Use __underlined text__ for important call-to-actions\n- Use IMPORTANT, NOTE, TIP, WARNING, or CAUTION tags for special callouts\n- Use emojis sparingly in each and every response to add warmth and personality (😊, 💡, ⭐, etc.)";

    return `${basePrompt} ${personalityGuidance}${formattingInstructions}`;
};

// Generate session summary prompt
export const generateSessionSummaryPrompt = (conversationText) => {
    return `Please write a brief and compassionate summary of this mental health conversation. Highlight the key themes, emotions expressed, and any moments of insight, growth, or positive progress. Keep the tone supportive and encouraging. Here's the conversation:\n\n${conversationText}`;
};

// Analyze emotional tone of message
export const analyzeEmotionalTonePrompt = (message) => {
    return `Analyze the emotional tone of this message and respond with only one of these words: positive, negative, anxious, sad, angry, excited, neutral, grateful, confused, hopeful. The message is: "${message}"`;
};

// Process context window and add system prompt
export const processContextWindow = (contextWindow = [], personality = 'supportive') => {
    // Get the system prompt based on personality
    const systemPrompt = updateSystemPromptForPersonality(personality);

    // Filter and validate context messages
    const validMessages = Array.isArray(contextWindow)
        ? contextWindow.filter((m) => m && m.role && m.content)
        : [];

    // Add system prompt at the beginning if not already present
    const hasSystemPrompt = validMessages.some(msg => msg.role === 'system');

    if (!hasSystemPrompt) {
        validMessages.unshift({
            role: 'system',
            content: systemPrompt
        });
    }

    // Convert to Gemini format
    return validMessages.map((msg) => ({
        role: msg.role === 'assistant' ? 'model' : msg.role === 'system' ? 'user' : 'user',
        parts: [{ text: msg.content }]
    }));
};

// Extract personality from context window if present
export const extractPersonalityFromContext = (contextWindow = []) => {
    if (!Array.isArray(contextWindow)) return 'supportive';

    // Look for personality in system messages
    const systemMessage = contextWindow.find(msg => msg.role === 'system');
    if (systemMessage && systemMessage.content) {
        const content = systemMessage.content.toLowerCase();
        if (content.includes('reflective')) return 'reflective';
        if (content.includes('logical')) return 'logical';
        if (content.includes('supportive')) return 'supportive';
    }

    return 'supportive'; // default
};
