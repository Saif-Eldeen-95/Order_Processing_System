const db = require("../config/db");

async function getCart(userId) {
    const [rows] = await db.execute(
        `SELECT
            c.book_isbn AS isbn,
            c.quantity,
            b.title,
            b.selling_price AS unitPrice,
            b.stock_quantity AS stock
         FROM cart c
         JOIN book b ON c.book_isbn = b.isbn
         WHERE c.user_id = ?
         ORDER BY b.title`,
        [userId]
    );

    return rows.map((item) => ({
        ...item,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
        stock: Number(item.stock)
    }));
}

async function addToCart(userId, isbn) {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [books] = await connection.execute(
            `SELECT isbn, title, stock_quantity
             FROM book
             WHERE isbn = ?
             FOR UPDATE`,
            [isbn]
        );

        if (books.length === 0) {
            throw new Error("Book not found.");
        }

        const book = books[0];

        const [cartItems] = await connection.execute(
            `SELECT quantity
             FROM cart
             WHERE user_id = ? AND book_isbn = ?`,
            [userId, isbn]
        );

        const currentQuantity = cartItems.length > 0
            ? Number(cartItems[0].quantity)
            : 0;

        if (currentQuantity + 1 > Number(book.stock_quantity)) {
            throw new Error(
                `Only ${book.stock_quantity} copies of "${book.title}" are available.`
            );
        }

        await connection.execute(
            `INSERT INTO cart (user_id, book_isbn, quantity)
             VALUES (?, ?, 1)
             ON DUPLICATE KEY UPDATE quantity = quantity + 1`,
            [userId, isbn]
        );

        await connection.commit();

        return getCart(userId);
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

async function removeFromCart(userId, isbn) {
    await db.execute(
        "DELETE FROM cart WHERE user_id = ? AND book_isbn = ?",
        [userId, isbn]
    );

    return getCart(userId);
}

async function clearCart(userId) {
    await db.execute("DELETE FROM cart WHERE user_id = ?", [userId]);
}

async function checkout(userId, card, expiry) {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [cartItems] = await connection.execute(
            `SELECT
                c.book_isbn AS isbn,
                c.quantity,
                b.title,
                b.stock_quantity AS stock
             FROM cart c
             JOIN book b ON c.book_isbn = b.isbn
             WHERE c.user_id = ?
             FOR UPDATE`,
            [userId]
        );

        if (cartItems.length === 0) {
            throw new Error("Your cart is empty.");
        }

        for (const item of cartItems) {
            if (Number(item.quantity) > Number(item.stock)) {
                throw new Error(
                    `Not enough stock for "${item.title}". Available: ${item.stock}.`
                );
            }
        }

        // Reject a card that already belongs to another account
        const [existingCard] = await connection.execute(
            `SELECT user_id
             FROM users
             WHERE credit_card_number = ? AND user_id <> ?
             FOR UPDATE`,
            [card, userId]
        );

        if (existingCard.length > 0) {
            throw new Error("This card is already registered to another account.");
        }

        // Save the card; trg_corder_before_insert checks it
        // uq_card also rejects a card that belongs to another account on concurrent checkouts
        try {
            await connection.execute(
                `UPDATE users
                 SET credit_card_number = ?, expiry_date = LAST_DAY(?)
                 WHERE user_id = ?`,
                [card, `${expiry}-01`, userId]
            );
        } catch (error) {
            if (error.code === "ER_DUP_ENTRY") {
                throw new Error("This card is already registered to another account.");
            }
            throw error;
        }

        const [orderResult] = await connection.execute(
            "INSERT INTO customer_order (user_id) VALUES (?)",
            [userId]
        );

        const orderId = orderResult.insertId;

        for (const item of cartItems) {
            await connection.execute(
                `INSERT INTO cust_order_item
                 (corder_id, book_isbn, quantity)
                 VALUES (?, ?, ?)`,
                [orderId, item.isbn, item.quantity]
            );
        }

        await connection.execute(
            "DELETE FROM cart WHERE user_id = ?",
            [userId]
        );

        const [orderItems] = await connection.execute(
            `SELECT
                i.book_isbn AS isbn,
                b.title,
                i.quantity,
                i.unit_price AS unitPrice
             FROM cust_order_item i
             JOIN book b ON i.book_isbn = b.isbn
             WHERE i.corder_id = ?`,
            [orderId]
        );

        await connection.commit();

        return {
            id: orderId,
            userId,
            date: new Date().toISOString(),
            items: orderItems.map((item) => ({
                ...item,
                quantity: Number(item.quantity),
                unitPrice: Number(item.unitPrice)
            }))
        };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

module.exports = {
    getCart,
    addToCart,
    removeFromCart,
    clearCart,
    checkout
};