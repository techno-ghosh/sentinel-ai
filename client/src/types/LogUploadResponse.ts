import type { SecurityEvent } from "./SecurityEvent";
import type { ThreatAlert } from "./ThreatAlert";
export interface LogUploadResponse<T extends SecurityEvent> {
    message: string;
    totalEvents: number;
    events: T[];
    totalAlerts: number;
    skippedTimestamps: number;
    alerts: ThreatAlert[]
}