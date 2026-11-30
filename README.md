# Farmer Advisor (రైతు సలహాదారు / किसान सलाहकार)
### A Voice-First AI Agricultural Assistant for Small and Marginal Farmers in India

Farmer Advisor is a mobile-first, voice-centric agricultural web application designed for small and marginal farmers in India. It enables farmers to speak naturally in **Telugu (te-IN)**, **Hindi (hi-IN)**, or **English (en-IN)** to diagnose crop conditions, verify district weather conditions before spraying or irrigating, look up real-time/simulated mandi market prices, and connect directly with government agricultural experts at the Kisan Call Centre (1800-180-1551).

---

## 1. Key Architectural Features

- **Voice-First User Experience**: Driven by the browser Web Speech API (`SpeechRecognition` & `SpeechSynthesis`). Speaks in short, calm turns (under 25 words each) with pauses so farmers can listen without strain.
- **Multilingual Support**: Complete translations for interface labels, voice speech, weather forecasts, and advice in Telugu, Hindi, and English with keyword transliteration dictionaries.
- **Strict Safety Engine (`safetyService.js`)**:
  - Zero pesticide dosage recommendations.
  - Zero chemical brand names.
  - No definitive diagnoses from voice alone.
  - Maximum of three safe, preventive cultural recommendations (sanitation, drainage, monitoring).
  - Explicit referral to local Krishi Vigyan Kendras (KVK) and the Kisan Call Centre.
- **Explicit Provenance Badging**: Distinguishes **LIVE**, **SIMULATED (DEMO)**, and **OFFLINE KNOWLEDGE** data. Never misrepresents simulated data as live.
- **Continuous Session Memory**: Preserves context across turns (crop, symptoms, district, weather) so farmers can ask follow-up questions ("Should I water tomorrow?", "Why did this happen?") without repeating details.
- **Full Offline Resilience**: Caches session progress and essential crop guidance in `localStorage` and `offlineKnowledge.json`. Provides clear offline alerts when network drops.
- **10-Step Judge Demo Scenario**: One-click reliable walkthrough in Telugu demonstrating end-to-end voice flow, confirmation, district lookup, weather context, and safe advice.

---

## 2. Mandatory Folder Map

```
farmer-advisor/
├── README.md                      # Project documentation and demo instructions
├── package.json                   # Root workspace scripts (runs backend & frontend)
├── backend/
│   ├── .env.example               # Backend environment template
│   ├── .env                       # Active backend configuration
│   ├── package.json               # Backend dependencies (Express, CORS, rate-limit)
│   ├── server.js                  # Express API server entry point
│   └── src/
│       ├── controllers/           # Route handler controllers (chat, weather, mandi, health, knowledge)
│       ├── data/                  # Seeded knowledge base, mock weather, mandi prices, AP/Telangana districts
│       ├── middleware/            # CORS whitelist, rate limiting, centralized error handling
│       ├── routes/                # Express REST API routes
│       ├── services/              # AI orchestrator, knowledge retrieval, weather service, mandi service, safety filter
│       └── utils/                 # Confidence evaluation and structured logging
└── frontend/
    ├── .env.example               # Frontend environment template
    ├── .env                       # Active frontend configuration
    ├── index.html                 # Mobile-first HTML entry with Telugu and Devanagari web fonts
    ├── package.json               # React, Vite, Tailwind CSS, Lucide icons
    ├── postcss.config.js          # PostCSS with explicit Tailwind configuration path
    ├── tailwind.config.js         # Agricultural theme colors, fonts, and accessible animation keyframes
    ├── vite.config.js             # Vite bundler configuration
    └── src/
        ├── App.jsx                # Root React component with SessionProvider
        ├── main.jsx               # React DOM entry point
        ├── components/
        │   ├── accessibility/     # VisualCropPicker, VisualSymptomPicker (zero-typing fallbacks)
        │   ├── conversation/      # AIResponseCard, ConfirmationCard, AdviceStepCard, RepeatButton
        │   ├── data/              # WeatherCard, MandiPriceCard, CropSymptomDisplay
        │   ├── layout/            # Header, Footer, ConnectionStatus, DemoBadge, SessionControls
        │   ├── support/           # ExpertSupportCard (KCC 1800-180-1551), CameraCapture
        │   └── voice/             # MicrophoneButton, ListeningIndicator, ProcessingIndicator, SpeakingWaveform, Transcript
        ├── context/               # SessionContext.jsx (session persistence and state management)
        ├── conversation/          # stateMachine.js, intentParser.js, entityExtractor.js
        ├── hooks/                 # useSpeechRecognition, useSpeechSynthesis, useConversation, useConnectionStatus
        ├── i18n/                  # en.json, hi.json, te.json, languageConfig.js
        ├── offline/               # offlineKnowledge.json, offlineCache.js
        ├── pages/                 # HomePage.jsx
        ├── services/              # apiClient.js, aiService.js, weatherService.js, mandiService.js, knowledgeService.js
        ├── styles/                # index.css (Tailwind base, touch-target classes, reduced-motion rules)
        └── utils/                 # constants.js, helpers.js
```

