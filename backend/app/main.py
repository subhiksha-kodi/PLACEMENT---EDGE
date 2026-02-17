from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .db import models, database
from .api.endpoints import auth, jobs, applications, rounds, notifications, offers

# Create database tables
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="PlacementEdge API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router)
app.include_router(jobs.router)
app.include_router(jobs.router_c)
app.include_router(applications.router)
app.include_router(rounds.router)
app.include_router(notifications.router)
app.include_router(offers.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to PlacementEdge API"}
