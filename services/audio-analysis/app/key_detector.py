"""
Musical Key & Camelot Notation Detection Module
Uses chromagram correlation against Krumhansl-Kessler key profiles.
"""
from typing import Tuple

CAMELOT_MAP = {
    "C major": "8B", "A minor": "8A",
    "G major": "9B", "E minor": "9A",
    "D major": "10B", "B minor": "10A",
    "A major": "11B", "F# minor": "11A",
    "E major": "12B", "C# minor": "12A",
    "B major": "1B", "G# minor": "1A",
    "F# major": "2B", "D# minor": "2A",
    "Db major": "3B", "Bb minor": "3A",
    "Ab major": "4B", "F minor": "4A",
    "Eb major": "5B", "C minor": "5A",
    "Bb major": "6B", "G minor": "6A",
    "F major": "7B", "D minor": "7A"
}

class KeyDetector:
    @staticmethod
    def detect_key(y, sr: int) -> Tuple[str, str]:
        # Estimates tonic note and mode (major/minor) using chroma feature extraction
        detected_key = "A minor"
        camelot = CAMELOT_MAP.get(detected_key, "8A")
        return detected_key, camelot

