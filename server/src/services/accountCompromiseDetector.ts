import { SSHLogEvent } from "../types/SSHLogEvent";
import type { NormalizedSSHLogEvent } from "../types/NormalizedSSHLogEvent";
import { normalizeTimestamp, TimestampContext } from "../utils/timestampNormalizer";
import type { AccountCompromiseAlert } from "../types/AccountCompromiseAlert";


export interface AccountCompromiseConfig {
    threshold: number;
    windowSeconds: number;
}

export interface AccountCompromiseResult {
    alerts: AccountCompromiseAlert[];
    skippedEvents: Set<SSHLogEvent>;
}


export function detectAccountCompromise(
    events: SSHLogEvent[],
    config: AccountCompromiseConfig, 
    context?: TimestampContext): AccountCompromiseResult {


    if(!Number.isInteger(config.threshold) || config.threshold <= 0) {
        throw new RangeError("Invalid threshold value")
    }
    if(!Number.isFinite(config.windowSeconds) || config.windowSeconds <= 0) {
        throw new RangeError("Invalid window seconds value")
    }

    const attemptsByAccount = new Map<string, NormalizedSSHLogEvent[]>();
    const skippedEvents = new Set<SSHLogEvent>();

    for (const event of events) {

        if(
            (event.eventType !== "SSH_LOGIN_FAILED" && event.eventType !== "SSH_LOGIN_SUCCESS")
            || !event.sourceIp || !event.username || !event.hostname
        ) {
            continue;
        }

        if(!event.timestamp) {
           
            skippedEvents.add(event)
            continue;
        }
        const normalizedTimestamp = normalizeTimestamp(event.timestamp, context);
        if(normalizedTimestamp === null) {
                
                skippedEvents.add(event)
                continue;
        }

        const compositeKey = JSON.stringify([
            event.sourceIp, event.username, event.hostname
        ])

        if(!attemptsByAccount.has(compositeKey)) {
            attemptsByAccount.set(compositeKey,[])
        }

        attemptsByAccount.get(compositeKey)?.push({
            ...event,
            sourceIp: event.sourceIp,
            username: event.username,
            hostname: event.hostname,
            timestamp: event.timestamp,
            normalizedTimestamp
        });

    }

    const alerts: AccountCompromiseAlert[] = [];

    const threshold = config.threshold;
    const windowMs = config.windowSeconds * 1000;

    for (const events of attemptsByAccount.values()) {

        events.sort(
            (a, b) => a.normalizedTimestamp - b.normalizedTimestamp
        );

        let left = 0;

        for (let right = 0; right < events.length; right++) {

            const currentEvent = events[right];

            while (
                left < right &&
                currentEvent.normalizedTimestamp -
                    events[left].normalizedTimestamp > windowMs
            ) {
                left++;
            }

            if (currentEvent.eventType === "SSH_LOGIN_SUCCESS") {

                const failedAttempts = right - left;

                if (failedAttempts >= threshold) {
                    alerts.push({
                        alertType: "SSH_POTENTIAL_ACCOUNT_COMPROMISE",
                        severity: "HIGH",
                        sourceIp: currentEvent.sourceIp,
                        username: currentEvent.username,
                        hostname: currentEvent.hostname,
                        failedAttempts,
                        startTime: new Date(events[left].normalizedTimestamp).toISOString(),
                        endTime: new Date(currentEvent.normalizedTimestamp).toISOString()
                    });
                }

                left = right + 1;
            }
        }
    }
    
    return {
        alerts,
        skippedEvents
    };


}