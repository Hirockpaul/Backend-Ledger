const AuditLog = require("../models/auditLog.model");

async function createAuditLog({
    user,
    action,
    ipAddress,
    deviceInfo,
    metadata = {},
}) {
    try {
        await AuditLog.create({
            user,
            action,
            ipAddress,
            deviceInfo,
            metadata,
        });
    } catch (error) {
        console.error("Audit Log Error:", error.message);
    }
}

module.exports = {
    createAuditLog,
};
