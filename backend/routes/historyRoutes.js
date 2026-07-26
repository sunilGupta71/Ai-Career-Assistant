import express from "express";
import { getHistory, getHistoryItem, deleteHistoryItem } from "../controllers/historyController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);
router.get("/", getHistory);
router.get("/:id", getHistoryItem);
router.delete("/:id", deleteHistoryItem);

export default router;
