import { describe, it, expect } from "vitest";
import { SSHLogEvent } from "../../types/SSHLogEvent";
import { detectAccountCompromise } from "../../services/accountCompromiseDetector";


describe("Account compromise detection", () => {

    it("should detect compromise after five failed attempts", () => {

        // Arrange
        const events: SSHLogEvent[] = [
            {
                rawLog: "Failed login attempt 1",
                eventType: "SSH_LOGIN_FAILED",
                sourceIp: "192.168.1.100",
                username: "admin",
                hostname: "server",
                timestamp: "2026-12-06T21:10:01Z"
            },
            {
                rawLog: "Failed login attempt 2",
                eventType: "SSH_LOGIN_FAILED",
                sourceIp: "192.168.1.100",
                username: "admin",
                hostname: "server",
                timestamp: "2026-12-06T21:10:05Z"
            },
            {
                rawLog: "Failed login attempt 3",
                eventType: "SSH_LOGIN_FAILED",
                sourceIp: "192.168.1.100",
                username: "admin",
                hostname: "server",
                timestamp: "2026-12-06T21:10:10Z"
            },
            {
                rawLog: "Failed login attempt 4",
                eventType: "SSH_LOGIN_FAILED",
                sourceIp: "192.168.1.100",
                username: "admin",
                hostname: "server",
                timestamp: "2026-12-06T21:10:15Z"
            },
            {
                rawLog: "Failed login attempt 5",
                eventType: "SSH_LOGIN_FAILED",
                sourceIp: "192.168.1.100",
                username: "admin",
                hostname: "server",
                timestamp: "2026-12-06T21:10:20Z"
            },
            {
                rawLog: "Successful login",
                eventType: "SSH_LOGIN_SUCCESS",
                sourceIp: "192.168.1.100",
                username: "admin",
                hostname: "server",
                timestamp: "2026-12-06T21:10:25Z"
            }
        ];
        // Act

        const result = detectAccountCompromise(events, {
            threshold: 5,
            windowSeconds: 60
        })

        // Assert

        expect(result.alerts.length).toBe(1);
        expect(result.alerts[0].alertType).toBe("SSH_POTENTIAL_ACCOUNT_COMPROMISE");
        expect(result.alerts[0].severity).toBe("HIGH");
        expect(result.alerts[0].failedAttempts).toBe(5);
        expect(result.alerts[0].username).toBe("admin");
        expect(result.alerts[0].sourceIp).toBe("192.168.1.100");
        expect(result.skippedEvents.size).toBe(0);
        expect(result.alerts[0].hostname).toBe("server");
        expect(result.alerts[0].startTime).toBe("2026-12-06T21:10:01.000Z");
        expect(result.alerts[0].endTime).toBe("2026-12-06T21:10:25.000Z");

        

    });

});