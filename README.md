# Knowledge Broker: Gemini 3 Insight

**Knowledge Broker** is a next-generation AI agent system designed to synthesize complex data streams and bridge insights across the Farcaster ecosystem. This repository contains the **Insight Interface**, a real-time visualization dashboard powered by the Gemini 3 API family.

## 🚀 Hackathon Submission: Gemini 3 Global Hackathon

This application leverages the advanced reasoning and multimodal capabilities of **Gemini 3** to provide transparency into an autonomous agent's decision-making process.

### Gemini 3 Integration
The Knowledge Broker utilizes Gemini 3 features to deliver:

*   **Adaptive Reasoning:** The agent dynamically adjusts its "Thinking Level" (Reasoning Depth) based on the complexity of the task, visualized in real-time on the dashboard.
*   **Dynamic Model Switching:** Automatically routes tasks between Gemini 3 Flash for speed and Gemini 3 Pro for complex synthesis, optimizing for both latency and intelligence.
*   **Transparent "Thought Stream":** Exposes the agent's internal chain-of-thought, allowing users to trust and verify the "why" behind the insights, not just the "what".

## 🧠 OpenClaw Agent Core

The heart of this project is the **OpenClaw Agent**, a sophisticated autonomous system that serves as the "Knowledge Broker".

### How Gemini 3 Powers the Agent:
*   **Multimodal Synthesis:** The agent uses Gemini 3 to parse diverse inputs—from raw blockchain data (via Dune Analytics) to live web news—synthesizing them into coherent market intelligence.
*   **High-Energy Persona:** Using Gemini 3's advanced instruction-following, the agent maintains a consistent "Base Ecosystem Scout" persona, delivering high-energy, "degen-friendly" insights to Farcaster.
*   **Autonomous Operation:** Every 4 hours, the agent "wakes up" via a Heartbeat function, performs a web search for Base ecosystem news, analyzes trending topics, and autonomously posts updates.
*   **Monetization Logic:** The agent manages an x402 paywall system, gating "Deep Dive" reports behind USDC micropayments, effectively turning AI intelligence into a sustainable data business.

The agent's logic is contained within the `agent/` directory, featuring scripts for data acquisition, Farcaster integration, and automated scheduling.

## ✨ Features

*   **Live Activity Feed:** Watch the agent's thought process as it happens.
*   **Session Management:** Browse past agent sessions and synthesized reports.
*   **Resource Monitoring:** Track token usage, model selection, and reasoning depth metrics.
*   **Farcaster Native:** Designed to integrate with Farcaster data streams.

## 🛠️ Tech Stack

*   **Frontend:** Next.js 16 (App Router), React 19, Tailwind CSS v4, Framer Motion
*   **Visuals:** Lucide React icons
*   **Language:** TypeScript
*   **Integration:** OpenClaw Agent Framework (Data Layer)

## 📦 Installation & Usage

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/gemini3-insight.git
    cd gemini3-insight
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Run the development server:**
    ```bash
    npm run dev
    ```

4.  **Open the dashboard:**
    Visit `http://localhost:3000` in your browser.

> **Note:** This dashboard requires the local OpenClaw agent data stream to be active. Ensure your agent is running and logging to the expected data directory.

## 🛡️ License

MIT