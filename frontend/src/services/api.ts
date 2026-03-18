import { MachineState, MachineStatus, RootBackendState, RootBackendNotification } from '../types/Machine';
import { FabricAnalysisResult, FabricDetection, API1Result, API1PredictResponse } from '../types/Fabric';
import { WashCycle, WashHistoryEntry, AppNotification, API2PredictResponse, API2WashingLogic } from '../types/Cycle';

// ─── Backend URLs ─────────────────────────────────────────────────────────────
// For Android emulator use 10.0.2.2, for physical device use your PC's local IP
// For USB debugging: use 'adb reverse tcp:PORT tcp:PORT' for each port
const ROOT_URL = 'http://localhost:8001';   // Root backend (machine simulator)
const API1_URL = 'http://localhost:8000';   // API-1 (fabric identifier)
const API2_URL = 'http://localhost:8002';   // API-2 (washing params predictor)

// ─── Response Transformers ────────────────────────────────────────────────────

function transformBackendState(raw: RootBackendState): MachineState {
  const statusMap: Record<string, MachineStatus> = {
    IDLE: 'idle',
    WASHING: 'washing',
    RINSING: 'rinsing',
    SPINNING: 'spinning',
    ERROR: 'error',
  };

  const phaseToStage: Record<string, string> = {
    'Water Fill': 'Filling',
    'Wash': 'Washing',
    'Rinse': 'Rinsing',
    'Spin': 'Spinning',
  };

  const status = statusMap[raw.status] || 'idle';
  return {
    status,
    stage: raw.current_phase ? (phaseToStage[raw.current_phase] || raw.current_phase) : (status === 'idle' ? 'Ready' : status),
    timeRemaining: raw.time_remaining * 60, // backend sends minutes, frontend uses seconds
    waterUsage: raw.wash_config.water_level,
    detergentUsage: 0, // root backend doesn't track this
    temperature: raw.wash_config.temperature,
    loadWeight: raw.current_load_size === 'SMALL' ? 2 : raw.current_load_size === 'LARGE' ? 5 : 3.5,
    currentCycle: raw.wash_config.mode.replace('_', ' '),
  };
}

function transformBackendNotification(raw: RootBackendNotification): AppNotification {
  return {
    id: raw.id,
    type: (raw.type as AppNotification['type']) || 'info',
    title: raw.type.charAt(0).toUpperCase() + raw.type.slice(1),
    message: raw.message,
    timestamp: raw.timestamp,
  };
}

function transformAPI1ToFabricResult(raw: API1PredictResponse): FabricAnalysisResult {
  const fabrics: FabricDetection[] = raw.results
    .filter((r: API1Result) => r.material_type && !r.error)
    .map((r: API1Result) => ({
      name: r.material_type || 'Unknown',
      confidence: r.confidence_score || 0,
      fiberCategory: r.fiber_category || 'Unknown',
      dirtLevel: r.dirt_level || 1,
      description: r.description || '',
    }));

  return {
    fabrics,
    recommendedCycle: fabrics.length > 0 ? 'AI Analyzed' : 'No fabrics detected',
  };
}

/** Derive spinSpeed RPM from mechanical_action since API-2 doesn't return RPM */
function actionToSpinSpeed(action: string): number {
  switch (action) {
    case 'Gentle': return 400;
    case 'Normal': return 800;
    case 'Heavy Duty': return 1200;
    default: return 800;
  }
}

function transformAPI2ToWashCycle(raw: API2WashingLogic): WashCycle {
  return {
    temperature: raw.temperature_setting,
    spinSpeed: actionToSpinSpeed(raw.mechanical_action),
    duration: raw.soak_time + raw.spin_time,
    detergent: raw.detergent_amount,
    water: raw.water_level,
    soakTime: raw.soak_time,
    washCycles: raw.wash_cycles,
    agitationPattern: raw.mechanical_action,
  };
}

// ─── Mock Data (demo mode when backends are unreachable) ──────────────────────

const MOCK_MACHINE_STATUS: MachineState = {
  status: 'idle',
  stage: 'Ready',
  timeRemaining: 0,
  waterUsage: 0,
  detergentUsage: 0,
  temperature: 0,
  loadWeight: 0,
  currentCycle: 'None',
};

const MOCK_FABRIC_ANALYSIS: FabricAnalysisResult = {
  fabrics: [
    { name: 'Cotton', confidence: 0.7, fiberCategory: 'Natural', dirtLevel: 2, description: 'Soft, breathable natural fiber' },
    { name: 'Polyester', confidence: 0.2, fiberCategory: 'Synthetic', dirtLevel: 1, description: 'Durable synthetic material' },
  ],
  recommendedCycle: 'Gentle Cold Wash',
};

