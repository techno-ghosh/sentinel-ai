import type { SecurityAlert } from "./SecurityAlert";

export interface AccountCompromiseAlert extends SecurityAlert {
    sourceIp: string;
    failedAttempts: number;
    username: string;
    hostname: string;
    alertType: "SSH_POTENTIAL_ACCOUNT_COMPROMISE"
}