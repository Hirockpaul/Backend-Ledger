const transactionModel = require('../models/transaction.model')
const LedgerModel = require('../models/ledger.model')
const AccountModel = require('../models/account.model')
const emailService = require('../services/email.service')
const users = require('../models/user.model')
const mongoose = require('mongoose')
const auditService = require("../services/audit.service"
);

/**
 * create a new transaction
 * 1. validate the request body
 * validate idempotency key
 * check account status
 * drive sender balance from ledger
 * create transaction with status pending
 * create debit ledger entry for sender
 * create credit ledger entry for receiver
 * mark transaction as completed
 * comit mongoose transaction
 * send email notification to sender and receiver
 */


async function createTransaction(req, res) {
    /**
     * 1. validate the request body
     */

    const { fromAccount, toAccount, amount, idempotencyKey } = req.body
    const transactionAmount = Number(amount)

    if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            message: 'Missing required fields: fromAccount, toAccount, amount, idempotencyKey',
        })
    }

    if (!Number.isFinite(transactionAmount) || transactionAmount <= 0) {
        return res.status(400).json({
            message: 'Amount must be greater than 0',
        })
    }

    if (!mongoose.Types.ObjectId.isValid(fromAccount) || !mongoose.Types.ObjectId.isValid(toAccount)) {
        return res.status(400).json({
            message: 'Invalid account id',
        })
    }

    const fromUserAccount = await AccountModel.findById(fromAccount)

    const toUserAccount = await AccountModel.findById(toAccount)

    if (!fromUserAccount || !toUserAccount) {
        return res.status(404).json({
            message: 'One or both accounts not found',
        })
    }

    if (fromUserAccount.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({
            message: 'You can only transfer from your own account',
        })
    }

    /**
     * validate idempotency key
     */

    const isTransactionAlreadyExists = await transactionModel.findOne({
        idempotencyKey: idempotencyKey,
    })

    if (isTransactionAlreadyExists) {
        if (isTransactionAlreadyExists.status === 'COMPLETED') {
            return res.status(200).json({
                message: 'Transaction already processed',
                transaction: isTransactionAlreadyExists,
            })
        }
        if (isTransactionAlreadyExists.status === 'PENDING') {
            return res.status(202).json({
                message: 'Transaction is still pending',
                transaction: isTransactionAlreadyExists,
            })
        }
        if (isTransactionAlreadyExists.status === 'FAILED') {
            return res.status(500).json({
                message: 'Previous transaction attempt failed, please try again',
            })
        }
        if (isTransactionAlreadyExists.status === 'REVERSED') {
            return res.status(500).json({
                message: 'Previous transaction attempt was reversed, please try again',
            })
        }
}
/**
 * check account status
 */
    if (fromUserAccount.status !== 'ACTIVE' || toUserAccount.status !== 'ACTIVE') {
        return res.status(400).json({
            message: 'Both accounts must be active to process the transaction',
        })
    }

    /**
 * drive sender balance from ledger
 */
   const balanceData = await fromUserAccount.getBalance()

   if(balanceData < transactionAmount) {
    return res.status(400).json({
        message: `Insufficient balance is ${balanceData}. Required amount is ${transactionAmount}`
    })
   }
   let transaction
   const session = await mongoose.startSession()

   try {


   /**
    * create transaction with status pending
    */
    
    session.startTransaction()

     transaction = (await transactionModel.create([{
        fromAccount,
        toAccount,
        amount: transactionAmount,
        idempotencyKey,
        status: 'PENDING'
    }], { session }))[0]

    await LedgerModel.create([{
        account: fromAccount,
        amount: transactionAmount,
        transaction: transaction._id,
        type: 'DEBIT'
    }], { session })

    await LedgerModel.create([{
        account: toAccount,
        amount: transactionAmount,
        transaction: transaction._id,
        type: 'CREDIT'
    }], { session })

    await transactionModel.findByIdAndUpdate(
       transaction._id,
       { status: 'COMPLETED' },
       { session }
    )
    transaction.status = 'COMPLETED'

    await session.commitTransaction()
} catch (error) {
    await session.abortTransaction()
    
    return res.status(400).json({
            message: 'Transaction failed, please try again',
    })
} finally {
    session.endSession()
}


    /*
        * send email notification to sender and receiver
     */

    const emailResult = await emailService.sendTransactionEmail(req.user.email, req.user.name, transactionAmount, toAccount)

    return res.status(201).json({
        message: 'Transaction completed successfully',
        transaction: transaction,
        email: emailResult
    })


}

async function createInitialFundsTransaction(req, res) 
{
    console.log('Creating initial funds transaction')
  const{toAccount, amount, idempotencyKey} = req.body
  const transactionAmount = Number(amount)
  
  if (!toAccount || !amount || !idempotencyKey) {
    return res.status(400).json({
      message: 'Missing required fields: toAccount, amount, idempotencyKey',
    })
  }

  if (!Number.isFinite(transactionAmount) || transactionAmount <= 0) {
    return res.status(400).json({
      message: 'Amount must be greater than 0',
    })
  }

  if (!mongoose.Types.ObjectId.isValid(toAccount)) {
    return res.status(400).json({
      message: 'Invalid account id',
    })
  }

  const toUserAccount = await AccountModel.findById(toAccount)
  
  
 
  if (!toUserAccount) {
    return res.status(404).json({
      message: 'Receiver account not found',
    })
  }

  const userDetails = await users.findById(toUserAccount.user)
   if (!userDetails) {
    return res.status(404).json({
      message: 'User not found for the receiver account',
    })
  }
  console.log('User details for email:', userDetails)
  const isTransactionAlreadyExists = await transactionModel.findOne({
    idempotencyKey: idempotencyKey,
  })

  if (isTransactionAlreadyExists) {
    return res.status(200).json({
      message: 'Transaction already processed',
      transaction: isTransactionAlreadyExists,
    })
  }

    const session = await mongoose.startSession()

  try {
    session.startTransaction()

    const transaction = new transactionModel({
        fromAccount: toAccount,
        toAccount,
        amount: transactionAmount,
        idempotencyKey,
        status: 'PENDING'
    }) 

    await LedgerModel.create([{
        account: toAccount,
        amount: transactionAmount,
        transaction: transaction._id,
        type: 'CREDIT'
    }], { session })
    
    transaction.status = 'COMPLETED'
    await transaction.save({ session })

    await session.commitTransaction()

    const ipAddress =
    req.headers["x-forwarded-for"] ||
    req.socket.remoteAddress;

const deviceInfo =
    req.headers["user-agent"];

await auditService.createAuditLog({
    user: req.user._id,
    action: "MONEY_TRANSFER",
    ipAddress,
    deviceInfo,
    metadata: {
        fromAccount,
        toAccount,
        amount: transactionAmount,
        transactionId: transaction._id,
    },
});

    const emailResult = await emailService.sendTransactionEmail(userDetails.email, userDetails.name, transactionAmount, toAccount )    
    return res.status(201).json({
        message: 'Initial system transaction completed successfully',
        transaction
    })
  } catch (error) {
    console.error(error)

    await session.abortTransaction()

    return res.status(400).json({
        message: 'Transaction failed, please try again',
    })

  } finally {
    session.endSession()
  }
 
  

}

module.exports = {
    createTransaction,
    createInitialFundsTransaction
}
