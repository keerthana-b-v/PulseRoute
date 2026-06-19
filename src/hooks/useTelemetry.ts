import { useEffect } from 'react';
import { appendTelemetry, TelemetryLog } from '../storage/telemetry';

export const useTelemetry = (trackingId: string, isTracking: boolean = true) => {
  useEffect(() => {
    if (!isTracking) return;

    // 500ms Interval to simulate continuous ingestion
    const intervalId = setInterval(() => {
      const mockLog: TelemetryLog = {
        tracking_id: trackingId,
        timestamp: Date.now(),
        telemetry: {
          latitude: 12.9716 + (Math.random() * 0.001 - 0.0005),
          longitude: 77.5946 + (Math.random() * 0.001 - 0.0005),
          speed_kmh: Math.floor(Math.random() * 60) + 10,
        },
        device_metrics: {
          battery_level: Math.max(10, 84 - Math.floor(Math.random() * 5)),
          network_latency_ms: Math.floor(Math.random() * 100) + 20,
        }
      };
      
      appendTelemetry(mockLog);
    }, 500);

    // Interval cleanup to prevent memory leaks!
    return () => clearInterval(intervalId);
  }, [trackingId, isTracking]);
};
