# AI Product Advisor

AI Product Advisor is a mobile application built with **Expo (React Native)** that helps users discover and compare products through natural language conversations.  
The app leverages **Google Gemini** LLM to analyze user queries and recommend relevant products from a predefined catalog in a conversational UI.

---

## 🚀 Features

- 🤖 **AI-powered product recommendations** using Gemini LLM  
- 💬 **Chat-style interface** for natural user interaction  
- 🛍️ **Product cards** with structured recommendation details  

---

## 🛠️ Tech Stack

- **Frontend:** Expo, React Native  
- **AI / LLM:** Google Gemini API  
- **State & UI:** Functional components, custom chat bubbles  
- **Config & Secrets:** dotenv + Expo runtime config  

---

## 📁 Project Structure

```
.
├── App.js
├── index.js
├── package.json
├── app.json
├── app.config.js
├── data/
│   └── productCatalog.js
│   └── skus.json
├── utils/
│   └── api.js
│   └── aiPrompt.js
│   └── log.js
├── components/
│   ├── ChatInput.js
│   ├── MessageBubble.js
│   └── ProductCard.js
├── assets/
├── .env
└── README.md
```

---

## ⚙️ Local Setup

### 1️⃣ Clone the repository
```bash
git clone <your-repo-url>
cd <project-folder>
```

### 2️⃣ Install dependencies
```bash
npm install
# or
yarn install
```

### 3️⃣ Create a `.env` file
Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Make sure `.env` is added to `.gitignore`.

---

### 4️⃣ Configure Expo to read env variables

Create `app.config.js` in the project root:

```js
import 'dotenv/config';

export default ({ config }) => ({
  ...config,
  extra: {
    ...(config.extra || {}),
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  },
});
```

This injects the API key at **build time** into Expo runtime config.

---

### 5️⃣ Start the app
```bash
expo start
```

Run on:
- Expo Go
- Android emulator
- iOS simulator

---

## 🔐 Security Note

- Environment variables are injected **at build time**
- API keys in client apps can be extracted via reverse engineering
- For production or high-risk usage, move Gemini calls to a **backend proxy**

---

