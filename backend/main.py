from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import MachineState, WashConfig, AIInsight, Notification
from state_manager import StateManager

app = FastAPI()

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

manager = StateManager()

@app.get("/")
def read_root():
    return {"message": "Smart Washing Machine API is running"}

@app.get("/api/state", response_model=MachineState)
def get_state():
    return manager.get_state()

@app.post("/api/config")
def update_config(config: WashConfig):
    try:
        manager.update_config(config)
        return manager.get_state()
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/start")
def start_wash():
    manager.start_wash()
    return manager.get_state()

@app.post("/api/pause")
def pause_wash():
    manager.pause_wash()
    return manager.get_state()

@app.post("/api/stop")
def stop_wash():
    manager.stop_wash()
    return manager.get_state()

@app.get("/api/ai/insight", response_model=AIInsight)
def get_ai_insight():
    return manager.get_ai_insight()

@app.get("/api/notifications", response_model=list[Notification])
def get_notifications():
    return manager.get_notifications()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
