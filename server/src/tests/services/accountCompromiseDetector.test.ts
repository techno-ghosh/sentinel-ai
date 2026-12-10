import { describe, it, expect, beforeEach } from "vitest";
import { SSHLogEvent } from "../../types/SSHLogEvent";
import { detectAccountCompromise } from "../../services/accountCompromiseDetector";


describe("Account compromise detection", () => {

     // Arrange
        let events: SSHLogEvent[];

        beforeEach(()=> {
            events = [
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
                    ]
        })

    it("should detect compromise after five failed attempts", () => {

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

    it("should not detect compromise below the failure threshold", () => {

        //Arrange
        events.shift();
         // Act
        const result = detectAccountCompromise(events, {
            threshold: 5,
            windowSeconds: 60
        })

        //Assert
        expect(result.alerts.length).toBe(0);
        expect(result.skippedEvents.size).toBe(0);

    })

    it("should not detect compromise outside the detection window", () => {

    // Arrange

    events[events.length - 1].timestamp = "2026-12-06T21:11:02Z";
    
    // Act

    const result = detectAccountCompromise(events, {
            threshold: 5,
            windowSeconds: 60
    })
    
    // Assert
        expect(result.alerts.length).toBe(0);
        expect(result.skippedEvents.size).toBe(0);


    });

    it("should detect compromise at the exact window boundary", () => {

        //Arrange
        events[events.length - 1].timestamp = "2026-12-06T21:11:01Z";
        
        // Act
        const result = detectAccountCompromise(events, {
                threshold: 5,
                windowSeconds: 60
        })

        //Assert
        expect(result.alerts.length).toBe(1)
        expect(result.alerts[0].failedAttempts).toBe(5)
        expect(result.alerts[0].endTime).toBe("2026-12-06T21:11:01.000Z")
        expect(result.skippedEvents.size).toBe(0)

        

    });

    it.each([
    ["username", "john"],
    ["hostname", "server2"],
    ["sourceIp", "192.168.1.200"]
        ] as const)("should isolate different %s values", (field, value) => {

            // Arrange
            events[events.length - 1][field] = value;

            // Act
            const result = detectAccountCompromise(events, {
                threshold: 5,
                windowSeconds: 60
            });

            // Assert
            expect(result.alerts.length).toBe(0);
            expect(result.skippedEvents.size).toBe(0);
        });

    it("should not detect compromise without successful authentication", () => {

        // Arrange
        events.pop();

        // Act
        const result = detectAccountCompromise(events, {
            threshold: 5,
            windowSeconds: 60
        });

        // Assert
        expect(result.alerts.length).toBe(0);
        expect(result.skippedEvents.size).toBe(0);
    });




    it("should not reuse failed attempts after successful authentication", () => {

    // Arrange
    events.push({
        ...events[events.length - 1],
        timestamp: "2026-12-06T21:10:30Z"
    });

    // Act
    const result = detectAccountCompromise(events, {
        threshold: 5,
        windowSeconds: 60
    });

    // Assert
    expect(result.alerts.length).toBe(1);
    expect(result.alerts[0].failedAttempts).toBe(5);
    expect(result.alerts[0].endTime).toBe(
        "2026-12-06T21:10:25.000Z"
    );
    expect(result.skippedEvents.size).toBe(0);
    });




    it("should track events with missing and invalid timestamps", () => {

    // Arrange
    delete events[0].timestamp;
    events[1].timestamp = "invalid-timestamp";

    // Act
    const result = detectAccountCompromise(events, {
        threshold: 5,
        windowSeconds: 60
    });

    // Assert
    expect(result.alerts.length).toBe(0);
    expect(result.skippedEvents.size).toBe(2);
    expect(result.skippedEvents.has(events[0])).toBe(true);
    expect(result.skippedEvents.has(events[1])).toBe(true);
    });



    it("should detect compromise when events are out of order", () => {

    // Arrange
    events.reverse();

    // Act
    const result = detectAccountCompromise(events, {
        threshold: 5,
        windowSeconds: 60
    });

    // Assert
    expect(result.alerts.length).toBe(1);
    expect(result.alerts[0].failedAttempts).toBe(5);
    expect(result.alerts[0].startTime).toBe(
        "2026-12-06T21:10:01.000Z"
    );
    expect(result.alerts[0].endTime).toBe(
        "2026-12-06T21:10:25.000Z"
    );
    expect(result.skippedEvents.size).toBe(0);
    });

    

    it.each([
        { threshold: 0, windowSeconds: 60 },
        { threshold: -1, windowSeconds: 60 },
        { threshold: 2.5, windowSeconds: 60 },
        { threshold: NaN, windowSeconds: 60 },
        { threshold: Infinity, windowSeconds: 60 },
        { threshold: 5, windowSeconds: 0 },
        { threshold: 5, windowSeconds: -60 },
        { threshold: 5, windowSeconds: NaN },
        { threshold: 5, windowSeconds: Infinity }
    ])("should reject invalid configuration %j", (config) => {

        expect(() => {
            detectAccountCompromise(events, config);
        }).toThrow(RangeError);

    });

});