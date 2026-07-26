import { asyncHandler } from "../utils/asyncHandler.js";
import { streamCompletion, CAREER_COACH_SYSTEM_PROMPT } from "../services/aiService.js";
import { saveHistory } from "./historyController.js";

// @route POST /api/chat (SSE streaming)
// body: { message: string, history: [{ role: 'user'|'assistant', content: string }] }
export const chat = asyncHandler(async (req, res) => {
  const { message, history = [] } = req.body;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const messages = [
    { role: "system", content: CAREER_COACH_SYSTEM_PROMPT },
    ...history.slice(-10).map((m) => ({ role: m.role, content: m.content })),
    { role: "user", content: message },
  ];

  try {
    const fullText = await streamCompletion({
      messages,
      onToken: (token) => res.write(`data: ${JSON.stringify({ token })}\n\n`),
    });

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();

    await saveHistory({
      userId: req.user._id,
      type: "chat",
      title: message.slice(0, 60),
      input: { message },
      output: fullText,
    });
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
    res.end();
  }
});
