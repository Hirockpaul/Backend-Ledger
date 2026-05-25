const userModel = require('../models/user.model')
const jwt = require('jsonwebtoken')
const tokenBlacklistModel = require('../models/BlackList.model')



async function authMiddleware(req, res, next) {

    const token = req.cookies.token || req.headers.authorization?.split(' ')[1]
    
    if (!token) {
        return res.status(401).json({
            message:  "Unauthorized access, token is missing",
            
        })
    }

    const isBlacklisted = await tokenBlacklistModel.findOne({ token})

    if (isBlacklisted) {
        return res.status(401).json({
            message: "Unauthorized access, token is blacklisted",
            
        })
    }

    try {

       const decoded = jwt.verify(token, process.env.JWT_SECRET)

       const user = await userModel.findById(decoded.userId)

       if (!user) {
        return res.status(401).json({
            message: "Unauthorized access, user not found",
        })
       }

       req.user = user

      return next()

} catch (error) {
    return res.status(401).json({
            message: "Unauthorized access, token is invalid",

    })
}
}

module.exports = {
    authMiddleware
}
