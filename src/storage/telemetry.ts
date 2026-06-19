import { storage } from './mmkv';

export interface TelemetryLog {
  tracking_id: string;
  timestamp: number;
  telemetry: {
    latitude: number;
    longitude: number;
    speed_kmh: number;
  };
  device_metrics: {
    battery_level: number;
    network_latency_ms: number;
  };
  write_duration_ms?: number;
  payload_size_bytes?: number;
}

export const TELEMETRY_KEY = 'telemetry_logs';
const MAX_LOGS = 100;

export const appendTelemetry = (log: TelemetryLog) => {
  const startTime = global.performance ? global.performance.now() : Date.now();
  
  const currentJson = storage.getString(TELEMETRY_KEY);
  let logs: TelemetryLog[] = currentJson ? JSON.parse(currentJson) : [];
  
  logs.unshift(log);
  if (logs.length > MAX_LOGS) {
    logs = logs.slice(0, MAX_LOGS);
  }
  
  const jsonToWrite = JSON.stringify(logs);
  storage.set(TELEMETRY_KEY, jsonToWrite);
  
  const endTime = global.performance ? global.performance.now() : Date.now();
  const duration = endTime - startTime;
  
  // Attach performance write duration and total stored array size to log
  logs[0].write_duration_ms = parseFloat(duration.toFixed(3));
  logs[0].payload_size_bytes = jsonToWrite.length;
  
  storage.set(TELEMETRY_KEY, JSON.stringify(logs));
};
