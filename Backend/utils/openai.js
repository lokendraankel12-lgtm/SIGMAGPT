import "dotenv/config";

const FALLBACK_MESSAGE =
    "Demo response: Live AI credits/quota are currently unavailable, so a fallback response is being shown.";

const GROQ_MODELS = [
    "openai/gpt-oss-120b",
    "openai/gpt-oss-20b",
    "qwen/qwen3.8-27b"
];

const SYSTEM_PROMPT =
    "You are SigmaGPT, a smart, helpful, and concise AI assistant. Match the user's requested length strictly—if they ask for one line or a short answer, reply in 1-2 crisp sentences without extra theory or fluff. Only give detailed explanations when the user asks for details or code.";

const getOpenAIAPIResponse = async (message) => {
    try {
        const apiKey = process.env.GROQ_API_KEY;

        if (!apiKey || !apiKey.trim()) {
            return FALLBACK_MESSAGE;
        }

        for (const model of GROQ_MODELS) {
            const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model,
                    messages: [
                        {
                            role: "system",
                            content: SYSTEM_PROMPT
                        },
                        {
                            role: "user",
                            content: message
                        }
                    ]
                })
            });

            const data = await response.json();
            const reply = data?.choices?.[0]?.message?.content;

            if (reply) {
                return reply;
            }

            console.log(`Groq API issue (${model}):`, response.status, data?.error?.message || data);
        }

        return FALLBACK_MESSAGE;
    } catch (err) {
        console.log("AI request error:", err);
        return FALLBACK_MESSAGE;
    }
};

export default getOpenAIAPIResponse;