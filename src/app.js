const express = require('express')
const cookieParser = require('cookie-parser')
const app = express()
const swaggerUi = require("swagger-ui-express");




app.use(cookieParser())
app.use(express.json())


/**
 * Routes required
 */
const authRoutes = require('./routes/auth.routes')  
const accountRoutes = require('./routes/account.routes')
const transactionRoutes = require('./routes/transaction.routes')
const mailRoutes = require('./routes/mail.routes')
const adminRoutes = require('./routes/admin.routes')
const { authMiddleware } = require('./middleware/auth.middleware')
const swaggerSpec = require("./config/swagger");
  
/*
    * Use Routes
*/
 app.use('/api/auth', authRoutes)
 app.use('/api/accounts',authMiddleware, accountRoutes)
 app.use('/api/transactions', authMiddleware, transactionRoutes)
 app.use('/api/mail', authMiddleware, mailRoutes)
 app.use('/api/admin', adminRoutes)
 app.use("/api-docs",swaggerUi.serve, swaggerUi.setup(swaggerSpec)
);

module.exports = app
