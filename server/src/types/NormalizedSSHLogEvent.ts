import type { SSHLogEvent } from "./SSHLogEvent";


export interface NormalizedSSHLogEvent extends SSHLogEvent {
    normalizedTimestamp: number;
    sourceIp: string;
    username: string;
    hostname: string;
    timestamp: string;
}