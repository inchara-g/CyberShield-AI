
import mongoose from "mongoose";

const scanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    riskLevel: {
      type: String,
      enum: ["Low", "Medium", "High"],
      required: true,
    },

    explanation: {
      type: String,
      required: true,
    },

    indicators: {
      type: [String],
      default: [],
    },

    safeActions: {
      type: [String],
      default: [],
    },

    analysisSource: {
      type: String,
      enum: ["Gemini AI", "Rule-Based Fallback"],
      default: "Gemini AI",
    },
  },
  {
    timestamps: true,
  }
);

const Scan = mongoose.model("Scan", scanSchema);

export default Scan;