const MOCK_RECOMMENDED_CYCLE: WashCycle = {
  temperature: 30,
  spinSpeed: 800,
  duration: 45,
  detergent: 35,
  water: 20,
  soakTime: 10,
  washCycles: 1,
  agitationPattern: 'Normal',
};

const MOCK_HISTORY: WashHistoryEntry[] = [
  {
    id: '1',
    date: new Date().toISOString(),
    fabricDetected: 'Cotton, Polyester',
    cycleUsed: 'Eco Wash',
    waterConsumed: 18,
    detergentConsumed: 30,
    duration: 42,
  },
  {
    id: '2',
    date: new Date(Date.now() - 86400000).toISOString(),
    fabricDetected: 'Wool',
    cycleUsed: 'Gentle Cold Wash',
    waterConsumed: 15,
    detergentConsumed: 25,
    duration: 38,
  },
  {
    id: '3',
    date: new Date(Date.now() - 172800000).toISOString(),
    fabricDetected: 'Linen, Cotton',
    cycleUsed: 'Normal Wash',
    waterConsumed: 22,
    detergentConsumed: 40,
    duration: 55,
  },
];

const MOCK_NOTIFICATIONS: AppNotification[] = [
  {
    id: '1',
    type: 'success',
    title: 'Wash Completed',
    message: 'Your Eco Wash cycle has finished.',
    timestamp: new Date().toISOString(),
  },
  {
    id: '2',
    type: 'warning',
    title: 'Detergent Low',
    message: 'Detergent level is below 20%. Please refill soon.',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: '3',
    type: 'info',
    title: 'Camera Cleaned',
    message: 'Vision sensor calibration successful.',
    timestamp: new Date(Date.now() - 86400000).toISOString(),
  },
];

// Mutable demo state
let demoMachineState = { ...MOCK_MACHINE_STATUS };

// ─── API Service ──────────────────────────────────────────────────────────────

