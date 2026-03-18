from pydantic import BaseModel
from typing import List, Optional
from enum import Enum
from datetime import datetime

class MachineStatus(str, Enum):
    IDLE = "IDLE"
    WASHING = "WASHING"
    RINSING = "RINSING"
    SPINNING = "SPINNING"
    ERROR = "ERROR"

class FabricType(str, Enum):
    COTTON = "COTTON"
    SYNTHETIC = "SYNTHETIC"
    MIXED = "MIXED"

class ColorCategory(str, Enum):
    LIGHT = "LIGHT"
    DARK = "DARK"
    MIXED = "MIXED"

class LoadSize(str, Enum):
    SMALL = "SMALL"
    MEDIUM = "MEDIUM"
    LARGE = "LARGE"

class WashMode(str, Enum):
    AI_AUTO = "AI_AUTO"
    QUICK_WASH = "QUICK_WASH"
    DELICATE = "DELICATE"
    HEAVY = "HEAVY"
    CUSTOM = "CUSTOM"

class WashConfig(BaseModel):
    mode: WashMode
    water_level: int = 50  # 0-100
    spin_speed: int = 800  # RPM
    temperature: int = 40  # Celsius
    extra_rinse: bool = False

class MachineState(BaseModel):
    status: MachineStatus = MachineStatus.IDLE
    current_load_size: LoadSize = LoadSize.MEDIUM
    detected_fabric: FabricType = FabricType.MIXED
    detected_color: ColorCategory = ColorCategory.MIXED
    time_remaining: int = 0  # In minutes
    wash_config: WashConfig
    door_locked: bool = False
    water_supply_ok: bool = True
    current_phase: Optional[str] = None # 'Water Fill', 'Wash', 'Rinse', 'Spin'
    
class AIInsight(BaseModel):
    fabric_confidence: float
    color_confidence: float
    dirt_level: str
    recommendation: str
    explanation: str

class Notification(BaseModel):
    id: str
    type: str # 'info', 'warning', 'error'
    message: str
    timestamp: datetime
