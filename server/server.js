
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { GoogleGenAI } from "@google/genai";
import Scan from "./models/Scan.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "./models/User.js";


dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: '7mb' }));

// Gemini AI setup
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Wait helper
const wait = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "CyberShield AI backend is running!",
  });
});

// Authentication middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      error: "Please log in to continue.",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({
      error: "Invalid or expired login session.",
    });
  }
}

// Register a new user
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        error: "Please fill in all fields.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        error: "Password must contain at least 8 characters.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        error: "An account with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    const token = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "Account created successfully!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Registration error:", error.message);

    res.status(500).json({
      error: "Unable to create account. Please try again.",
    });
  }
});

// Login an existing user
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        error: "Please enter your email and password.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(401).json({
        error: "Invalid email or password.",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        error: "Invalid email or password.",
      });
    }

    const token = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);

    res.status(500).json({
      error: "Unable to log in. Please try again.",
    });
  }
});

// Get logged-in user's details
app.get("/api/auth/me", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        error: "User not found.",
      });
    }

    res.json({ user });
  } catch (error) {
    res.status(500).json({
      error: "Unable to retrieve user details.",
    });
  }
});

// Rule-Based Fallback Analyzer

function analyzeWithRules(message) {
  const text = message.toLowerCase();
  const indicators = [];
  let critical = false;

  const safeActions = [
    "Never share OTPs, passwords, or banking PINs.",
    "Avoid clicking suspicious or shortened links.",
    "Verify offers and requests through official websites or apps.",
  ];

  // Check whether the message is giving safety advice
  const isSafetyWarning =
    /(?:never|don't|dont|do not|avoid)\s+(?:ever\s+)?(?:share|send|provide|enter|tell|submit)/i.test(text);

  const rules = [
    {
      pattern: /(?:send|share|provide|tell|enter|submit)\s+(?:me\s+)?(?:your\s+)?(?:otp|password|upi pin|banking pin)/i,
      reason: "The message requests sensitive login or banking information.",
      critical: true,
      skipIfWarning: true,
    },
    {
      pattern: /(?:account|bank|upi).{0,30}(?:blocked|suspended|frozen|closed)/i,
      reason: "The message threatens account restrictions.",
    },
    {
      pattern: /(?:won|winner|prize|lottery|reward|free gift|lucky draw)/i,
      reason: "The message makes a prize or reward claim.",
    },
    {
      pattern: /(?:urgent|immediately|act now|within \d+ hours|limited time)/i,
      reason: "The message creates urgency or pressure.",
    },
    {
      pattern: /(?:registration fee|processing fee|joining fee|pay to get a job)/i,
      reason: "The message asks for money in connection with a job offer.",
      critical: true,
    },
    {
      pattern: /(?:work from home|job offer|earn money|easy income).{0,60}(?:fee|payment|deposit|registration)/i,
      reason: "The job offer may involve an advance payment scam.",
      critical: true,
    },
    {
      pattern: /(?:click here|claim now|verify your account|update your kyc)/i,
      reason: "The message asks you to click a link or verify account details.",
    },
    {
      pattern: /(?:bit\.ly|tinyurl\.com|t\.co|cutt\.ly|shorturl\.at)/i,
      reason: "The message contains a shortened link that hides its destination.",
    },
    {
      pattern: /(?:send money|transfer money|pay now|upi payment)/i,
      reason: "The message requests a money transfer or payment.",
    },
  ];

  for (const rule of rules) {
    if (rule.pattern.test(text)) {
      if (rule.skipIfWarning && isSafetyWarning) {
        continue;
      }

      indicators.push(rule.reason);

      if (rule.critical) {
        critical = true;
      }
    }
  }

  const riskLevel =
    critical || indicators.length >= 3
      ? "High"
      : indicators.length > 0
        ? "Medium"
        : "Low";

  const explanation =
    indicators.length > 0
      ? "The rule-based analyzer detected " +
        indicators.length +
        " potentially suspicious sign(s). Review them carefully and verify the message before taking action."
      : "The basic rule-based analyzer did not detect known suspicious patterns. This does not mean the message is safe.";

  return {
    riskLevel,
    explanation,
    indicators,
    safeActions,
    analysisSource: "Rule-Based Fallback",
  };
}


// Analyze message

app.post("/api/analyze", authenticateToken, async (req, res) => {
  try {
    const { message = "", screenshot } = req.body;

    if (
      (!message || !message.trim()) &&
      !screenshot
    ) {
      return res.status(400).json({
        error: "Please enter a message or upload a screenshot.",
      });
    }

    let imagePart = null;

    // Validate and prepare screenshot
    if (screenshot) {
      const match = screenshot.match(
        /^data:image\/(jpeg|png|webp);base64,(.+)$/
      );

      if (!match) {
        return res.status(400).json({
          error: "Invalid screenshot format.",
        });
      }

      imagePart = {
        inlineData: {
          mimeType: `image/${match[1]}`,
          data: match[2],
        },
      };
    }

    let result = null;
    let analysisSource = "Gemini AI";

    // Try Gemini up to 3 times
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const prompt = `
You are CyberShield AI, a cyber safety assistant.

Analyze the provided message and/or screenshot for:
- Online fraud
- Phishing
- Fake job offers
- OTP scams
- UPI scams
- Suspicious links
- Fake offers

${message ? `Text message:\n${message}` : ""}

If a screenshot is provided, carefully read its visible text.
Do not guess text that cannot be read.

Return JSON containing:
- riskLevel: "Low", "Medium", or "High"
- explanation: simple explanation
- indicators: array of suspicious signs
- safeActions: array of safety actions

Do not claim something is definitely fraud without enough evidence.
Never ask for OTPs, passwords, or PINs.
A Low Risk result does not guarantee safety.
`;

        const parts = [{ text: prompt }];

        if (imagePart) {
          parts.push(imagePart);
        }

        const response = await ai.models.generateContent({
          model: "gemini-3.8-flash",
          contents: [
            {
              role: "user",
              parts,
            },
          ],
          config: {
            responseMimeType: "application/json",
          },
        });

        const aiResult = JSON.parse(response.text);

        if (
          !["Low", "Medium", "High"].includes(aiResult.riskLevel) ||
          typeof aiResult.explanation !== "string" ||
          !Array.isArray(aiResult.indicators) ||
          !Array.isArray(aiResult.safeActions)
        ) {
          throw new Error("Invalid Gemini response format.");
        }

        result = aiResult;
        break;
      } catch (error) {
        console.error(
          `Gemini attempt ${attempt} failed:`,
          error.message
        );

        if (attempt < 3) {
          await wait(attempt * 2000);
        }
      }
    }

    // Fallback if Gemini is unavailable
    if (!result) {
      console.log("Using Rule-Based Fallback Analyzer.");

      if (message && message.trim()) {
        result = analyzeWithRules(message);

        if (imagePart) {
          result.explanation +=
            " The uploaded screenshot could not be analyzed, so only the typed text was checked.";
        }
      } else {
        result = {
          riskLevel: "Medium",
          explanation:
            "The screenshot could not be analyzed because Gemini is unavailable. Treat the message cautiously until it can be checked.",
          indicators: [
            "Screenshot analysis is temporarily unavailable.",
          ],
          safeActions: [
            "Do not click links in the screenshot.",
            "Do not share OTPs, passwords, or banking PINs.",
            "Verify the message using the official app or website.",
          ],
          analysisSource: "Rule-Based Fallback",
        };
      }

      analysisSource = "Rule-Based Fallback";
    }

    // Save result in MongoDB
  const savedScan = await Scan.create({
  userId: req.userId,
  riskLevel: result.riskLevel,
  explanation: result.explanation,
  indicators: result.indicators,
  safeActions: result.safeActions,
  analysisSource,
});
    
    res.json({
      ...result,
      analysisSource,
      scanId: savedScan._id,
    });
  } catch (error) {
    console.error("Analysis error:", error.message);

    res.status(500).json({
      error: "Unable to analyze the message. Please try again.",
    });
  }
});