export const api = {
  // ---- Root Backend (Machine Simulator) ---- //

  // GET /api/state → MachineState
  getMachineStatus: async (): Promise<MachineState> => {
    try {
      const res = await fetch(`${ROOT_URL}/api/state`);
      const raw: RootBackendState = await res.json();
      return transformBackendState(raw);
    } catch {
      return { ...demoMachineState };
    }
  },

  // POST /api/start
  startWash: async (): Promise<MachineState> => {
    try {
      const res = await fetch(`${ROOT_URL}/api/start`, { method: 'POST' });
      const raw: RootBackendState = await res.json();
      return transformBackendState(raw);
    } catch {
      demoMachineState = {
        ...demoMachineState,
        status: 'washing',
        stage: 'Washing',
        timeRemaining: 2700,
        waterUsage: 20,
        detergentUsage: 35,
        temperature: 30,
        loadWeight: 3.5,
        currentCycle: 'Eco Wash',
      };
      return { ...demoMachineState };
    }
  },

  // POST /api/pause
  pauseWash: async (): Promise<MachineState> => {
    try {
      const res = await fetch(`${ROOT_URL}/api/pause`, { method: 'POST' });
      const raw: RootBackendState = await res.json();
      return transformBackendState(raw);
    } catch {
      demoMachineState = { ...MOCK_MACHINE_STATUS };
      return { ...demoMachineState };
    }
  },

  // POST /api/stop
  stopWash: async (): Promise<MachineState> => {
    try {
      const res = await fetch(`${ROOT_URL}/api/stop`, { method: 'POST' });
      const raw: RootBackendState = await res.json();
      return transformBackendState(raw);
    } catch {
      demoMachineState = { ...MOCK_MACHINE_STATUS };
      return { ...demoMachineState };
    }
  },

  // POST /api/config — apply wash settings
  updateConfig: async (config: any): Promise<MachineState> => {
    try {
      const res = await fetch(`${ROOT_URL}/api/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      const raw: RootBackendState = await res.json();
      return transformBackendState(raw);
    } catch {
      return { ...demoMachineState };
    }
  },

  // GET /api/notifications
  getNotifications: async (): Promise<AppNotification[]> => {
    try {
      const res = await fetch(`${ROOT_URL}/api/notifications`);
      const raw: RootBackendNotification[] = await res.json();
      return raw.map(transformBackendNotification);
    } catch {
      return MOCK_NOTIFICATIONS;
    }
  },

  // GET /api/ai/insight
  getAIInsight: async () => {
    try {
      const res = await fetch(`${ROOT_URL}/api/ai/insight`);
      return await res.json();
    } catch {
      return {
        fabric_confidence: 0.92,
        color_confidence: 0.88,
        dirt_level: 'Medium',
        recommendation: 'Eco Wash recommended',
        explanation: 'Detected mixed fabrics.',
      };
    }
  },

  // ---- API-1 (Fabric Identifier) ---- //

  // POST /predict — upload image(s), get fabric detection results
  analyzeFabric: async (imageUri: string, filename?: string): Promise<FabricAnalysisResult> => {
    try {
      const formData = new FormData();
      formData.append('files', {
        uri: imageUri,
        type: 'image/jpeg',
        name: filename || 'clothing.jpg',
      } as any);

      const res = await fetch(`${API1_URL}/predict`, {
        method: 'POST',
        body: formData,
        // Don't set Content-Type — fetch will set the correct multipart boundary
      });

      if (!res.ok) {
        throw new Error(`API-1 returned ${res.status}`);
      }

      const raw: API1PredictResponse = await res.json();
      return transformAPI1ToFabricResult(raw);
    } catch (err) {
      console.error('API-1 analyzeFabric error:', err);
      return MOCK_FABRIC_ANALYSIS;
    }
  },

  // Get raw API-1 result for passing to API-2
  analyzeFabricRaw: async (imageUri: string, filename?: string): Promise<API1PredictResponse | null> => {
    try {
      const formData = new FormData();
      formData.append('files', {
        uri: imageUri,
        type: 'image/jpeg',
        name: filename || 'clothing.jpg',
      } as any);

      const res = await fetch(`${API1_URL}/predict`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`API-1 returned ${res.status}`);
      }

      return await res.json();
    } catch (err) {
      console.error('API-1 analyzeFabricRaw error:', err);
      return null;
    }
  },

  // ---- API-2 (Washing Parameter Predictor) ---- //

  // POST /predict — send one API-1 result item, get washing params
  getWashingParams: async (api1Result: API1Result): Promise<WashCycle> => {
    try {
      const res = await fetch(`${API2_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(api1Result),
      });

      if (!res.ok) {
        throw new Error(`API-2 returned ${res.status}`);
      }

      const raw: API2PredictResponse = await res.json();
      return transformAPI2ToWashCycle(raw.washing_logic);
    } catch (err) {
      console.error('API-2 getWashingParams error:', err);
      return MOCK_RECOMMENDED_CYCLE;
    }
  },

  // ---- Full Pipeline: API-1 → API-2 ---- //

  // Upload an image, identify fabric, then predict washing params
  fullPipeline: async (imageUri: string, filename?: string): Promise<{
    fabricResult: FabricAnalysisResult;
    washCycle: WashCycle;
    rawAPI1: API1PredictResponse | null;
  }> => {
    // Step 1: Send image to API-1
    const rawAPI1 = await api.analyzeFabricRaw(imageUri, filename);

    if (!rawAPI1 || rawAPI1.results.length === 0) {
      return {
        fabricResult: MOCK_FABRIC_ANALYSIS,
        washCycle: MOCK_RECOMMENDED_CYCLE,
        rawAPI1: null,
      };
    }

    // Transform API-1 results for display
    const fabricResult = transformAPI1ToFabricResult(rawAPI1);

    // Step 2: Take the first valid result and send to API-2
    const validResult = rawAPI1.results.find(r => r.material_type && !r.error);
    if (!validResult) {
      return {
        fabricResult,
        washCycle: MOCK_RECOMMENDED_CYCLE,
        rawAPI1,
      };
    }

    const washCycle = await api.getWashingParams(validResult);

    return {
      fabricResult,
      washCycle,
      rawAPI1,
    };
  },

  // ---- Legacy/Convenience ---- //

  getFabricAnalysis: async (): Promise<FabricAnalysisResult> => {
    return MOCK_FABRIC_ANALYSIS;
  },

  getRecommendedCycle: async (): Promise<WashCycle> => {
    return MOCK_RECOMMENDED_CYCLE;
  },

  overrideCycle: async (cycle: Partial<WashCycle>): Promise<MachineState> => {
    try {
      const config = {
        mode: 'CUSTOM',
        water_level: cycle.water || 50,
        spin_speed: cycle.spinSpeed || 800,
        temperature: cycle.temperature || 40,
        extra_rinse: false,
      };
      const res = await fetch(`${ROOT_URL}/api/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
      const raw: RootBackendState = await res.json();
      return transformBackendState(raw);
    } catch {
      demoMachineState = {
        ...demoMachineState,
        temperature: cycle.temperature ?? demoMachineState.temperature,
        currentCycle: 'Custom Override',
      };
      return { ...demoMachineState };
    }
  },

  getWashHistory: async (): Promise<WashHistoryEntry[]> => {
    // Root backend doesn't have a history endpoint; return mock
    return MOCK_HISTORY;
  },
};
