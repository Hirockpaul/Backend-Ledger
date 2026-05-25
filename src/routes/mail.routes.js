const express = require('express')
const mailController = require('../controllers/mail.controller')

const router = express.Router()

/**
 * POST /api/mail/send - Send an email
 */
router.post('/send', mailController.sendMailController)

module.exports = router
