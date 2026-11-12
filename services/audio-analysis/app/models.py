from pydantic import BaseModel, Field
from typing import List, Optional

class SectionModel(BaseModel):
    id: str
    type: str # 'intro', 'verse', 'hook', 'chorus', 'outro'
    label: str
    start_time: float
    end_time: float
    energy_level: float
    is_verified_hook: bool = False

class BeatGridModel(BaseModel):
    bpm: float
    first_beat_offset: float
    beat_positions: List[float]
    downbeat_positions: List[float]

class AnalysisResponse(BaseModel):
    song_id: str
    bpm: float
    musical_key: str
    camelot_key: str
    energy_score: float
    sections: List[SectionModel]
    beat_grid: BeatGridModel
    spectral_centroid: float
    analysis_engine: str = "Librosa DSP Engine v1.0"

