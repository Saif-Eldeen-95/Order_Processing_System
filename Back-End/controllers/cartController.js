const Cart = require("../models/Cart");

function checkUser(req, res) {
    if (Number(req.params.userId) !== Number(req.user.id)) {
        res.status(403).json({
            message: "You cannot access another user's cart."
        });
        return false;
    }

    if (req.user.role !== "Customer") {
        res.status(403).json({
            message: "Only customers can use the cart."
        });
        return false;
    }

    return true;
}

exports.getCart = async (req, res) => {
    if (!checkUser(req, res)) return;

    try {
        const items = await Cart.getCart(req.params.userId);
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.addToCart = async (req, res) => {
    if (!checkUser(req, res)) return;

    try {
        const items = await Cart.addToCart(
            req.params.userId,
            req.params.isbn
        );

        res.json(items);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.removeFromCart = async (req, res) => {
    if (!checkUser(req, res)) return;

    try {
        const items = await Cart.removeFromCart(
            req.params.userId,
            req.params.isbn
        );

        res.json(items);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.checkout = async (req, res) => {
    if (!checkUser(req, res)) return;

    const { card, expiry } = req.body || {};
    const now = new Date();
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    if (
        !/^\d{13,19}$/.test(card) ||
        !/^\d{4}-(0[1-9]|1[0-2])$/.test(expiry) ||
        expiry < thisMonth
    ) {
        return res.status(400).json({
            message: "Enter a valid card number and expiry date."
        });
    }

    try {
        const order = await Cart.checkout(req.params.userId, card, expiry);
        return res.status(201).json(order);
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};
