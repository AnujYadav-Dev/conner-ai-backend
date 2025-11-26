import { GoogleGenerativeAI } from "@google/generative-ai";
import {
    processContextWindow,
    extractPersonalityFromContext,
    updateSystemPromptForPersonality
} from "../utils/prompts.js";

export default async function handler(req, res) {
    // CORS configuration for specific domains and localhost
    const allowedOrigins = [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'https://conner-ai.vercel.app'
    ];

    const origin = req.headers.origin;
    if (allowedOrigins.includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
    }

    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.setHeader("Access-Control-Allow-Credentials", "true");

    if (req.method === "OPTIONS") return res.status(200).end();

    if (req.method !== "POST")
        return res.status(405).json({ error: "Method not allowed" });

    try {
        const { message, contextWindow = [], personality = 'supportive' } = req.body || {};
        if (!message || typeof message !== "string") {
            return res.status(400).json({ error: "Missing 'message' in body" });
        }

        const apiKey = process.env.CONNER_API_KEY;
        if (!apiKey) return res.status(500).json({ error: "Server not configured" });

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        // Extract personality from context if not provided
        const aiPersonality = personality || extractPersonalityFromContext(contextWindow);

        // Process context window with system prompt based on personality
        const history = processContextWindow(contextWindow, aiPersonality);

        // Start chat with processed history
        console.log("[Gemini API Request] History:", JSON.stringify(history, null, 2));
        console.log("[Gemini API Request] User Message:", message);
        const chat = model.startChat({ history });
        const result = await chat.sendMessage(message);
        const response = await result.response;
        const text = response.text();

        return res.status(200).json({
            success: true,
            message: text,
            timestamp: new Date().toISOString(),
            personality: aiPersonality, // Return the personality used
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, error: "Upstream error" });
    }
}


