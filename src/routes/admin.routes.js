const { Router } = require("express");

const { authMiddleware } = require("../middleware/auth.middleware");
const authorizeRoles = require("../middleware/role.middleware");

const adminController = require("../controllers/admin.controller");

const router = Router();

router.get(
    "/users",
    authMiddleware,
    authorizeRoles("ADMIN"),
    adminController.getAllUsers
);

router.get(
    "/transactions",
    authMiddleware,
    authorizeRoles("ADMIN", "SUPPORT"),
    adminController.getAllTransactions
);
router.post(
    "/transactions/:transactionId/reverse",
    authMiddleware,
    authorizeRoles("ADMIN"),
    adminController.reverseTransaction
);

module.exports = router;
