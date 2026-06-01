const express = require('express');
const authController = require('../controllers/auth.controller')    
const { authMiddleware } = require('../middleware/auth.middleware')

const router = express.Router()

/**
 * POST /api/auth/logout - User logout
 */
router.post("/logout", authMiddleware, authController.userLogoutController)
 
/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Bad request
 */
router.post(
    "/register",
    authController.userRegisterController
);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login user
 *     tags:
 *       - Auth
 *     responses:
 *       200:
 *         description: Login successful
 */
router.post(
    "/login",
    authController.userLoginController
);

module.exports = router
