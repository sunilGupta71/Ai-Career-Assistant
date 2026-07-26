import mongoose from "mongoose";

const historySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: [
        "resume_generate",
        "resume_improve",
        "resume_analyze",
        "cover_letter",
        "job_match",
        "interview_questions",
        "chat",
      ],
      required: true,
    },
    title: { type: String, default: "" },
    input: { type: mongoose.Schema.Types.Mixed },
    output: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

historySchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("History", historySchema);
