# CyberShield AI – Project Specification

## 1. Project Overview

**Project Name:** CyberShield AI

**Project Title:** An Intelligent Scam Detection, Prevention and Personalized Cybersecurity Learning Platform.

CyberShield AI is an AI-powered cybersecurity platform designed to help college students and senior citizens identify online scams, understand potential threats and improve their digital safety awareness.

The system analyses suspicious messages and screenshots, provides evidence-based explanations, demonstrates possible scam consequences through safe interactive simulations and recommends personalized cybersecurity lessons.

## 2. Problem Statement

Online scams, phishing messages, fake payment requests and impersonation attacks are increasing. Many users struggle to identify suspicious messages and understand the risks associated with clicking unknown links or sharing confidential information.

Existing detection tools may provide warnings without giving users enough practical guidance to understand the threat or avoid similar scams in the future.

There is a need for an accessible platform that combines AI-based scam analysis, practical prevention guidance and cybersecurity education.

## 3. Project Objectives

1. Detect suspicious messages using AI.
2. Analyse screenshots containing suspicious messages.
3. Explain suspicious indicators in simple language.
4. Classify threats according to risk levels.
5. Recommend safe actions to users.
6. Provide interactive scam simulations.
7. Offer personalized cybersecurity lessons and quizzes.
8. Support English, Hindi and Kannada.
9. Track learning progress and cybersecurity awareness.

## 4. Target Users

### College Students
- Online payment scams
- Fake internship and job offers
- Scholarship scams
- Social media phishing
- Fake links and impersonation

### Senior Citizens
- Banking and OTP scams
- Fake customer-care calls or messages
- Lottery and prize scams
- Fake KYC updates
- Impersonation and urgent payment requests

## 5. Research Foundation

### Primary Research Paper

**Title:** Can You Walk Me Through It? Explainable SMS Phishing Detection using LLM-based Agents.

**Authors:** Yizhu Wang, Haoyu Zhai, Chenkai Wang, Qingying Hao, Nick A. Cohen, Roopa Foulger, Jonathan A. Handler and Gang Wang.

**Publication:** USENIX Symposium on Usable Privacy and Security (SOUPS), 2025.

**Existing Approach:**
- LLM-based phishing detection.
- Extracts URLs and brand information.
- Collects external website and domain context.
- Generates evidence-based explanations.
- Provides understandable safety advice.

**Research Gap:**

The research demonstrates explainable phishing detection. CyberShield AI proposes to extend this direction by integrating safe scam simulations and personalized cybersecurity learning with AI-based threat analysis.

The project will investigate whether connecting threat detection with interactive prevention exercises and personalized education can improve users' understanding of online scams.

Research reference:
https://www.usenix.org/system/files/soups2025-wang.pdf

## 6. Proposed System

CyberShield AI consists of four main modules.

### Module 1: AI Scam Detection

Input:
- Text messages
- Suspicious emails
- WhatsApp messages
- Uploaded screenshots

Processing:
- Extract text from screenshots using Gemini vision capabilities.
- Identify suspicious language.
- Identify urgency and impersonation attempts.
- Detect requests for OTPs, passwords or payments.
- Extract URLs and brand names when present.
- Evaluate available evidence.

Output:
- Risk level
- Suspicious indicators
- Explanation
- Recommended safe actions

Risk categories:
- High Risk
- Medium Risk
- Low Risk
- Uncertain

### Module 2: Evidence-Based Explanation

The system explains:
- What appears suspicious?
- Why could the message be dangerous?
- Which indicators support the warning?
- What should the user avoid?
- What is the safest next action?

Explanations should use simple language and avoid unsupported claims.

### Module 3: Interactive Scam Simulation

Users explore fictional scam situations.

Example scenarios:
- Fake bank KYC update.
- Fake internship offer.
- Suspicious payment request.
- Fake prize notification.
- OTP-sharing scam.

Users select actions and receive feedback explaining the possible consequences.

All simulations must be educational and must never perform real financial transactions or collect real credentials.

### Module 4: Personalized Cybersecurity Learning

Features:
- Short cybersecurity lessons.
- Interactive quizzes.
- Scenario-based questions.
- Personalized topic recommendations.
- Learning progress tracking.
- Safety awareness score based on quiz and simulation performance.

## 7. Technical Architecture

### Frontend
- React
- Vite
- Tailwind CSS
- Existing dashboard and components

### Backend
- Node.js
- Express.js
- Existing server.js
- Existing Gemini API integration
- Mongoose

### AI
- Google Gemini API
- Text analysis
- Screenshot understanding
- Explanation generation
- Quiz and lesson assistance

### Database
- MongoDB Community Server
- Local development connection

Database name: `cybershield_ai`

### Architecture Flow

Users
  |
  v
React Frontend
  |
  v
Express Backend
  |
  +---- Scam Analysis Service
  |
  +---- Simulation Service
  |
  +---- Learning Service
  |
  +---- Gemini AI Service
  |
  +---- MongoDB Database

## 8. Repository Structure

Preserve the current repository structure and existing file names.

