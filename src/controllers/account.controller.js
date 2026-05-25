const accountModel = require('../models/account.model')
const mongoose = require('mongoose')


async function createAccountController(req, res) {

    const user = req.user;

    if (!user) {
        return res.status(401).json({
            message: 'Unauthorized access, user is missing',
        })
    }

    const account = await accountModel.create({
        user: user._id,
        
    })
    res.status(201).json({
        account
    })
}

async function getAllAccountsController(req, res) {
    
    const accounts = await accountModel.find({ user: req.user._id })

    res  .status(200).json({
        accounts
    })
}

async function getAccountBalanceController(req, res) {
    const {accountId} = req.params

    if (!mongoose.Types.ObjectId.isValid(accountId)) {
        return res.status(400).json({
            message: 'Invalid account id'
        })
    }

    const account = await accountModel.findOne({
        _id: accountId,
        user: req.user._id
    })

    if (!account) {
        return res.status(404).json({
            message: 'Account not found'
        })
    }

   const balance = await account.getBalance()
    res.status(200).json({  
        accountId: account._id,
        balance
    })

}


module.exports = {
    createAccountController, 
    getAllAccountsController, 
    getAccountBalanceController
}
