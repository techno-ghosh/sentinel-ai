import type { SecurityEvent } from "./SecurityEvent";
import type { BruteForceAlert } from "./BruteForceAlert";
export interface LogUploadResponse<T extends SecurityEvent> {
    message: string;
    totalEvents: number;
    events: T[];
    totalAlerts: number;
    skippedTimestamps: number;
    alerts: BruteForceAlert[]
}