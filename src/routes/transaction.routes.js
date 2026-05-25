const { Router } = require("express");

const transactionController = require("../controllers/transaction.controller");

const transactionRouter = Router();



/*
        * POST /api/transactions/system/initial-funds - fund account
        *Create initial system transaction to fund the system account with initial balance
        */
transactionRouter.post("/system/initial-funds",
    transactionController.createInitialFundsTransaction

);
/*
    * POST /api/transactions/transfer - Create a new transaction (transfer funds)
 */

transactionRouter.post(
    "/",
    transactionController.createTransaction

    
);




module.exports = transactionRouter;
