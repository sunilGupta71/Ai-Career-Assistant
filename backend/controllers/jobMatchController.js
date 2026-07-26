import { asyncHandler } from "../utils/asyncHandler.js";
import { getStructuredCompletion } from "../services/aiService.js";
import { saveHistory } from "./historyController.js";

// @route POST /api/job/match
export const matchJob = asyncHandler(async (req, res) => {
  const { resumeText, jobDescription } = req.body;

  const result = await getStructuredCompletion("jobMatch", { resumeText, jobDescription });

  await saveHistory({
    userId: req.user._id,
    type: "job_match",
    title: "Job Match Analysis",
    input: { jobDescriptionPreview: jobDescription.slice(0, 300) },
    output: result,
  });

  res.json({ success: true, data: result });
});
