
import { BrainCircuit, Eye, Globe, AlertTriangle, ListChecks, type LucideIcon } from 'lucide-react';

export interface KnowledgeBaseArticle {
  id: string;
  title: string;
  icon: LucideIcon;
  tags: string[];
  content: string;
}

export const knowledgeBaseArticles: KnowledgeBaseArticle[] = [
  {
    id: 'co-pilot-tools',
    title: 'AI Co-Pilot Tools',
    icon: BrainCircuit,
    tags: ['ai', 'go/no-go', 'atc', 'maintenance'],
    content: `The Wingman Co-Pilot, accessible from the dashboard, is a suite of AI-powered tools designed to reduce cognitive load and enhance decision-making during all phases of flight. It consists of three main modules: Go/No-Go Assistant, ATC Cross-Reference, and Maintenance Reporter.
    
**Go/No-Go Assistant:** Before you even start the engine, this tool provides a personalized risk assessment. By inputting factors like pilot currency, weather conditions, NOTAMs, and destination complexity, the AI generates a risk score (0-100), highlights the top three critical hazards, and provides a clear "Go" or "No-Go" recommendation. This helps you make a more informed decision about whether to proceed with the flight.
    
**ATC Cross-Reference:** This tool helps prevent pilot deviations by actively listening to (simulated) ATC clearances. It transcribes the audio, compares it to your filed flight plan, and immediately flags any discrepancies (e.g., a different altitude, heading, or squawk code). It also provides a ready-to-read confirmation for you to say back to ATC, ensuring accuracy.
    
**Maintenance Reporter:** This allows for hands-free logging of in-flight maintenance squawks. Simply describe the issue via voice, and the AI will categorize the severity and generate a professional, electronic maintenance write-up. This report is then ready to be sent to the ground crew, ensuring they have detailed information before you even land.`
  },
  {
    id: 'flight-tracker',
    title: 'Real-Time Flight Tracker',
    icon: Globe,
    tags: ['flight following', 'live data', 'aviationstack'],
    content: `The Real-Time Flight Tracker allows you to monitor any active commercial flight worldwide. To use this feature, you must first obtain a free API key from [AviationStack](https://aviationstack.com/) and save it in the app's Settings page.
    
Once the API key is configured, simply enter a flight's IATA number (e.g., "UA123") into the search box. The system will fetch live data for that flight and display it in a detailed information card.
    
The information provided includes:
- **Flight Status:** Active, Landed, Scheduled, etc.
- **Departure & Arrival:** Airports, IATA codes, scheduled vs. actual times, and gate information.
- **Flight Progress:** A visual progress bar showing the flight's journey, along with elapsed and total flight time.
- **Aircraft Details:** Aircraft type and registration number.
- **Live Positional Data:** Latitude, longitude, altitude, ground speed, and heading.`
  },
  {
    id: 'fatigue-tracker',
    title: 'Fatigue & Focus Tracker',
    icon: Eye,
    tags: ['safety', 'human factors', 'ai', 'on-device'],
    content: `The Fatigue & Focus Tracker is a cutting-edge safety feature that uses on-device AI to non-intrusively monitor your cognitive state. By using your device's camera, it analyzes facial cues to generate a "focus score." 
    
**Important: This feature is currently disabled due to issues with the underlying on-device AI package.**
    
When enabled, the process is completely private; the video feed is analyzed locally on your machine and never leaves your computer. The system tracks your focus level over time, plots it on a chart, and can provide alerts if a significant drop in focus is detected, which could be an early indicator of fatigue. This allows you to take proactive measures, such as performing a cognitive reset task or ensuring you are properly hydrated, to maintain peak performance in the cockpit.`
  },
  {
    id: 'scenario-planner',
    title: '"What If" Scenario Planner',
    icon: AlertTriangle,
    tags: ['emergency', 'planning', 'diversion', 'checklist'],
    content: `The "What If" Scenario Planner is a powerful tool for mental preparation and emergency readiness. It allows you to explore potential in-flight emergencies and see how the AI would respond.
    
You can select from a list of common scenarios, such as an engine failure, electrical failure, or encountering icing conditions. For each scenario, the tool provides two key pieces of information based on a representative flight location:
    
1.  **AI-Suggested Diversion Airports:** The system instantly calculates and displays the top 3 most suitable diversion airports. The recommendations consider factors relevant to the specific emergency, such as runway length for an engine failure or weather conditions for an electrical issue. Each option includes the distance, estimated fuel required, and availability of an ILS approach.
    
2.  **Quick-Reference Checklist:** Alongside the diversion options, a critical quick-reference checklist is displayed. This provides the immediate memory items and action steps required to handle the selected emergency, reinforcing proper procedures.`
  },
  {
    id: 'interactive-checklists',
    title: 'Interactive Checklists',
    icon: ListChecks,
    tags: ['checklists', 'procedures', 'safety'],
    content: `The Interactive Checklists feature digitizes standard aircraft procedures, ensuring you never miss a critical step. The app comes pre-loaded with checklists for a Cessna 172, covering all phases of flight from pre-flight inspection to shutdown.
    
Each checklist is interactive. As you complete an action, you can tap the item to mark it as done. Your progress is visually tracked with a progress bar and a counter at the top of the list. To ensure you can pick up where you left off, the state of each checklist is automatically saved in your browser's local storage. If you need to start over, a "Reset" button is available. Once all items are completed, a confirmation message appears, providing a clear and satisfying indication that the procedure is complete.`
  },
];
