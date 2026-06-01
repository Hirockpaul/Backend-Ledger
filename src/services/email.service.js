const nodeMailer = require("nodemailer");
const EmailLog = require("../models/emailLog.model");

const transporter = nodeMailer.createTransport({
    service: "gmail",
    auth: {
        
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    },
});

// verify connection configuration
transporter.verify((error, success) => {
    if (error) {
        console.log("Error connecting to email server:", error);
    } else {
        console.log("Email is ready to take our messages");
    }
});

// function to send email
const sendEmail = async (to, subject, text, html) => {
    try {
        const info = await transporter.sendMail({
            from: `"Backend Ledger" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            text,
            html,
        });

        console.log("Message sent:", info.messageId);
        return {
            success: true,
            messageId: info.messageId,
        };
    } catch (error) {
        console.error("Error sending email:", error);
        return {
            success: false,
            error: error.message,
        };
    }
};

async function createEmailLog({
  user,
  email,
  type,
  subject,
  status = "SENT",
  errorMessage = null,
}) {
  try {
    await EmailLog.create({
      user,
      email,
      type,
      subject,
      status,
      errorMessage,
    });
  } catch (error) {
    console.error("Email Log Error:", error.message);
  }
}

// registration email
const sendRegistrationEmail = async (userEmail, name, userId) => {
    const subject = "Welcome to Backend Ledger!";

    const text = `Hello ${name},

Thank you for registering at Backend Ledger!
We're excited to have you on board.

Best regards,
The Backend Ledger Team`;

    const html = `
        <p>Hello ${name},</p>

        <p>
            Thank you for registering at Backend Ledger!
            We're excited to have you on board.
        </p>

        <p>
            Best regards,<br>
            The Backend Ledger Team
        </p>
    `;
    try {
        const result = await sendEmail(
            userEmail,
            subject,
            text,
            html
        );

        await createEmailLog({
            user: userId,
            email: userEmail,
            type: "WELCOME_EMAIL",
            subject,
            status: result.success ? "SENT" : "FAILED",
            errorMessage: result.success ? null : result.error,
        });

        return result;

    } catch (error) {

        await createEmailLog({
            user: userId,
            email: userEmail,
            type: "WELCOME_EMAIL",
            subject,
            status: "FAILED",
            errorMessage: error.message,
        });

        throw error;
    }
};


async function sendTransactionEmail(userEmail, name, amount, toAccount) {
    const subject = "Transaction Confirmation";

    const text = `Hello ${name},

Your transaction of ₹ ${amount} to account ${toAccount} has been processed successfully.

Best regards,
The Backend Ledger Team`;

    const html = `
        <p>Hello ${name},</p>

        <p>
            Your transaction of ₹ ${amount} to account ${toAccount} has been processed successfully.
        </p>

        <p>
            Best regards,<br>
            The Backend Ledger Team
        </p>
    `;

    return sendEmail(userEmail, subject, text, html);
}


async function sendTransactionFailedEmail(userEmail, name, amount, toAccount) {
    const subject = "Transaction Failed";

    const text = `Hello ${name},

We regret to inform you that your transaction of ₹ ${amount} to account ${toAccount} has failed. Please try again later or contact support for assistance.

Best regards,
The Backend Ledger Team`;

    const html = `
        <p>Hello ${name},</p>

        <p>
            We regret to inform you that your transaction of ₹ ${amount} to account ${toAccount} has failed. Please try again later or contact support for assistance.
        </p>

        <p>
            Best regards,<br>
            The Backend Ledger Team
        </p>
    `;

    return sendEmail(userEmail, subject, text, html);
}

async function sendLowBalanceEmail(userEmail, name, balance) {
    const subject = "Low Balance Alert";

    const text = `Hello ${name},

Your account balance is low: ₹ ${balance}. Please consider adding funds to avoid any transaction issues.

Best regards,
The Backend Ledger Team`;

    const html = `
        <p>Hello ${name},</p>

        <p>
            Your account balance is low: ₹ ${balance}. Please consider adding funds to avoid any transaction issues.
        </p>

        <p>
            Best regards,<br>
            The Backend Ledger Team
        </p>
    `;

    return sendEmail(userEmail, subject, text, html);
}

module.exports = {
    sendEmail,
    sendRegistrationEmail,
    sendTransactionEmail,
    sendTransactionFailedEmail,
    sendLowBalanceEmail,
    createEmailLog,
    
};
