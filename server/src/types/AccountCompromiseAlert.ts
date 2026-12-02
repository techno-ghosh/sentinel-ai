import type { SecurityAlert } from "./SecurityAlert";

export interface AccountCompromiseAlert extends SecurityAlert {

    sourceIp: string;
    username: string;
    hostname: string;
    failedAttempts: number;
    alertType: "SSH_POTENTIAL_ACCOUNT_COMPROMISE"

}