---

## 3. Quick Start & Setup Steps

### Prerequisites
- Node.js v18+ (tested on Node v20/v24)
- npm v9+

### 1. Install Dependencies
Run the install command from the root directory, or individually in `backend/` and `frontend/`:
```bash
# From farmer-advisor/ root:
npm install
npm --prefix backend install
npm --prefix frontend install
```

### 2. Configure Environment Files
Pre-configured `.env` files are already set up. If recreating:
```bash
# In backend/.env:
PORT=5000
NODE_ENV=development
DEMO_MODE=true
CONFIDENCE_THRESHOLD=0.6
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173

# In frontend/.env:
VITE_API_BASE_URL=http://localhost:5000/api
```

### 3. Start Both Services
You can run both concurrently from the root directory:
```bash
npm run dev
```
Or start each service in separate terminals:

**Terminal 1 (Backend API):**
```bash
cd backend
npm run dev
# Running on http://localhost:5000
```

**Terminal 2 (Frontend App):**
```bash
cd frontend
npm run dev
# Running on http://localhost:5173
```

---

## 4. How Each Feature Works

1. **Language Greeting & Unlock**: On first visit, a large "Tap to Start Voice Assistant" button unlocks browser speech autoplay. The assistant prompts: *"Say Telugu, Hindi or English"* or the farmer taps one of the three large language buttons.
2. **Speech Recognition**: The farmer speaks naturally. The transcript displays in high-contrast text. Crop, symptoms, district, and weather mentions are extracted client-side and server-side.
3. **Mandatory Problem Confirmation (Step 4)**: Before giving crop advice, the assistant explicitly repeats what it heard (e.g. *"Tomato, yellow spots. Is that correct?"*). The farmer confirms by saying Yes/No or tapping the large green/red buttons.
4. **District & Weather Check**: If district is missing, the assistant asks for it (with quick-select buttons for major Telangana & AP districts). It retrieves weather data and assesses rain likelihood before providing advice.
5. **Cautious Advice (Step 8 & 9)**: Asks permission (*"May I suggest some safe next steps?"*). If accepted, speaks up to three safe preventive practices with honest research citations (ICAR/KVK).
6. **Follow-Up Questions**: Farmers can ask *"Should I water tomorrow?"*, *"Why did this happen?"*, or check mandi prices without re-entering crop or district details.
7. **Noise & Silence Fallback**: If speech is not heard after 5 seconds or two retries, large picture-based crop and symptom cards appear so no typing is required.
8. **Low Confidence Escalation**: If speech is ambiguous or symptoms conflict, the assistant politely offers camera photo capture or direct connection to the Kisan Call Centre (`tel:18001801551`).

---

## 5. How to Run the Judge Demo

1. Open `http://localhost:5173` in Chrome or Edge.
2. Click the amber **"Run Demo Scenario"** button in the header.
3. The demo will automatically execute the 10-step flow in Telugu:
   - Sets language to Telugu.
   - Farmer describes tomato yellow spots after rain.
   - Assistant asks confirmation: *"టమాటా, పసుపు మచ్చలు. ఇది సరైనదేనా?"*.
   - Confirms YES and provides district *ఖమ్మం* (Khammam).
   - Fetches Khammam weather and retrieves ICAR tomato health knowledge.
   - Asks permission before giving advice.
   - Delivers 3 cautious spoken recommendations in Telugu.
   - Farmer asks follow-up: *"రేపు నీరు పెట్టవచ్చా?"* (Should I water tomorrow?).
   - Assistant advises checking soil moisture due to recent rainfall.
4. Sample phrase buttons are also provided directly on the page so judges can test individual questions without microphone access.
