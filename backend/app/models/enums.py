from enum import Enum


class TestStatus(str, Enum):
    QUEUED = "QUEUED"
    STARTING = "STARTING"
    RUNNING = "RUNNING"
    DONE = "DONE"
    FAILED = "FAILED"
    STOPPED = "STOPPED"


class TestType(str, Enum):
    LOAD = "LOAD"
    STRESS = "STRESS"
    SOAK = "SOAK"
    RAMP_UP = "RAMP_UP"


class MimeType(str, Enum):
    PDF = "PDF"
    CSV = "CSV"