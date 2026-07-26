import { asyncHandler } from "../utils/asyncHandler.js";
import { streamCompletion, getStructuredCompletion, getTextCompletion } from "../services/aiService.js";
import { extractTextFromPdf } from "../services/pdfService.js";
import { streamResumePdf } from "../utils/pdfGenerator.js";
import { saveHistory } from "./historyController.js";

// @route POST /api/resume/generate (SSE streaming)
export const generateResume = asyncHandler(async (req, res) => {
  const data = req.body;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  let fullText = "";
  try {
    fullText = await streamCompletion({
      promptKey: "resumeGenerate",
      data,
      onToken: (token) => {
        res.write(`data: ${JSON.stringify({ token })}\n\n`);
      },
    });

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();

    await saveHistory({
      userId: req.user._id,
      type: "resume_generate",
      title: `Resume - ${data.targetRole}`,
      input: data,
      output: fullText,
    });
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
    res.end();
  }
});

// @route POST /api/resume/improve (multipart PDF upload)
export const improveResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "Please upload a PDF resume." });
  }

  const extractedText = await extractTextFromPdf(req.file.buffer);

  if (!extractedText || extractedText.length < 20) {
    return res.status(422).json({ success: false, message: "Could not extract readable text from this PDF." });
  }

  const improved = await getTextCompletion("resumeImprove", extractedText);

  await saveHistory({
    userId: req.user._id,
    type: "resume_improve",
    title: "Resume Improvement",
    input: { originalTextPreview: extractedText.slice(0, 500) },
    output: improved,
  });

  res.json({ success: true, data: { originalText: extractedText, improvedResume: improved } });
});

// @route POST /api/resume/analyze
export const analyzeResume = asyncHandler(async (req, res) => {
  const { resumeText, jobDescription } = req.body;

  if (!resumeText) {
    return res.status(400).json({ success: false, message: "resumeText is required." });
  }

  const analysis = await getStructuredCompletion("resumeAnalyze", {
    resumeText,
    jobDescription: jobDescription || "",
  });

  await saveHistory({
    userId: req.user._id,
    type: "resume_analyze",
    title: "ATS Score Analysis",
    input: { resumeTextPreview: resumeText.slice(0, 500) },
    output: analysis,
  });

  res.json({ success: true, data: analysis });
});

// @route POST /api/resume/download-pdf
export const downloadResumePdf = asyncHandler(async (req, res) => {
  const { content, filename } = req.body;
  if (!content) {
    return res.status(400).json({ success: false, message: "content is required." });
  }
  streamResumePdf(res, content, filename || "resume.pdf");
});
