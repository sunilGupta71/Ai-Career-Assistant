import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// @route GET /api/profile
export const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user.toSafeObject() } });
});

// @route PUT /api/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, title, location, yearsExperience, skills, bio } = req.body;

  if (name) req.user.name = name;
  req.user.profile = {
    title: title ?? req.user.profile.title,
    location: location ?? req.user.profile.location,
    yearsExperience: yearsExperience ?? req.user.profile.yearsExperience,
    skills: skills ?? req.user.profile.skills,
    bio: bio ?? req.user.profile.bio,
  };

  await req.user.save();

  res.json({ success: true, message: "Profile updated.", data: { user: req.user.toSafeObject() } });
});
