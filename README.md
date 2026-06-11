# ResearchFlow AI: Autonomous Multi-Agent Research Assistant

ResearchFlow AI is a zero-dependency, local **Multi-Agent Research Assistant** that coordinates a team of specialized AI agents (Researcher, Planner, Writer, Editor) to research a user-submitted topic, structure outlines, draft chapters, and compile academic markdown reports.

It is implemented as a full-stack application running a **FastAPI** backend and a high-fidelity **Glassmorphic Obsidian** dark mode dashboard.

---

## 🌟 Key Features

1. **Autonomous Collaboration Loop**: A Supervisor orchestrates the execution sequence, logging and passing message data between specialized agent nodes in a state machine.
2. **Specialized Persona Engines**:
   - **Researcher Agent**: Collects core facts, lists industry parameters, and structures research bibliography sources.
   - **Planner Agent**: Analyzes notes and structures a 4-chapter outline for the study.
   - **Writer Agent**: Takes outline and bibliography notes to expand detailed paragraph contents for each chapter.
   - **Editor Agent**: Fact-checks information, compiles references, formats subheaders, and drafts the Executive Summary.
3. **Dialogue Collaboration Board**: Middle panel logging the step-by-step inter-agent communication (thoughts, status, message passes) with glows matching active agent personas.
4. **Markdown report Previewer**: Renders the compiled markdown report progressively, featuring estimated token consumption metrics per agent in a tabbed panel.
5. **Dynamic Fallback Template Engine**: If local Ollama is offline, the backend executes a dynamic template compiler that generates complete, structured 4-chapter reports tailored specifically to any input topic name.
6. **Optional Ollama Connection**: Integrates with local **Ollama** services (queries active models like Llama3/Mistral) if available on the system.

---

## 🚀 Getting Started

### 📋 Prerequisites
- Python 3.9+
- PIP

### 🔧 Local Installation
1. Navigate to the project directory:
   ```bash
   cd multi-agent-researcher
   ```

2. Install python packages:
   ```bash
   pip install -r requirements.txt
   ```

3. Spin up the development server:
   ```bash
   python -m uvicorn main:app --reload --port 8000
   ```

4. Launch the dashboard in your browser:
   [http://localhost:8000](http://localhost:8000)

---

## 🐳 Running with Docker

1. Build the Docker container:
   ```bash
   docker build -t multi-agent-researcher .
   ```

2. Spin up the image:
   ```bash
   docker run -p 8000:8000 multi-agent-researcher
   ```

3. Access the dashboard at `http://localhost:8000`.

---

## 🛣️ API Reference

### `GET /api/status`
Checks backend status and queries local Ollama tags.
* **Response**: `{"status": "online", "ollama_connected": true|false}`

### `POST /api/research`
Receives a target topic, runs the multi-agent supervisor loop, and returns results.
* **Payload**: `{"topic": "Future of Quantum Computing"}`
* **Response**:
  - `topic`: Searched topic.
  - `report`: Completed markdown report.
  - `logs`: Staged array of logs mapping messages from agent to agent.
  - `stats`: Estimations of tokens consumed by each agent.
  - `ollama_active`: Boolean status indicating if local LLM was used.

---

## 🛠️ Verification & Testing

Verify that all agent classes, supervisor sequences, and markdown templates operate correctly:
```bash
python verify_researcher.py
```
This tests state transitions, prompt token metrics, and report compiles.
