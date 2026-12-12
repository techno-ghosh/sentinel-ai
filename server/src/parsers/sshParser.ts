import { SSHLogEvent } from "../types/SSHLogEvent";
import { isIP } from "node:net";

export function parseSSHLog(sshLog: string): SSHLogEvent {

    const headerPattern = /^([A-Z][a-z]{2}\s+\d{1,2}\s+\d{2}:\d{2}:\d{2})\s+(\S+)\s+sshd\[(\d+)\]:\s*/;

    const isoHeaderPattern = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2}))\s+(\S+)\s+sshd\[(\d+)\]:\s*/;

    const headerMatch =
        sshLog.match(isoHeaderPattern) ?? sshLog.match(headerPattern);

    if (headerMatch === null) {
        return {
            rawLog: sshLog,
            eventType: "UNKNOWN"
        };
    }

    const timestamp = headerMatch[1];
    const hostname = headerMatch[2];
    const processId = Number(headerMatch[3]);

    const validProcessId =
        Number.isInteger(processId) &&
        processId > 0 &&
        processId <= 2147483647;

    const message = sshLog.slice(headerMatch[0].length);

    const failedLoginPattern = /^Failed (?:password|publickey) for (?:invalid user )?(\S+) from (\S+) port (\d+) (ssh\d+)(?:\s+.*)?$/;

    const successfulLoginPattern = /^Accepted (?:password|publickey) for (\S+) from (\S+) port (\d+) (ssh\d+)(?:\s+.*)?$/;

    const failedLoginMatch = message.match(failedLoginPattern);
    const successfulLoginMatch = message.match(successfulLoginPattern);

    const loginMatch = failedLoginMatch ?? successfulLoginMatch;

    if (loginMatch !== null) {

        const sourceIp = loginMatch[2];
        const sourcePort = Number(loginMatch[3]);

        const validIp = isIP(sourceIp) !== 0;

        const validPort =
            Number.isInteger(sourcePort) &&
            sourcePort >= 0 &&
            sourcePort <= 65535;

        const validEvent = validIp && validPort && validProcessId;

        return {
            rawLog: sshLog,
            eventType: !validEvent
                ? "UNKNOWN"
                : failedLoginMatch !== null
                    ? "SSH_LOGIN_FAILED"
                    : "SSH_LOGIN_SUCCESS",
            timestamp,
            hostname,
            processId: validProcessId ? processId : undefined,
            username: loginMatch[1],
            sourceIp: validIp ? sourceIp : undefined,
            sourcePort: validPort ? sourcePort : undefined,
            protocol: loginMatch[4]
        };
    }

    return {
        rawLog: sshLog,
        eventType: "UNKNOWN",
        timestamp,
        hostname,
        processId: validProcessId ? processId : undefined
    };
}