const express = require('express');
const authController = require('../controllers/auth.controller')    
const { authMiddleware } = require('../middleware/auth.middleware')


const router = express.Router()



router.post("/register", authController.userRegisterController)

/* POST /api/auth/login - User login */
router.post("/login", authController.userLoginController) 

/**
 * POST /api/auth/logout - User logout
 */
router.post("/logout", authMiddleware, authController.userLogoutController)
 


module.exports = router
