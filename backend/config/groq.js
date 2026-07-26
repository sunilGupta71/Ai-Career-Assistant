import Groq from "groq-sdk";

const missingApiKeyMessage = "[Groq] GROQ_API_KEY is not set. AI routes will fail until it is configured.";

if (!process.env.GROQ_API_KEY) {
  console.warn(missingApiKeyMessage);
}

let groqClient = null;

export const getGroqClient = () => {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is not configured.");
  }

  if (!groqClient) {
    groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }

  return groqClient;
};

// openai/gpt-oss-120b is Groq's flagship general-purpose model — strong quality,
// fast inference, and JSON mode support for the structured-output routes.
// Override with GROQ_MODEL if you want to point at another Groq-hosted model
// (e.g. llama-3.3-70b-versatile).
export const DEFAULT_MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
