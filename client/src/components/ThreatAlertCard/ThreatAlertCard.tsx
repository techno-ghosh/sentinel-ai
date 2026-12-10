import type { ThreatAlert } from "../../types/ThreatAlert";
import "./ThreatAlertCard.css";

export interface ThreatAlertCardProps {
    alert: ThreatAlert
}

function ThreatAlertCard({alert}: ThreatAlertCardProps) {


    return (
    <article className="threat-alert-card">
        <h3 className="threat-alert-title">{ alert.alertType === "SSH_BRUTE_FORCE" ? "SSH Brute-Force Detected" : "Potential SSH Account Compromise"  }</h3>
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
        <div className="threat-alert-field">
            <span>Severity</span>
            <strong>{alert.severity}</strong>
        </div>
        {alert.alertType === "SSH_POTENTIAL_ACCOUNT_COMPROMISE" && (
            <>
            <div className="threat-alert-field">
                <span>Username</span>
                <strong>{alert.username}</strong>
            </div>
            <div className="threat-alert-field">
                <span>Hostname</span>
                <strong>{alert.hostname}</strong>
            </div>
            </>
        )}
    </div>
    </article>
    )

}

export default ThreatAlertCard;