export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  setupComplete: boolean;
  deviceId?: string;
  pin?: string;
}

export interface IncubatorComponents {
  heatLamp: boolean;
  ventilation: boolean;
  mist: boolean;
  water: boolean;
  camera: boolean;
}

export interface IncubatorState {
  id: string;
  name: string;
  ownerId: string;
  targetTemp: number;
  targetHumidity: number;
  currentTemp: number;
  currentHumidity: number;
  mode: 'auto' | 'manual';
  eggCount: number;
  eggType: string;
  waterLevel: number;
  isLocked: boolean;
  heatLamp: boolean;
  ventilation: boolean;
  mist: boolean;
  water: boolean;
  camera: boolean;
  incubationStartedAt: string | null;
  currentDay: number;
  totalDays: number;
  status: 'idle' | 'active';
  hatchedCount: number;
  yieldedCount: number;
  initialEggCount?: number;
  pin: string;
  captureIntervalMinutes?: number;
  cameraRequest?: boolean;
}

export interface IncubationCycle {
  id?: string;
  startDate: string;
  endDate: string;
  eggType: string;
  totalEggs: number;
  hatchedCount: number;
  totalYieldedCount: number;
  outcome: string;
}

export interface CameraLog {
  id?: string;
  imageUrl: string;
  thumbUrl?: string;
  eventType?: string;
  chickDetected?: boolean;
  chickCount?: number;
  timestamp: string;
}
