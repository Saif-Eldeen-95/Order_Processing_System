const db = require("../config/db");

async function getCustomerOrders(userId) {
    const [rows] = await db.execute(
        `SELECT o.corder_id AS id, o.order_datetime AS date,
                i.book_isbn AS isbn, b.title, i.quantity,
                i.unit_price AS unitPrice
         FROM customer_order o
         JOIN cust_order_item i ON i.corder_id = o.corder_id
         JOIN book b ON b.isbn = i.book_isbn
         WHERE o.user_id = ?
         ORDER BY o.order_datetime DESC, o.corder_id DESC, b.title`,
        [userId]
    );

    const orders = new Map();

    for (const row of rows) {
        if (!orders.has(row.id)) {
            orders.set(row.id, {
                id: row.id,
                userId: Number(userId),
                date: row.date,
                total: 0,
                items: []
            });
        }

        const order = orders.get(row.id);
        const unitPrice = Number(row.unitPrice);

        order.items.push({
            isbn: row.isbn,
            title: row.title,
            quantity: row.quantity,
            unitPrice
        });
        order.total += row.quantity * unitPrice;
    }

    return [...orders.values()].map((order) => ({
        ...order,
        total: Number(order.total.toFixed(2))
    }));
}

async function getPendingPublisherOrders() {
    const [rows] = await db.execute(
        `SELECT o.porder_id AS id, i.book_isbn AS isbn, b.title,
                i.quantity, o.order_datetime AS date, o.status
         FROM publisher_order o
         JOIN pub_order_item i ON i.porder_id = o.porder_id
         JOIN book b ON b.isbn = i.book_isbn
         WHERE o.status = 'Pending'
         ORDER BY o.order_datetime, o.porder_id`
    );

    return rows;
}

async function createPublisherOrder(publisherId, items) {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        const [orderResult] = await connection.execute(
            "INSERT INTO publisher_order (pub_id, status) VALUES (?, 'Pending')",
            [publisherId]
        );

        for (const item of items) {
            await connection.execute(
                "INSERT INTO pub_order_item (porder_id, book_isbn, quantity) VALUES (?, ?, ?)",
                [orderResult.insertId, item.isbn, item.quantity]
            );
        }

        await connection.commit();
        return orderResult.insertId;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
}

async function confirmPublisherOrder(orderId, adminId) {
    const [result] = await db.execute(
        `UPDATE publisher_order
         SET status = 'Confirmed', user_id = ?
         WHERE porder_id = ?`,
        [adminId, orderId]
    );

    return result.affectedRows > 0;
}

module.exports = {
    getCustomerOrders,
    getPendingPublisherOrders,
    createPublisherOrder,
    confirmPublisherOrder
};