import asyncio
from datetime import datetime, timedelta
from uuid import uuid4
from models import MachineState, WashConfig, MachineStatus, AIInsight, Notification, WashMode

class StateManager:
    def __init__(self):
        self.state = MachineState(
            wash_config=WashConfig(mode=WashMode.AI_AUTO)
        )
        self.notifications: list[Notification] = []
        self._washing_task = None
        self._add_dummy_data()

    def _add_dummy_data(self):
        # Initial Dummy Data
        now = datetime.now()
        
        # Recent Notifications
        self.add_notification("info", "System Initialized")
        self.add_notification("warning", "Check drum balance (Previous Cycle)")
        
        # Historical Logs (mocked as notifications for now)
        self.notifications.append(Notification(
            id=str(uuid4()), 
            type="info", 
            message="Wash Cycle Completed - Heavy Duty", 
            timestamp=now - timedelta(days=1, hours=3)
        ))
        self.notifications.append(Notification(
            id=str(uuid4()), 
            type="info", 
            message="Smart Diagnosis: No issues found", 
            timestamp=now - timedelta(days=2)
        ))
        
        # Sort by timestamp (newest last, but UI reverses it)
        self.notifications.sort(key=lambda x: x.timestamp)

    def get_state(self) -> MachineState:
        return self.state

    def update_config(self, config: WashConfig):
        if self.state.status != MachineStatus.IDLE:
            raise ValueError("Cannot update config while machine is running")
        self.state.wash_config = config
        self.state.time_remaining = self._calculate_time(config)

    def start_wash(self):
        if self.state.status != MachineStatus.IDLE:
            return
        
        if not self.state.water_supply_ok:
            self.add_notification("error", "Water supply issue detected!")
            return

        if not self.state.door_locked:
             # Auto lock
             self.state.door_locked = True
        
        self.state.status = MachineStatus.WASHING
        self.state.time_remaining = self._calculate_time(self.state.wash_config)
        
        # Start background wash simulation
        self._washing_task = asyncio.create_task(self._simulate_wash_cycle())
        self.add_notification("info", f"Wash started: {self.state.wash_config.mode}")

    def pause_wash(self):
        if self.state.status in [MachineStatus.WASHING, MachineStatus.RINSING, MachineStatus.SPINNING]:
            if self._washing_task:
                self._washing_task.cancel()
            self.state.status = MachineStatus.IDLE 
            self.state.door_locked = False
            self.add_notification("info", "Wash paused")

    def stop_wash(self):
         if self._washing_task:
            self._washing_task.cancel()
         self.state.status = MachineStatus.IDLE
         self.state.time_remaining = 0
         self.state.current_phase = None
         self.state.door_locked = False
         self.add_notification("info", "Wash stopped")

    def get_ai_insight(self) -> AIInsight:
        return AIInsight(
            fabric_confidence=0.92,
            color_confidence=0.88,
            dirt_level="Medium",
            recommendation="Eco Wash recommended for Mixed load",
            explanation="Detected mixed fabrics (Cotton/Synthetic). Lower temperature (30°C) is safer."
        )

    def add_notification(self, type: str, message: str):
        notif = Notification(
            id=str(uuid4()),
            type=type,
            message=message,
            timestamp=datetime.now()
        )
        self.notifications.append(notif)
        if len(self.notifications) > 20:
            self.notifications.pop(0)

    def get_notifications(self) -> list[Notification]:
        return self.notifications

    def _calculate_time(self, config: WashConfig) -> int:
        base_time = 30
        if config.mode == WashMode.HEAVY: base_time = 90
        elif config.mode == WashMode.QUICK_WASH: base_time = 15
        elif config.mode == WashMode.DELICATE: base_time = 45
        
        if config.extra_rinse: base_time += 15
        return base_time

    async def _simulate_wash_cycle(self):
        try:
            total_time = self.state.time_remaining
            phases = [
                ("Water Fill", 0.1),
                ("Wash", 0.4),
                ("Rinse", 0.3),
                ("Spin", 0.2)
            ]
            
            for phase_name, duration_share in phases:
                self.state.current_phase = phase_name
                phase_time = total_time * duration_share
                steps = int(phase_time)
                if steps < 1: steps = 1
                
                for _ in range(steps):
                    await asyncio.sleep(1) 
                    if self.state.time_remaining > 0:
                        self.state.time_remaining -= 1
                    
                    if self.state.status == MachineStatus.WASHING and phase_name == "Rinse":
                         self.state.status = MachineStatus.RINSING
                    elif self.state.status == MachineStatus.RINSING and phase_name == "Spin":
                         self.state.status = MachineStatus.SPINNING

            self.state.status = MachineStatus.IDLE
            self.state.current_phase = None
            self.state.door_locked = False
            self.add_notification("info", "Wash failed? No, Wash completed successfully!")
            self.add_notification("info", "Wash Cycle Completed")

        except asyncio.CancelledError:
            pass
