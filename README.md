# Q-Explain: AI Code Explainer CLI 💻🤖

A command-line interface tool built in Node.js that enables developers to quickly review source code files or active uncommitted Git diff changes using Google's Gemini LLMs. It produces structured, markdown-compatible output detailing code architecture, potential bugs, complexity analyses, and clean code suggestions.

---

## 🌟 Features

*   **File Analysis:** Reads any local code file (JS, PY, GO, RS, etc.) and breaks down its architectural patterns.
*   **Git Diff Inspector:** Captures active uncommitted repository changes (`git diff HEAD`) and performs a code safety audit before committing or submitting a PR.
*   **Aesthetic Command Output:** Uses `picocolors` to print structured console reports.
*   **Custom Model Specification:** Allows switching between Gemini models (`gemini-1.5-flash`, `gemini-1.5-pro`) directly via CLI options.

---

## 🛠️ Tech Stack

*   **Runtime:** Node.js (v16+)
*   **Core SDK:** `@google/generative-ai`
*   **CLI Parser:** `commander`
*   **Styles:** `picocolors`
*   **Configuration:** `dotenv`

---

## 🚀 Getting Started

### 1. Clone the Project
```bash
git clone https://github.com/YOUR_USERNAME/ai-code-explainer-cli.git
cd ai-code-explainer-cli
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Set Up Global CLI Command (Optional)
Link the package globally so you can use the command `q-explain` anywhere on your machine:
```bash
npm link
```

### 4. Configure API Keys
Create a `.env` file in the directory where you are running the command:
```env
GEMINI_API_KEY=AIzaSy...
```

---

## 💡 Usage Examples

#### Analyze a Specific File:
```bash
q-explain -f src/utils/helper.js
```

#### Analyze Current Git Diff:
```bash
q-explain -d
```

#### Force a Specific Gemini Model:
```bash
q-explain -f main.py -m gemini-1.5-pro
```
