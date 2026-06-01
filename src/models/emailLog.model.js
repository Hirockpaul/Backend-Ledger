const mongoose = require("mongoose");

const emailLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    email: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: [
        "WELCOME_EMAIL",
        "TRANSACTION_EMAIL",
        "ADMIN_ALERT",
        "PASSWORD_RESET"
      ],
      required: true,
    },

    subject: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["SENT", "FAILED"],
      default: "SENT",
    },

    errorMessage: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "EmailLog",
  emailLogSchema
);