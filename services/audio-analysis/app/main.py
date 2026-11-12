from fastapi import FastAPI, HTTPException, Header
from .models import AnalysisResponse
from .analyzer import AudioAnalyzer

app = FastAPI(
    title="PARTYMODE Audio Analysis Service",
    description="Deterministic DSP service for BPM, musical key, beat grid, and section boundaries.",
    version="1.0.0"
)

@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "audio-analysis", "version": "1.0.0"}

@app.post("/analyze/{song_id}", response_model=AnalysisResponse)
def analyze_song(song_id: str, file_path: str = ""):
    """
    Analyzes an authorized audio file and extracts BPM, musical key, and section boundaries.
    """
    try:
        response = AudioAnalyzer.analyze_track(song_id, file_path)
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

