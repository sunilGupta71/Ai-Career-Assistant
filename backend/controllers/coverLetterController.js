import { asyncHandler } from "../utils/asyncHandler.js";
import { streamCompletion } from "../services/aiService.js";
import { saveHistory } from "./historyController.js";

// @route POST /api/coverletter/generate (SSE streaming)
export const generateCoverLetter = asyncHandler(async (req, res) => {
  const data = req.body;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  try {
    const fullText = await streamCompletion({
      promptKey: "coverLetter",
      data,
      onToken: (token) => res.write(`data: ${JSON.stringify({ token })}\n\n`),
    });

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();

    await saveHistory({
      userId: req.user._id,
      type: "cover_letter",
      title: `Cover Letter - ${data.companyName}`,
      input: { companyName: data.companyName, jobDescriptionPreview: data.jobDescription?.slice(0, 300) },
      output: fullText,
    });
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
    res.end();
  }
});
