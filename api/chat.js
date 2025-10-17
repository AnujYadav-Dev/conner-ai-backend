import { GoogleGenerativeAI } from "@google/generative-ai";

export default async function handler(req, res) {
    // CORS for GitHub Pages
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (req.method === "OPTIONS") return res.status(200).end();

    if (req.method !== "POST")
        return res.status(405).json({ error: "Method not allowed" });

    try {
        const { message, contextWindow = [] } = req.body || {};
        if (!message || typeof message !== "string") {
            return res.status(400).json({ error: "Missing 'message' in body" });
        }

        const apiKey = process.env.CONNER_API_KEY;
        if (!apiKey) return res.status(500).json({ error: "Server not configured" });

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        // Convert optional context into model history
        const history = Array.isArray(contextWindow)
            ? contextWindow
                .filter((m) => m && m.role && m.content)
                .map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }))
            : [];

        const chat = model.startChat({ history });
        const result = await chat.sendMessage(message);
        const response = await result.response;
        const text = response.text();

        return res.status(200).json({
            success: true,
            message: text,
            timestamp: new Date().toISOString(),
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, error: "Upstream error" });
    }
}