// Get scan history
app.get("/api/scans", authenticateToken, async (req, res) => {
  try {
    const scans = await Scan.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({
      count: scans.length,
      scans,
    });
  } catch (error) {
    console.error("Scan history error:", error.message);

    res.status(500).json({
      error: "Unable to retrieve scan history.",
    });
  }
});

// Get individual scan
app.get("/api/scans/:id", authenticateToken, async (req, res) => {
  try {
    const id = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: "Invalid scan ID.",
      });
    }

    const scan = await Scan.findOne({
  _id: id,
  userId: req.userId,
});

    if (!scan) {
      return res.status(404).json({
        error: "Scan not found.",
      });
    }

    res.json(scan);

  } catch (error) {
    console.error("Scan details error:", error.message);

    res.status(500).json({
      error: "Unable to retrieve scan details.",
    });
  }
});

// Delete scan
app.delete("/api/scans/:id", authenticateToken, async (req, res) => {
  try {
    const id = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: "Invalid scan ID.",
      });
    }

    const deletedScan = await Scan.findOneAndDelete({
  _id: id,
  userId: req.userId,
});

    if (!deletedScan) {
      return res.status(404).json({
        error: "Scan not found.",
      });
    }

    res.json({
      message: "Scan deleted successfully.",
    });

  } catch (error) {
    console.error("Delete scan error:", error.message);

    res.status(500).json({
      error: "Unable to delete scan.",
    });
  }
});

// Connect MongoDB
mongoose
  .connect(
    process.env.MONGODB_URI ||
      "mongodb://127.0.0.1:27017/cybershield_ai"
  )
  .then(() => {
    console.log("MongoDB connected successfully!");
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error.message);
  });

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `CyberShield AI backend running on http://localhost:${PORT}`
  );
});
