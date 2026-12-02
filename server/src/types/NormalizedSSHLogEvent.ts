import type { SSHLogEvent } from "./SSHLogEvent";


export interface NormalizedSSHLogEvent extends SSHLogEvent {
    normalizedTimestamp: number;
}