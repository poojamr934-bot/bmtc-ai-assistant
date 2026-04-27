# main.py
# This is the FastAPI server — it exposes our matcher
# as a real API that anything can call (browser, mobile app, voice assistant)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from matcher import find_routes

# ─────────────────────────────────────────────
# Create the FastAPI app
# ─────────────────────────────────────────────
app = FastAPI(
    title="BMTC AI Travel Assistant API",
    description="Find the best BMTC bus routes between any two stops in Bengaluru",
    version="1.0.0"
)

# ─────────────────────────────────────────────
# Allow frontend / mobile app to talk to this server
# (CORS = Cross Origin Resource Sharing)
# ─────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────────────────────────
# Define what the request body looks like
# ─────────────────────────────────────────────
class RouteRequest(BaseModel):
    source: str
    destination: str

# ─────────────────────────────────────────────
# ROOT endpoint — just to confirm server is alive
# ─────────────────────────────────────────────
@app.get("/")
def root():
    return {
        "message": "BMTC AI Assistant API is running!",
        "version": "1.0.0",
        "endpoints": {
            "find_route": "/route",
            "all_stops": "/stops",
            "docs": "/docs"
        }
    }

# ─────────────────────────────────────────────
# MAIN endpoint — find bus route
# POST /route
# Body: { "source": "BTM Layout", "destination": "Majestic" }
# ─────────────────────────────────────────────
@app.post("/route")
def get_route(request: RouteRequest):
    result = find_routes(request.source, request.destination)
    return result

# ─────────────────────────────────────────────
# BONUS endpoint — list all available stops
# GET /stops
# ─────────────────────────────────────────────
@app.get("/stops")
def get_all_stops():
    from routes import ROUTES
    all_stops = set()
    for route in ROUTES:
        for stop in route["stops"]:
            all_stops.add(stop)
    return {
        "total": len(all_stops),
        "stops": sorted(list(all_stops))
    }