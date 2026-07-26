import express from "express";
import { matchJob } from "../controllers/jobMatchController.js";
import { protect } from "../middleware/auth.js";
import { aiLimiter } from "../middleware/rateLimiter.js";
import { jobMatchValidator, validate } from "../validators/aiValidators.js";

const router = express.Router();

router.use(protect);
router.post("/match", aiLimiter, jobMatchValidator, validate, matchJob);

export default router;
