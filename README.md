# Wingman AI

Wingman AI is a smart co-pilot application designed to enhance flight safety and reduce pilot cognitive load. Built on Next.js, Firebase, and Google's Genkit, it provides a suite of intelligent tools for pilots.

## Core Technologies

- **Frontend**: Next.js, React, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui
- **AI/ML**: Google's Genkit with Gemini models
- **Backend**: Firebase Authentication

## Key Features

- **AI Co-Pilot Suite**: A dashboard hub with several AI-powered tools:
  - **Go/No-Go Assistant**: Provides a personalized risk score, identifies top hazards, and offers a recommendation for your flight.
  - **ATC Cross-Reference**: Simulates transcribing ATC clearances and cross-references them with your flight plan to catch discrepancies.
  - **Maintenance Reporter**: Allows for hands-free, voice-powered logging of maintenance squawks, which are then formatted into a professional report.

- **Real-Time Flight Tracker**: Track any active commercial flight using its IATA number. Powered by the AviationStack API, it shows live flight status, progress, and positional data.

- **Fatigue & Focus Tracker**: Uses your webcam and a server-side vision AI model to analyze cognitive focus in real-time, providing a focus score and alerts to help mitigate fatigue.

- **"What If" Scenario Planner**: An emergency preparedness tool that uses your live location to suggest the best diversion airports and provides critical checklists for various in-flight emergencies (e.g., engine failure, electrical failure).

- **Interactive Checklists**: Digital, interactive checklists for a Cessna 172, covering all phases of flight. Your progress is saved automatically in your browser.

- **Training & Knowledge Hub**:
  - **Lessons**: Structured lessons on key aviation topics like Principles of Flight, Airspace, and Weather.
  - **AI Flashcards & Quizzes**: Generate dynamic practice questions and full quizzes on any aviation topic for FAA written exams.
  - **FAR/AIM Library**: A searchable library of key Federal Aviation Regulations, complete with an on-device AI summarizer feature (requires a compatible browser like Chrome).

## Getting Started

The application is designed to be run in a development environment like Firebase Studio.

### API Key Configuration

To enable all features, you must configure two third-party API keys in the **Settings** page of the application:

1.  **AviationStack API Key**: Required for the **Flight Tracker** feature. You can get a free key from [aviationstack.com](https://aviationstack.com/).
2.  **NewsAPI.org Key**: Required for the **Aviation News** feed on the dashboard. You can get a free key from [newsapi.org](https://newsapi.org/).

These keys are stored securely in your browser's local storage and are not committed to the repository.
