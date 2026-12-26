const express = require("express");
const router = express.Router();

const orderController = require("../controllers/orderController");
const authMiddleware = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminOnly");

router.use(authMiddleware);

router.get("/customer/:userId", orderController.getCustomerOrders);
router.get("/publisher/pending", adminOnly, orderController.getPendingPublisherOrders);
router.post("/publisher", adminOnly, orderController.createPublisherOrder);
router.put("/publisher/:orderId/confirm", adminOnly, orderController.confirmPublisherOrder);

module.exports = router;