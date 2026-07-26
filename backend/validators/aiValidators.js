import { body, validationResult } from "express-validator";

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
  }
  next();
};

export const resumeGenerateValidator = [
  body("fullName").trim().notEmpty().withMessage("Full name is required"),
  body("targetRole").trim().notEmpty().withMessage("Target role is required"),
  body("experience").notEmpty().withMessage("Experience details are required"),
  body("skills").notEmpty().withMessage("Skills are required"),
];

export const coverLetterValidator = [
  body("resumeText").trim().notEmpty().withMessage("Resume text is required"),
  body("jobDescription").trim().notEmpty().withMessage("Job description is required"),
  body("companyName").trim().notEmpty().withMessage("Company name is required"),
];

export const jobMatchValidator = [
  body("resumeText").trim().notEmpty().withMessage("Resume text is required"),
  body("jobDescription").trim().notEmpty().withMessage("Job description is required"),
];

export const interviewValidator = [
  body("role").trim().notEmpty().withMessage("Role is required"),
  body("experienceLevel").trim().notEmpty().withMessage("Experience level is required"),
];

export const chatValidator = [
  body("message").trim().notEmpty().withMessage("Message is required"),
];
