import os
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any

# Import supervisor system
from utils.agent_system import Supervisor, OllamaClient

app = FastAPI(
    title="ResearchFlow AI API",
    description="Backend for the Multi-Agent Research Assistant",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ResearchRequest(BaseModel):
    topic: str

class AgentLog(BaseModel):
    sender: str
    recipient: str
    message: str

class ResearchResponse(BaseModel):
    topic: str
    report: str
    logs: List[Dict[str, Any]]
    stats: Dict[str, int]
    ollama_active: bool

@app.get("/api/status")
def get_status():
    """Checks backend status and queries Ollama tags."""
    return {
        "status": "online",
        "ollama_connected": OllamaClient.check_connection()
    }

@app.post("/api/research", response_model=ResearchResponse)
def execute_research(request: ResearchRequest):
    """Triggers the autonomous multi-agent research workflow on the target topic."""
    topic_text = request.topic.strip()
    if not topic_text:
        raise HTTPException(status_code=400, detail="Research topic cannot be empty.")

    try:
        # Check connection status
        ollama_active = OllamaClient.check_connection()
        
        # Instantiate Supervisor and run sequence
        supervisor = Supervisor()
        result = supervisor.execute_workflow(topic_text)
        
        return ResearchResponse(
            topic=result["topic"],
            report=result["report"],
            logs=result["logs"],
            stats=result["stats"],
            ollama_active=ollama_active
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Mount static directory last
static_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static")
os.makedirs(static_dir, exist_ok=True)
app.mount("/", StaticFiles(directory=static_dir, html=True), name="static")
