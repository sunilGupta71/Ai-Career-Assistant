import express from "express";
import { generateInterviewQuestions } from "../controllers/interviewController.js";
import { protect } from "../middleware/auth.js";
import { aiLimiter } from "../middleware/rateLimiter.js";
import { interviewValidator, validate } from "../validators/aiValidators.js";

const router = express.Router();

router.use(protect);
router.post("/questions", aiLimiter, interviewValidator, validate, generateInterviewQuestions);

export default router;
