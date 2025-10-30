
# Wingman AI

Wingman AI is a smart co-pilot application designed to enhance flight safety and reduce pilot cognitive load. Built on Next.js, Firebase, and Google's Genkit, it provides a suite of intelligent tools for pilots, from pre-flight planning to in-flight assistance and post-flight logging.

## Core Technologies

- **Frontend**: Next.js (App Router), React, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui
- **AI/ML**: Google's Genkit with Gemini models
- **Backend**: Firebase Authentication
- **Third-Party APIs**: AviationStack (Flight Tracking), NewsAPI.org (News), CheckWX (Weather)

---

## Architectural Overview

This application is built using the **Next.js App Router**, which enables a modern, hybrid rendering approach.

- **Server Components**: By default, most components are React Server Components (RSCs). They run on the server, fetching data and rendering static content efficiently, which reduces the amount of JavaScript sent to the client and improves initial load times. Pages like the static lesson content are good examples of this.

- **Client Components**: Components requiring interactivity, state, or browser-only APIs (like `useState`, `useEffect`, or `localStorage`) are marked with the `'use client'` directive. This includes features like the interactive checklists, API settings page, and the flight tracker search form.

- **AI with Genkit Flows**: All generative AI and server-side logic is encapsulated in **Genkit Flows**. These are server-side TypeScript functions defined in the `src/ai/flows` directory. They are called from both Server and Client Components to perform tasks like analyzing news, generating quiz questions, or calculating weight and balance. This separation keeps the core application logic clean and organized.

---

## Project Structure

Here is a high-level overview of the most important files and directories in the project.

```
/
├── src/
│   ├── app/                  # Next.js App Router pages and layouts
│   │   ├── (page-name)/page.tsx  # Individual page routes
│   │   └── layout.tsx          # Root application layout
│   │
│   ├── ai/
│   │   ├── flows/            # All Genkit AI flows are defined here
│   │   └── genkit.ts         # Genkit initialization and configuration
│   │
│   ├── components/
│   │   ├── ui/               # Reusable UI components from shadcn/ui
│   │   ├── dashboard/        # Components specific to the main dashboard
│   │   └── training/         # Components for the training and quiz features
│   │
│   ├── firebase/             # Firebase configuration and custom hooks
│   │   ├── config.ts         # Firebase project configuration keys
│   │   └── provider.tsx      # Core Firebase context provider for the app
│   │
│   ├── hooks/                # Custom React hooks (e.g., for managing API keys)
│   │
│   └── lib/                  # Core application libraries and static data
│       ├── services/         # Functions for interacting with third-party APIs
│       ├── checklists.ts     # Static data for aircraft checklists
│       ├── lessons.ts        # Content for all training lessons
│       └── scenarios.ts      # Data for the "What If" scenarios
│
├── public/                   # Static assets (images, icons, manifest.json)
│
└── README.md                 # You are here!
```

---

## Key Features

### Co-Pilot & Flight Planning Suite

- **AI Co-Pilot Dashboard**: A central hub on the dashboard featuring three powerful AI tools:
  - **Go/No-Go Assistant**: Fetches live METAR and TAF data to provide a personalized risk score, identify top hazards, and offer a data-driven go/no-go recommendation.
  - **ATC Cross-Reference**: Simulates transcribing ATC clearances and cross-references them with your flight plan to catch discrepancies in altitude, routing, or squawk codes.
  - **Maintenance Reporter**: Allows for hands-free, voice-powered logging of maintenance squawks, which are then formatted by an AI into a professional report for ground crews.

- **Real-Time Flight Tracker**: Track any active commercial flight using its IATA number. Powered by the AviationStack API, it shows live flight status, progress, and positional data, with integrated weather from CheckWX.

- **Aviation Weather Center**: A dedicated page to retrieve and display detailed METAR and TAF reports for multiple airports. It visually decodes the TAF into a clear, chronological forecast.

- **AI-Powered Weight & Balance**: A dedicated calculator for a Cessna 172. Input passenger, baggage, and fuel loads, and the AI will calculate the total weight and center of gravity, providing a clear "in-limits" or "out-of-limits" status and actionable recommendations to correct loading issues.

- **"What If" Scenario Planner**: An emergency preparedness tool that uses your live location to suggest the best diversion airports and provides critical checklists for various in-flight emergencies.

- **Fatigue & Focus Tracker**: Uses your webcam and a server-side vision AI model to analyze cognitive focus in real-time, providing a focus score and alerts to help mitigate fatigue.

### Training & Knowledge Hub

- **Structured Lessons**: In-depth lessons on key aviation topics like Principles of Flight, Airspace, and Weather Theory, complete with illustrative images.
- **AI Flashcards**: Generate dynamic practice questions on any aviation topic for FAA written exams (Private, Instrument, Commercial).
- **Interactive AI Quiz**: Take a full, 5-question quiz on any topic. The AI tracks your score and provides a pass/fail grade, along with recommended lessons based on incorrectly answered questions.
- **FAR/AIM Library**: A searchable library of key Federal Aviation Regulations. Includes an on-device AI summarizer feature (requires a compatible browser) to distill complex regulations into simple explanations.
- **Interactive Checklists**: Digital, interactive checklists for a Cessna 172, covering all phases of flight. Your progress is saved automatically in your browser.

### News & Alerts

- **Aviation News Feed**: Displays the latest headlines from around the industry, powered by the NewsAPI. You can search for articles by keyword to find news relevant to you.
- **AI News Analysis**: The system automatically scans news headlines for critical, urgent alerts (e.g., fleet groundings, major system outages) and displays a prominent warning on the news page.
- **AI Audio Summaries**: With one click, generate a spoken-word audio summary of the top news articles for a hands-free briefing.

---

## Getting Started

The application is designed to be run in a development environment like Firebase Studio.

### API Key Configuration

To enable all features, you must configure three third-party API keys in the **Settings** page of the application. These keys are stored securely in your browser's local storage and are not committed to the repository.

1.  **AviationStack API Key**: Required for the **Flight Tracker** feature. Get a free key from [aviationstack.com](https://aviationstack.com/).
2.  **NewsAPI.org Key**: Required for the **Aviation News** feed. Get a free key from [newsapi.org](https://newsapi.org/).
3.  **CheckWX API Key**: Required for all **Weather** features (Weather Center, Go/No-Go Assistant, and Flight Tracker integration). Get a free key from [checkwx.com](https://www.checkwx.com/).
