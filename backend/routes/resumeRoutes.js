import express from "express";
import {
  generateResume,
  improveResume,
  analyzeResume,
  downloadResumePdf,
} from "../controllers/resumeController.js";
import { protect } from "../middleware/auth.js";
import { aiLimiter } from "../middleware/rateLimiter.js";
import { uploadPdf } from "../middleware/upload.js";
import { resumeGenerateValidator, validate } from "../validators/aiValidators.js";

const router = express.Router();

router.use(protect);

router.post("/generate", aiLimiter, resumeGenerateValidator, validate, generateResume);
router.post("/improve", aiLimiter, uploadPdf.single("resume"), improveResume);
router.post("/analyze", aiLimiter, analyzeResume);
router.post("/download-pdf", downloadResumePdf);

export default router;
