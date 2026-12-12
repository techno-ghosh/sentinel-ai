CREATE TABLE IF NOT EXISTS users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email VARCHAR(254) NOT NULL,
    password_hash TEXT NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
); 

CREATE UNIQUE INDEX users_email_lower_idx ON users (LOWER(email));

CREATE TABLE IF NOT EXISTS analysis_sessions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_size_bytes BIGINT NOT NULL CHECK (file_size_bytes >= 0),
    log_type VARCHAR(30) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    total_events INTEGER NOT NULL CHECK (total_events >= 0),
    total_alerts INTEGER NOT NULL CHECK (total_alerts >= 0),
    skipped_timestamps INTEGER NOT NULL CHECK (skipped_timestamps >= 0)
);

CREATE INDEX IF NOT EXISTS analysis_session_user_id ON analysis_sessions(user_id);

CREATE TABLE IF NOT EXISTS security_events (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    session_id BIGINT NOT NULL REFERENCES analysis_sessions(id) ON DELETE CASCADE,
    raw_log TEXT NOT NULL,
    event_type VARCHAR(50) NOT NULL CHECK (
        event_type IN (
            'SSH_LOGIN_FAILED',
            'SSH_LOGIN_SUCCESS',
            'UNKNOWN'
        )
    ),
    source_ip INET,
    username TEXT,
    raw_timestamp TEXT,
    normalized_timestamp TIMESTAMPTZ,
    source_port INTEGER CHECK (source_port BETWEEN 0 AND 65535),
    hostname TEXT,
    process_id INTEGER CHECK (process_id > 0),
    protocol TEXT
);

CREATE INDEX IF NOT EXISTS security_events_session_id_idx ON security_events(session_id);

CREATE TABLE IF NOT EXISTS threat_alerts (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    session_id BIGINT NOT NULL REFERENCES analysis_sessions(id) ON DELETE CASCADE,
    alert_type VARCHAR(50) NOT NULL CHECK (
        alert_type IN (
            'SSH_BRUTE_FORCE',
            'SSH_POTENTIAL_ACCOUNT_COMPROMISE'
        )
    ),
    severity VARCHAR(20) NOT NULL CHECK (
        severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')
    ),
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    source_ip INET NOT NULL,
    failed_attempts INTEGER NOT NULL CHECK (failed_attempts > 0),
    username TEXT,
    hostname TEXT,

    CHECK (end_time >= start_time),

    CHECK (
        alert_type <> 'SSH_POTENTIAL_ACCOUNT_COMPROMISE'
        OR (username IS NOT NULL AND hostname IS NOT NULL)
    )
);

CREATE INDEX IF NOT EXISTS threat_alerts_session_id_idx ON threat_alerts(session_id);