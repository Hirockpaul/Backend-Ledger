const userModel = require('../models/user.model')
const jwt = require('jsonwebtoken')
const emailService = require('../services/email.service')
const tokenBlacklistModel = require('../models/BlackList.model')

async function userRegisterController(req, res) {
    const { name, password } = req.body
    const email = req.body.email?.trim().toLowerCase()

    const isExits = await userModel.findOne({
        email: email
    })
    if (isExits) {
        return res.status(400).json({ 
            
            message: "Email already exists",
            status: "failed"
        })
    }

    const user = await userModel.create({
        email,
        name,
        password
    })


const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '3d' })
res.cookie("token", token) 

const emailResult = await emailService.sendRegistrationEmail(user.email, user.name)

res.status(201).json({
    user: {
        _id: user._id,
        email: user.email,
        name: user.name
    },
    token,
    email: emailResult
})

}

/**
 * -userLoginController
 * Post /api/auth/login
 */

async function userLoginController(req, res) {
    const { password } = req.body
    const email = req.body.email?.trim().toLowerCase()

    const user = await userModel.findOne({ email }).select('+password')

    if (!user) {
        return res.status(401).json({
            message: "Invalid email or password",
            
        })
    }

    const isValidPassword = await user.comparePassword(password)

    if (!isValidPassword) {
        return res.status(401).json({
            message: "Invalid email or password",
            
        })
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '3d' })
    res.cookie("token", token)

    res.status(200).json({
        user: {
            _id: user._id,
            email: user.email,
            name: user.name
        },
        token
    })
}

/**
 * -userLogoutController
 * Post /api/auth/logout
 */

async function userLogoutController(req, res) {
    const token = req.cookies.token || req.headers.authorization?.split(' ')[1]
    
    if (!token) {
        return res.status(200).json({
            message: "User logged out successfully"
        })
    }

    res.clearCookie("token")

    await tokenBlacklistModel.create({
        token: token,
    })

    res.status(200).json({
        message: "User logged out successfully"

    })
}


module.exports = {
    userRegisterController,
    userLoginController,
    userLogoutController
}
