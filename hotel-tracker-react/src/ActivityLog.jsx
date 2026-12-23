const apiOrigin = import.meta.env.PROD ? "" : "http://127.0.0.1:5000";
import { useEffect, useState } from "react";

function ActivityLog() {
    const [logs, setLogs] = useState("");
    const [loading, setLoading] = useState(false);

    const loadLogs = async () => {
        try {
            setLoading(true);
            const response = await fetch(apiOrigin + "/api/activity");
            const data = await response.json();
            setLogs(data.content || "");
        } catch (error) {
            console.error("Error loading activity log:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadLogs();
    }, []);

    const logEntries = logs
        ? logs.split("\n").filter((line) => line.trim() !== "")
        : [];

    return (
        <section className="activity-page">
            <div className="activity-heading">
                <div>
                    <span className="section-eyebrow">SYSTEM MONITOR</span>
                    <h2>Activity Log</h2>
                    <p>Monitor customer registrations, payments and system activity.</p>
                </div>

                <button
                    className="refresh-button"
                    onClick={loadLogs}
                    disabled={loading}
                >
                    ↻ {loading ? "Refreshing..." : "Refresh Log"}
                </button>
            </div>

            <div className="activity-stats">
                <div className="activity-stat">
                    <div className="stat-icon">◷</div>
                    <div>
                        <span className="stat-label">TOTAL ACTIVITIES</span>
                        <strong>{logEntries.length}</strong>
                    </div>
                </div>

                <div className="activity-stat">
                    <div className="stat-icon">✓</div>
                    <div>
                        <span className="stat-label">SYSTEM STATUS</span>
                        <strong className="status-online">ONLINE</strong>
                    </div>
                </div>

                <div className="activity-stat">
                    <div className="stat-icon">FS</div>
                    <div>
                        <span className="stat-label">STORAGE</span>
                        <strong>FILE SYSTEM</strong>
                    </div>
                </div>
            </div>

            <div className="activity-panel">
                <div className="panel-header">
                    <div>
                        <h3>Recent Activity</h3>
                        <span>Server activity history</span>
                    </div>

                    <div className="live-indicator">
                        <span></span>
                        LIVE
                    </div>
                </div>

                <div className="timeline">
                    {logEntries.length === 0 ? (
                        <div className="activity-empty">
                            <div className="empty-circle">—</div>
                            <h3>No activity recorded</h3>
                            <p>
                                Customer registrations and payments will appear here.
                            </p>
                        </div>
                    ) : (
                        logEntries
                            .slice()
                            .reverse()
                            .map((entry, index) => (
                                <div className="timeline-item" key={index}>
                                    <div className="timeline-line">
                                        <div className="timeline-dot"></div>
                                    </div>

                                    <div className="timeline-content">
                                        <div className="activity-number">
                                            {String(index + 1).padStart(2, "0")}
                                        </div>
                                        <p>{entry}</p>
                                    </div>
                                </div>
                            ))
                    )}
                </div>
            </div>

            <div className="storage-section">
                <span className="section-eyebrow">BACKEND STORAGE</span>
                <h3>File System</h3>
                <p className="storage-description">
                    Activity data is persisted using the Node.js File System module.
                </p>

                <div className="storage-grid">
                    <div className="storage-card">
                        <div className="storage-card-top">
                            <div className="file-icon">LOG</div>
                            <span className="storage-status">ACTIVE</span>
                        </div>
                        <span className="storage-label">LOG FILE</span>
                        <strong>activity.log</strong>
                        <small>Server activity history</small>
                    </div>

                    <div className="storage-card">
                        <div className="storage-card-top">
                            <div className="file-icon">FS</div>
                            <span className="storage-status">WRITE</span>
                        </div>
                        <span className="storage-label">OPERATION</span>
                        <strong>fs.appendFile()</strong>
                        <small>Appends new activity entries</small>
                    </div>

                    <div className="storage-card">
                        <div className="storage-card-top">
                            <div className="file-icon">JS</div>
                            <span className="storage-status">RUNNING</span>
                        </div>
                        <span className="storage-label">SERVER</span>
                        <strong>Node.js + Express</strong>
                        <small>Backend file operations</small>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default ActivityLog;