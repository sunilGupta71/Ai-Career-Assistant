import express from "express";
import { chat } from "../controllers/chatController.js";
import { protect } from "../middleware/auth.js";
import { aiLimiter } from "../middleware/rateLimiter.js";
import { chatValidator, validate } from "../validators/aiValidators.js";

const router = express.Router();

router.use(protect);
router.post("/", aiLimiter, chatValidator, validate, chat);

export default router;
