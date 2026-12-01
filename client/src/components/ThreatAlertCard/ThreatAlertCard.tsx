import type { BruteForceAlert } from "../../types/BruteForceAlert";
import "./ThreatAlertCard.css";

export interface ThreatAlertCardProps {
    alert: BruteForceAlert
}

function ThreatAlertCard({alert}: ThreatAlertCardProps) {


    return (
    <article className="threat-alert-card">
        <h3 className="threat-alert-title">SSH Brute-Force Detected</h3>
        <div className="threat-alert-details">
        <div className="threat-alert-field">
            <span>Source IP</span>
            <strong>{alert.sourceIp}</strong>
        </div>

        <div className="threat-alert-field">
            <span>Failed Attempts</span>
            <strong className="threat-alert-attempts">
                {alert.failedAttempts}
            </strong>
        </div>

        <div className="threat-alert-field">
            <span>Start Time (UTC)</span>
            <strong>{alert.startTime}</strong>
        </div>

        <div className="threat-alert-field">
            <span>End Time (UTC)</span>
            <strong>{alert.endTime}</strong>
        </div>
    </div>
    </article>
    )

}

export default ThreatAlertCard;