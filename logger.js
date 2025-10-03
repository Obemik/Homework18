// === LOGGER (система логування) ===
class Logger {
    constructor() {
        this.logs = [];
    }

    log(action, details) {
        const entry = {
            timestamp: new Date().toISOString(),
            action,
            details
        };
        this.logs.push(entry);
        console.log(`[LOG] ${action}:`, details);
    }

    getLogs() {
        return this.logs;
    }
}