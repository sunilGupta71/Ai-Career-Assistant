import History from "../models/History.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// @route GET /api/history?type=resume_generate&page=1&limit=20
export const getHistory = asyncHandler(async (req, res) => {
  const { type, page = 1, limit = 20 } = req.query;

  const filter = { user: req.user._id };
  if (type) filter.type = type;

  const skip = (Number(page) - 1) * Number(limit);

  const [items, total] = await Promise.all([
    History.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    History.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: {
      items,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) },
    },
  });
});

// @route GET /api/history/:id
export const getHistoryItem = asyncHandler(async (req, res) => {
  const item = await History.findOne({ _id: req.params.id, user: req.user._id });
  if (!item) {
    return res.status(404).json({ success: false, message: "History item not found." });
  }
  res.json({ success: true, data: { item } });
});

// @route DELETE /api/history/:id
export const deleteHistoryItem = asyncHandler(async (req, res) => {
  const item = await History.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!item) {
    return res.status(404).json({ success: false, message: "History item not found." });
  }
  res.json({ success: true, message: "History item deleted." });
});

/**
 * Internal helper (not a route) used by AI controllers to persist an interaction.
 */
export const saveHistory = async ({ userId, type, title, input, output }) => {
  try {
    await History.create({ user: userId, type, title, input, output });
  } catch (err) {
    console.error("[History] Failed to save history entry:", err.message);
  }
};
