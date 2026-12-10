export interface SecurityAlert {
    alertType: "SSH_BRUTE_FORCE" | "SSH_POTENTIAL_ACCOUNT_COMPROMISE";
    severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    startTime: string;
    endTime: string;
}