import { asyncHandler } from "../utils/asyncHandler.js";
import { getStructuredCompletion } from "../services/aiService.js";
import { saveHistory } from "./historyController.js";

// @route POST /api/interview/questions
export const generateInterviewQuestions = asyncHandler(async (req, res) => {
  const { role, experienceLevel, focusAreas } = req.body;

  const result = await getStructuredCompletion("interviewQuestions", { role, experienceLevel, focusAreas });

  await saveHistory({
    userId: req.user._id,
    type: "interview_questions",
    title: `Interview Prep - ${role}`,
    input: { role, experienceLevel },
    output: result,
  });

  res.json({ success: true, data: result });
});