CyberShield-AI/
|
|-- SPEC.md
|
|-- client/
|   |-- src/
|   |-- package.json
|   |-- vite.config.js
|
|-- server/
|   |-- server.js
|   |-- package.json
|   |-- package-lock.json
|   |-- .env
|   |-- models/
|   |-- routes/
|   |-- controllers/
|   |-- services/
|   |-- middleware/
|
|-- .gitignore

Additional folders and files can be introduced gradually without moving existing working files.

## 9. Database Design

Database: `cybershield_ai`

### users
Reserved for future authentication.

### scans
Stores:
- Risk level
- Threat category
- Suspicious indicators
- Explanation
- Safe actions
- Scan timestamp

### simulations
Stores:
- Scenario identifier
- User's selected choices
- Simulation result
- Completion status

### quiz_results
Stores:
- Quiz identifier
- Answers
- Score
- Completion date

### learning_progress
Stores:
- Completed lessons
- Quiz performance
- Simulation performance
- Learning progress

Avoid storing original private messages and screenshots by default.

Authentication and user-linked history will be added in a later phase.

## 10. Backend API Design

Preserve the existing routes.

### Existing routes

GET `/`

POST `/api/analyze`

### Additional routes

GET `/api/health`

GET `/api/scans`

GET `/api/scans/:id`

GET `/api/simulations`

POST `/api/simulations/:id/answer`

GET `/api/learning/lessons`

POST `/api/learning/quiz`

GET `/api/learning/progress`

Use appropriate request validation and error handling.

## 11. Scam Analysis Response Structure

The existing `/api/analyze` response fields must remain compatible.

Proposed response:

{
  "success": true,
  "riskLevel": "High Risk",
  "explanation": "The message requests sensitive information using urgent language.",
  "indicators": [
    "Urgent account warning",
    "Suspicious link",
    "OTP request"
  ],
  "safeActions": [
    "Do not click the link",
    "Never share your OTP",
    "Contact your bank through official channels"
  ]
}

Additional fields may be added without removing existing fields.

The backend must validate AI-generated output before returning it.

## 12. Security and Privacy

- Keep Gemini API keys inside server/.env.
- Never expose API keys in frontend code.
- Validate all incoming requests.
- Limit screenshot file size and accepted image types.
- Do not automatically open suspicious URLs.
- Do not store passwords, OTPs or bank credentials.
- Do not retain uploaded screenshots by default.
- Treat uploaded content as untrusted data.
- Apply request rate limiting.
- Restrict CORS to the frontend origin.
- Use safe error responses.
- Never claim that an uncertain message is definitely safe.

## 13. Development Phases

### Phase 1: Backend Foundation
- Connect MongoDB using Mongoose.
- Preserve the existing Express server.
- Create database models.
- Verify database connectivity.
- Maintain the existing Gemini integration.

### Phase 2: Scam Detection
- Improve text analysis.
- Add screenshot analysis.
- Add risk classification.
- Generate evidence-based explanations.
- Maintain compatibility with the frontend.

### Phase 3: Simulation
- Create fictional scam scenarios.
- Implement scenario choices.
- Generate feedback for user actions.
- Track simulation completion.

### Phase 4: Learning
- Create cybersecurity lessons.
- Implement quizzes.
- Calculate learning progress.
- Recommend lessons based on performance.

### Phase 5: Integration and Testing
- Connect all frontend modules.
- Test API endpoints.
- Test database operations.
- Test different scam examples.
- Verify safe handling of screenshots.
- Evaluate learning improvements.

### Phase 6: Deployment
- Deploy backend.
- Configure production database.
- Configure environment variables.
- Deploy frontend.
- Test the public application.

## 14. Evaluation Metrics

### Detection
- Precision
- Recall
- F1-score
- Confusion matrix

### Explanation
- Clarity
- Correctness
- Evidence relevance

### Learning
- Pre-test and post-test scores
- Quiz performance
- Simulation completion

### Usability
- Ease of use
- User understanding
- Feedback from students and senior citizens

Do not claim research-level accuracy without independent testing.

## 15. Definition of Done

- [ ] Existing frontend works.
- [ ] Existing Gemini integration works.
- [ ] MongoDB connection works.
- [ ] Text-based scam analysis works.
- [ ] Screenshot-based analysis works.
- [ ] Risk classification works.
- [ ] Explanations and safe actions are displayed.
- [ ] Simulation module works.
- [ ] Learning module works.
- [ ] Database operations work.
- [ ] English, Hindi and Kannada support is tested.
- [ ] Security and privacy checks are completed.
- [ ] Main workflows are tested.
- [ ] Project is deployed successfully.

## 16. Important Development Rules

1. Do not recreate the existing project.
2. Do not delete working frontend components.
3. Do not replace the existing Gemini integration unnecessarily.
4. Do not expose API keys.
5. Implement one module at a time.
6. Test each module before proceeding.
7. Keep the backend modular and beginner-friendly.
8. Avoid unnecessary dependencies.
9. Maintain compatibility with existing API responses.
10. Update this specification whenever major architecture decisions change.

**Final Goal:**

CyberShield AI should not only identify suspicious online messages but also help users understand, prevent and learn from digital scams.
