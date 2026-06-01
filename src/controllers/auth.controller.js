const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');
const emailService = require('../services/email.service');
const tokenBlacklistModel = require('../models/BlackList.model');
const auditService = require('../services/audit.service');

async function userRegisterController(req, res) {
    const { name, password } = req.body
    const email = req.body.email?.trim().toLowerCase()

    if (!name || !email || !password) {
        return res.status(400).json({
            message: "Name, email and password are required",
            status: "failed"
        })
    }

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


const token = jwt.sign(
    {
        userId: user._id,
        role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: '3d' }
)

const emailResult = await emailService.sendRegistrationEmail(user.email, user.name, user._id)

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
    const email = req.body.email?.trim().toLowerCase()
    const { password } = req.body

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required",
            status: "failed"
        })
    }

    const user = await userModel.findOne({ email }).select("+password")

    if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({
            message: "Invalid email or password",
            status: "failed"
        })
    }

    const token = jwt.sign(
        {
            userId: user._id,
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: '3d' }
    )

    res.cookie("token", token, {
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production",
        maxAge: 3 * 24 * 60 * 60 * 1000
    })

    await auditService.createAuditLog({
        user: user._id,
        action: "USER_LOGIN",
        ipAddress: req.headers["x-forwarded-for"] || req.socket.remoteAddress,
        deviceInfo: req.headers["user-agent"],
    })

    return res.status(200).json({
        message: "User logged in successfully",
        status: "success",
        user: {
            _id: user._id,
            email: user.email,
            name: user.name,
            role: user.role
        },
        token
    })
}

/**
 * -userLogoutController
 * Post /api/auth/logout
 */

async function userLogoutController(req, res) {
    const token =
        req.cookies.token ||
        req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(200).json({
            message: "User logged out successfully"
        });
    }

    const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
    );

    const ipAddress =
        req.headers["x-forwarded-for"] ||
        req.socket.remoteAddress;

    const deviceInfo =
        req.headers["user-agent"];

    await auditService.createAuditLog({
        user: decoded.userId,
        action: "USER_LOGOUT",
        ipAddress,
        deviceInfo,
    });

    res.clearCookie("token");

    await tokenBlacklistModel.create({
        token,
    });

    res.status(200).json({
        message: "User logged out successfully"
    });
}


module.exports = {
    userRegisterController,
    userLoginController,
    userLogoutController
}

