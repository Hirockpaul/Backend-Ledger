const express = require('express')
const accountController = require('../controllers/account.controller')


const router = express.Router()



/**
 * post /api/accounts - Create a new account
 */


router.post("/", accountController.createAccountController) 

/*
    * get /api/accounts - Get all accounts for the authenticated user
*/

router.get("/", accountController.getAllAccountsController)

/**
 * get/api/account/balance/accountId - Get account balance for a specific account
 */
router.get("/balance/:accountId", accountController.getAccountBalanceController)


module.exports = router
