const emailService = require('../services/email.service')

async function sendMailController(req, res) {
    const { to, subject, text, html } = req.body

    if (!to || !subject || (!text && !html)) {
        return res.status(400).json({
            message: 'Missing required fields: to, subject, and text or html',
        })
    }

    const emailResult = await emailService.sendEmail(to, subject, text, html)

    if (!emailResult.success) {
        return res.status(500).json({
            message: 'Email failed to send',
            email: emailResult,
        })
    }

    res.status(200).json({
        message: 'Email sent successfully',
        email: emailResult,
    })
}

module.exports = {
    sendMailController,
}
