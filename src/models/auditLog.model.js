const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",

            required: true,

            index: true,
        },

        action: {
            type: String,

            required: true,
        },

        ipAddress: {
            type: String,
        },

        deviceInfo: {
            type: String,
        },

        metadata: {
            type: Object,
            default: {},
        },
    },
    {
        timestamps: true,
    }
);

const auditLogModel = mongoose.model(
    "AuditLog",
    auditLogSchema
);

module.exports = auditLogModel;