import { SSHLogEvent } from "../types/SSHLogEvent";
import type { NormalizedSSHLogEvent } from "../types/NormalizedSSHLogEvent";
import { normalizeTimestamp, TimestampContext } from "../utils/timestampNormalizer";


function detectAccountCompromise(events: SSHLogEvent[], context?: TimestampContext) {

    const attemptsByAccount = new Map<string, NormalizedSSHLogEvent[]>();
    let skippedTimestamps = 0;

    for (const event of events) {

        if(
            (event.eventType !== "SSH_LOGIN_FAILED" && event.eventType !== "SSH_LOGIN_SUCCESS")
            || !event.sourceIp || !event.username || !event.hostname
        ) {
            continue;
        }

        if(!event.timestamp) {
            continue;
        }
        const normalizedTimestamp = normalizeTimestamp(event.timestamp, context);
        if(normalizedTimestamp === null) {
                skippedTimestamps++;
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
            normalizedTimestamp
        });

    }

}