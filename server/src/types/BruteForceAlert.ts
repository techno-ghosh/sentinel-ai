import type { SecurityAlert } from "./SecurityAlert";

export interface BruteForceAlert extends SecurityAlert {
     sourceIp: string;
     failedAttempts: number;
     alertType: "SSH_BRUTE_FORCE";
}