const Order = require("../models/Order");

exports.getCustomerOrders = async (req, res) => {
    if (Number(req.params.userId) !== req.user.id) {
        return res.status(403).json({
            message: "You cannot view another user's orders."
        });
    }

    try {
        res.json(await Order.getCustomerOrders(req.params.userId));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getPendingPublisherOrders = async (req, res) => {
    try {
        res.json(await Order.getPendingPublisherOrders());
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createPublisherOrder = async (req, res) => {
    const { publisherId, items } = req.body;

    if (!Number.isInteger(Number(publisherId)) || Number(publisherId) <= 0 ||
        !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            message: "Select a publisher and at least one book."
        });
    }

    const seen = new Set();
    for (const item of items) {
        const quantity = Number(item.quantity);
        if (!item.isbn || !Number.isInteger(quantity) || quantity <= 0 || seen.has(item.isbn)) {
            return res.status(400).json({
                message: "Each book must be selected once with a positive whole-number quantity."
            });
        }
        seen.add(item.isbn);
    }

    try {
        const id = await Order.createPublisherOrder(Number(publisherId), items.map((item) => ({
            isbn: item.isbn,
            quantity: Number(item.quantity)
        })));

        res.status(201).json({ id, status: "Pending" });
    } catch (error) {
        const status = error.sqlState === "45000" || error.code === "ER_NO_REFERENCED_ROW_2"
            ? 400
            : 500;
        res.status(status).json({ message: error.message });
    }
};

exports.confirmPublisherOrder = async (req, res) => {
    try {
        const found = await Order.confirmPublisherOrder(
            req.params.orderId,
            req.user.id
        );

        if (!found) {
            return res.status(404).json({ message: "Order not found." });
        }

        res.json({ id: Number(req.params.orderId), status: "Confirmed" });
    } catch (error) {
        const status = error.sqlState === "45000" ? 400 : 500;
        res.status(status).json({ message: error.message });
    }
};