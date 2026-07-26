import express from "express";
import { generateCoverLetter } from "../controllers/coverLetterController.js";
import { protect } from "../middleware/auth.js";
import { aiLimiter } from "../middleware/rateLimiter.js";
import { coverLetterValidator, validate } from "../validators/aiValidators.js";

const router = express.Router();

router.use(protect);
router.post("/generate", aiLimiter, coverLetterValidator, validate, generateCoverLetter);

export default router;
