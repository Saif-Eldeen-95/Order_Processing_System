-- ========== TRIGGERS ==========
DELIMITER $$

-- 1) Stock can never be negative
CREATE TRIGGER trg_book_before_update BEFORE UPDATE ON book
FOR EACH ROW
BEGIN
    IF NEW.stock_quantity < 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Not enough stock';
    END IF;
END$$

-- 2) Auto order when stock drops below threshold (constant quantity = 20)
CREATE TRIGGER trg_book_after_update AFTER UPDATE ON book
FOR EACH ROW
BEGIN
    IF OLD.stock_quantity >= OLD.threshold AND NEW.stock_quantity < NEW.threshold THEN
        INSERT INTO publisher_order (pub_id) VALUES (NEW.pub_id);
        INSERT INTO pub_order_item (porder_id, book_isbn, quantity)
        VALUES (LAST_INSERT_ID(), NEW.isbn, 20);
    END IF;
END$$

-- 3) New publisher orders start as Pending
CREATE TRIGGER trg_porder_before_insert BEFORE INSERT ON publisher_order
FOR EACH ROW
BEGIN
    IF NEW.status <> 'Pending' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'New order must be Pending';
    END IF;
END$$

-- 4) Only an Admin confirms; a confirmed order is locked
CREATE TRIGGER trg_porder_before_update BEFORE UPDATE ON publisher_order
FOR EACH ROW
BEGIN
    IF OLD.status = 'Confirmed' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Order already confirmed';
    END IF;
    IF NEW.status = 'Confirmed' AND NOT EXISTS
       (SELECT 1 FROM users WHERE user_id = NEW.user_id AND role = 'Admin') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Only an Admin can confirm';
    END IF;
END$$

-- 5) On confirmation add the quantity to stock
CREATE TRIGGER trg_porder_after_update AFTER UPDATE ON publisher_order
FOR EACH ROW
BEGIN
    IF OLD.status = 'Pending' AND NEW.status = 'Confirmed' THEN
        UPDATE book b JOIN pub_order_item i ON i.book_isbn = b.isbn
        SET b.stock_quantity = b.stock_quantity + i.quantity
        WHERE i.porder_id = NEW.porder_id;
    END IF;
END$$

-- 6) Ordered book must belong to the order's publisher
CREATE TRIGGER trg_poi_before_insert BEFORE INSERT ON pub_order_item
FOR EACH ROW
BEGIN
    IF NOT EXISTS (SELECT 1 FROM publisher_order o JOIN book b ON b.pub_id = o.pub_id
                   WHERE o.porder_id = NEW.porder_id AND b.isbn = NEW.book_isbn) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Book is not from this publisher';
    END IF;
END$$

-- 7) Only customers have carts and orders
CREATE TRIGGER trg_cart_before_insert BEFORE INSERT ON cart
FOR EACH ROW
BEGIN
    IF NOT EXISTS (SELECT 1 FROM users WHERE user_id = NEW.user_id AND role = 'Customer') THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Only customers can have a cart';
    END IF;
END$$

CREATE TRIGGER trg_corder_before_insert BEFORE INSERT ON customer_order
FOR EACH ROW
BEGIN
    IF NOT EXISTS (SELECT 1 FROM users WHERE user_id = NEW.user_id AND role = 'Customer'
                   AND credit_card_number IS NOT NULL AND expiry_date >= CURDATE()) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Customer with a valid card required';
    END IF;
END$$

-- 8) Checkout: save current price, then deduct stock
CREATE TRIGGER trg_coi_before_insert BEFORE INSERT ON cust_order_item
FOR EACH ROW
BEGIN
    SET NEW.unit_price = (SELECT selling_price FROM book WHERE isbn = NEW.book_isbn);
END$$

CREATE TRIGGER trg_coi_after_insert AFTER INSERT ON cust_order_item
FOR EACH ROW
BEGIN
    UPDATE book SET stock_quantity = stock_quantity - NEW.quantity
    WHERE isbn = NEW.book_isbn;
END$$

DELIMITER ;