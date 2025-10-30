
# Wingman AI

Wingman AI is a smart co-pilot application designed to enhance flight safety and reduce pilot cognitive load. Built on Next.js, Firebase, and Google's Genkit, it provides a suite of intelligent tools for pilots.

## Core Technologies

- **Frontend**: Next.js, React, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui
- **AI/ML**: Google's Genkit with Gemini models
- **Backend**: Firebase Authentication
- **APIs**: AviationStack (Flight Tracking), NewsAPI.org (News), CheckWX (Weather)

## Key Features

### Co-Pilot & Flight Planning Suite

- **AI Co-Pilot Dashboard**: A central hub on the dashboard featuring three powerful AI tools:
  - **Go/No-Go Assistant**: Fetches live METAR and TAF data for your departure and destination airports to provide a personalized risk score, identify top hazards, and offer a data-driven go/no-go recommendation for your flight.
  - **ATC Cross-Reference**: Simulates transcribing ATC clearances and cross-references them with your flight plan to catch discrepancies in altitude, routing, or squawk codes.
  - **Maintenance Reporter**: Allows for hands-free, voice-powered logging of maintenance squawks, which are then formatted by an AI into a professional report for ground crews.

- **Real-Time Flight Tracker**: Track any active commercial flight using its IATA number. Powered by the AviationStack API, it shows live flight status, progress, and positional data. It now integrates weather data from CheckWX, displaying the live METAR for both the departure and arrival airports.

- **Aviation Weather Center**: A dedicated page to retrieve and display detailed METAR and TAF reports for multiple airports. It visually decodes the TAF into a clear, chronological forecast, making it easy to understand changing conditions.

- **"What If" Scenario Planner**: An emergency preparedness tool that uses your live location to suggest the best diversion airports and provides critical checklists for various in-flight emergencies (e.g., engine failure, electrical failure).

- **AI-Powered Weight & Balance**: A dedicated calculator for a Cessna 172. Input passenger, baggage, and fuel loads, and the AI will calculate the total weight and center of gravity. It then provides a clear "in-limits" or "out-of-limits" status and offers specific, actionable recommendations to correct any loading issues.

- **Fatigue & Focus Tracker**: Uses your webcam and a server-side vision AI model to analyze cognitive focus in real-time, providing a focus score and alerts to help mitigate fatigue during long flights.

### Training & Knowledge Hub

- **Structured Lessons**: In-depth lessons on key aviation topics like Principles of Flight, Airspace, and Weather Theory, complete with illustrative images.
- **AI Flashcards**: Generate dynamic practice questions on any aviation topic for FAA written exams (Private, Instrument, Commercial).
- **Interactive AI Quiz**: Take a full, 5-question quiz on any topic. The AI tracks your score and provides a pass/fail grade, along with recommended lessons based on the topics of incorrectly answered questions.
- **FAR/AIM Library**: A searchable library of key Federal Aviation Regulations. Includes an on-device AI summarizer feature (requires a compatible browser like Chrome) to distill complex regulations into simple explanations.
- **Interactive Checklists**: Digital, interactive checklists for a Cessna 172, covering all phases of flight. Your progress is saved automatically in your browser.

### News & Alerts

- **Aviation News Feed**: A dedicated page displays the latest headlines from around the industry, powered by the NewsAPI. You can search for articles by keyword to find news relevant to you.
- **AI News Analysis**: The system automatically scans news headlines for critical, urgent alerts (e.g., fleet groundings, major system outages) and displays a prominent warning on the news page if such an event is detected.
- **AI Audio Summaries**: With one click, generate a spoken-word audio summary of the top news articles, allowing for a hands-free briefing.

## Getting Started

The application is designed to be run in a development environment like Firebase Studio.

### API Key Configuration

To enable all features, you must configure three third-party API keys in the **Settings** page of the application:

1.  **AviationStack API Key**: Required for the **Flight Tracker** feature. Get a free key from [aviationstack.com](https://aviationstack.com/).
2.  **NewsAPI.org Key**: Required for the **Aviation News** feed. Get a free key from [newsapi.org](https://newsapi.org/).
3.  **CheckWX API Key**: Required for all **Weather** features (Weather Center, Go/No-Go Assistant, and Flight Tracker integration). Get a free key from [checkwx.com](https://www.checkwx.com/).

These keys are stored securely in your browser's local storage and are not committed to the repository.
