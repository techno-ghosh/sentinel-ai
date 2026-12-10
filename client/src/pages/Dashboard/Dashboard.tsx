import LogFileUpload from "../../components/LogFileUpload/LogFileUpload";
import { useState } from "react";
import type { SSHLogEvent } from "../../types/SSHLogEvent";
import { SSHEventCard } from "../../components/SSHEventCard/SSHEventCard";
import { SSHEventMobileCard } from "../../components/SSHEventMobileCard/SSHEventMobileCard";
import "./Dashboard.css";
import { SecurityLogFilters } from "../../components/SecurityLogFilters/SecurityLogFilters";
import type { SSHEventTypeFilter } from "../../types/SSHEventTypeFilter";
import type { LogUploadResponse } from "../../types/LogUploadResponse";
import ThreatAlertCard from "../../components/ThreatAlertCard/ThreatAlertCard";
import type { ThreatAlert } from "../../types/ThreatAlert";

function Dashboard() {

  
    const [sshEvents, setSSHEvents] = useState<SSHLogEvent[]>([]);
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [eventTypeFilter, setEventTypeFilter] = useState<SSHEventTypeFilter>("ALL");

    const [alerts, setAlerts] = useState<ThreatAlert[]>([]);
    const [skippedTimeStamps, setSkippedTimestamps] = useState<number>(0);
    const [hasAnalysed, setHasAnalysed] = useState<boolean>(false);

    function handleUploadSuccess(response: LogUploadResponse<SSHLogEvent>) {
        setSSHEvents(response.events);
        setAlerts(response.alerts)
        setSkippedTimestamps(response.skippedTimestamps)
        setHasAnalysed(true);
    }

    function handleResetFilters() {
        setSearchQuery("");
        setEventTypeFilter("ALL");
    }

    const normalizedSearchQuery = searchQuery.trim().toLowerCase();
    const filteredEvents = sshEvents.filter((event)=> {
        const matchesEventType = eventTypeFilter === "ALL" || eventTypeFilter === event.eventType
        const matchesSearch = (event.sourceIp ?? "").toLowerCase().includes(normalizedSearchQuery) || (event.username ?? "").toLowerCase().includes(normalizedSearchQuery);
        return matchesEventType && matchesSearch;
    })

    return(
        <main className="dashboard">
            <h1>Sentinel AI Dashboard</h1>
            <p>Security Event Monitoring</p>
            <section className="log-list">

                    <LogFileUpload  onUploadSuccess={handleUploadSuccess} />
            </section>
            <section className="threat-alerts-panel">
                <h2>Detected Threats</h2>
                { (!hasAnalysed && alerts.length === 0) && (<p> Upload a log file to begin threat analysis. </p>)  }
                { (hasAnalysed && alerts.length === 0) && (<p> No threats detected in analyzed events. </p>)  }
                { (hasAnalysed && alerts.length > 0) && (
                    <p>Total threats detected: {alerts.length}</p>
                    )}
                { skippedTimeStamps > 0 && (<p> { skippedTimeStamps } failed authentication events were excluded from threat detection due to missing or invalid timestamp information </p>) }
                
                { alerts.map((alert) => <ThreatAlertCard 
                                            alert = {alert} 
                                            key={ 
                                                alert.alertType === "SSH_BRUTE_FORCE" ? 
                                                `${alert.alertType}-${alert.sourceIp}-${alert.startTime}-${alert.endTime}` : 
                                                `${alert.alertType}-${alert.sourceIp}-${alert.startTime}-${alert.endTime}-${alert.username}-${alert.hostname}` 
                                                }
                                        />) }
            </section>
            <section className="security-logs-panel">
                <h2>Recent Security Logs</h2>
                <SecurityLogFilters 
                    searchQuery={searchQuery} 
                    onSearchChange={setSearchQuery}  
                    eventTypeFilter={eventTypeFilter}
                    onEventTypeFilterChange={setEventTypeFilter}
                    onResetFilters={handleResetFilters}
                    />
                { sshEvents.length === 0 && <p>No security logs uploaded yet. Upload a .log or .txt file to begin.</p>  }
                { (sshEvents.length > 0 && filteredEvents.length === 0) && (<p>No Logs to show.</p>) }
                <div className="security-logs-table-wrapper">
                <table className="security-logs-table">
                    <thead>
                        <tr>
                            <th>Timestamp</th>
                            <th>Event Type</th>
                            <th>Source IP</th>
                            <th>Username</th>
                            <th>Hostname</th>
                            <th>Result</th>
                        </tr>
                    </thead>
                    <tbody>
                        { filteredEvents.map((event,index) => (
                            <SSHEventCard 
                                    key={index} 
                                    event={event}/>
                            ))}
                    </tbody>
                </table>
                </div>
                <div className="security-logs-mobile">
                    {
                        filteredEvents.map((event,index) =>(
                            <SSHEventMobileCard event={event} key={index}/>
                        ))
                    }
                </div>


                
            </section>
            
        </main>
       
    );
}

export default Dashboard;