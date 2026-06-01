const mongoose = require("mongoose");
const Transaction = require("../models/transaction.model");
const Ledger = require("../models/ledger.model");
const User = require("../models/user.model");
const auditService = require("../services/audit.service");

async function getAllUsers(req, res) {
    const users = await User.find()
        .select("-password -systemRole")
        .sort({ createdAt: -1 });

    return res.status(200).json({ users });
}

async function getAllTransactions(req, res) {
    const transactions = await Transaction.find()
        .populate("fromAccount")
        .populate("toAccount")
        .sort({ createdAt: -1 });

    return res.status(200).json({ transactions });
}

async function reverseTransaction(req, res) {
    const { transactionId } = req.params;

    const originalTransaction =
        await Transaction.findById(transactionId);

    if (!originalTransaction) {
        return res.status(404).json({
            message: "Transaction not found"
        });
    }

    if (originalTransaction.status === "REVERSED") {
        return res.status(400).json({
            message: "Transaction already reversed"
        });
    }

    if (originalTransaction.status !== "COMPLETED") {
        return res.status(400).json({
            message:
                "Only completed transactions can be reversed"
        });
    }

    const session = await mongoose.startSession();

    try {
        session.startTransaction();

        const reversalTransaction =
            (await Transaction.create(
                [{
                    fromAccount:
                        originalTransaction.toAccount,

                    toAccount:
                        originalTransaction.fromAccount,

                    amount:
                        originalTransaction.amount,

                    idempotencyKey:
                        `REV-${originalTransaction._id}`,

                    status: "COMPLETED"
                }],
                { session }
            ))[0];

        await Ledger.create(
            [{
                account:
                    originalTransaction.toAccount,

                amount:
                    originalTransaction.amount,

                transaction:
                    reversalTransaction._id,

                type: "DEBIT"
            }],
            { session }
        );

        await Ledger.create(
            [{
                account:
                    originalTransaction.fromAccount,

                amount:
                    originalTransaction.amount,

                transaction:
                    reversalTransaction._id,

                type: "CREDIT"
            }],
            { session }
        );

        originalTransaction.status =
            "REVERSED";

        await originalTransaction.save({
            session
        });

        await session.commitTransaction();

        await auditService.createAuditLog({
            user: req.user._id,

            action: "TRANSACTION_REVERSE",

            ipAddress:
                req.headers["x-forwarded-for"] ||
                req.socket.remoteAddress,

            deviceInfo:
                req.headers["user-agent"],

            metadata: {
                originalTransaction:
                    originalTransaction._id,

                reversalTransaction:
                    reversalTransaction._id,

                amount:
                    originalTransaction.amount
            }
        });

        return res.status(200).json({
            message:
                "Transaction reversed successfully",

            reversalTransaction
        });

    } catch (error) {

        console.error(error);

        await session.abortTransaction();

        return res.status(500).json({
            message:
                "Failed to reverse transaction"
        });

    } finally {

        session.endSession();
    }
}

module.exports = {
    getAllUsers,
    getAllTransactions,
    reverseTransaction
};
