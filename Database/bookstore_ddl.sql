CREATE DATABASE bookstore;
USE bookstore;
-- ========== TABLES ==========
CREATE TABLE publisher (
    pub_id        INT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100) NOT NULL UNIQUE,
    address       VARCHAR(255) NOT NULL,
    phone_number  VARCHAR(20)  NOT NULL
);

CREATE TABLE book (
    isbn             VARCHAR(13)  PRIMARY KEY,
    title            VARCHAR(200) NOT NULL,
    pub_id           INT          NOT NULL,
    publication_year SMALLINT     NOT NULL,
    selling_price    DECIMAL(8,2) NOT NULL,
    category         ENUM('Science','Art','Religion','History','Geography') NOT NULL,
    stock_quantity   INT          NOT NULL DEFAULT 0,
    threshold        INT          NOT NULL DEFAULT 10,
    CONSTRAINT chk_isbn      CHECK (isbn REGEXP '^([0-9]{9}[0-9X]|[0-9]{13})$'),
    CONSTRAINT chk_year      CHECK (publication_year BETWEEN 1850 AND 2026),
    CONSTRAINT chk_price     CHECK (selling_price > 0),
    CONSTRAINT chk_stock     CHECK (stock_quantity >= 0),
    CONSTRAINT chk_threshold CHECK (threshold >= 0),
    CONSTRAINT fk_book_pub   FOREIGN KEY (pub_id) REFERENCES publisher(pub_id),
    INDEX idx_title (title),
    INDEX idx_category (category)
);

CREATE TABLE authors (
    auth_id    INT AUTO_INCREMENT PRIMARY KEY,
    auth_name  VARCHAR(100) NOT NULL,
    INDEX idx_auth_name (auth_name)
);

CREATE TABLE book_author (
    book_isbn  VARCHAR(13) NOT NULL,
    auth_id    INT         NOT NULL,
    PRIMARY KEY (book_isbn, auth_id),
    FOREIGN KEY (book_isbn) REFERENCES book(isbn),
    FOREIGN KEY (auth_id)   REFERENCES authors(auth_id)
);

CREATE TABLE users (
    user_id            INT AUTO_INCREMENT PRIMARY KEY,
    username           VARCHAR(50)  NOT NULL UNIQUE,
    password_hash      VARCHAR(255) NOT NULL,
    fname              VARCHAR(50)  NOT NULL,
    lname              VARCHAR(50)  NOT NULL,
    email              VARCHAR(100) NOT NULL UNIQUE,
    phone_number       VARCHAR(20)  NOT NULL,
    shipping_address   VARCHAR(255),
    role               ENUM('Customer','Admin') NOT NULL DEFAULT 'Customer',
    credit_card_number VARCHAR(19),
    expiry_date        DATE,
    CONSTRAINT uq_card     UNIQUE (credit_card_number),
    CONSTRAINT chk_email   CHECK (email LIKE '%_@_%._%'),
    CONSTRAINT chk_card    CHECK (credit_card_number REGEXP '^[0-9]{13,19}$'),
    CONSTRAINT chk_card_ex CHECK ((credit_card_number IS NULL) = (expiry_date IS NULL)),
    CONSTRAINT chk_address CHECK (role = 'Admin' OR shipping_address IS NOT NULL)
);

CREATE TABLE customer_order (
    corder_id      INT AUTO_INCREMENT PRIMARY KEY,
    user_id        INT      NOT NULL,
    order_datetime DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    INDEX idx_corder_date (order_datetime)
);

CREATE TABLE cust_order_item (
    corder_id  INT          NOT NULL,
    book_isbn  VARCHAR(13)  NOT NULL,
    quantity   INT          NOT NULL,
    unit_price DECIMAL(8,2) NOT NULL DEFAULT 0,  -- filled by trigger
    PRIMARY KEY (corder_id, book_isbn),
    CONSTRAINT chk_coi_qty CHECK (quantity > 0),
    FOREIGN KEY (corder_id) REFERENCES customer_order(corder_id),
    FOREIGN KEY (book_isbn) REFERENCES book(isbn)
);

CREATE TABLE publisher_order (
    porder_id      INT AUTO_INCREMENT PRIMARY KEY,
    pub_id         INT      NOT NULL,
    user_id        INT      NULL,   -- admin who confirmed
    order_datetime DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status         ENUM('Pending','Confirmed') NOT NULL DEFAULT 'Pending',
    FOREIGN KEY (pub_id)  REFERENCES publisher(pub_id),
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

CREATE TABLE pub_order_item (
    porder_id  INT         NOT NULL,
    book_isbn  VARCHAR(13) NOT NULL,
    quantity   INT         NOT NULL,
    PRIMARY KEY (porder_id, book_isbn),
    CONSTRAINT chk_poi_qty CHECK (quantity > 0),
    FOREIGN KEY (porder_id) REFERENCES publisher_order(porder_id),
    FOREIGN KEY (book_isbn) REFERENCES book(isbn)
);

CREATE TABLE cart (
    user_id    INT         NOT NULL,
    book_isbn  VARCHAR(13) NOT NULL,
    quantity   INT         NOT NULL DEFAULT 1,
    PRIMARY KEY (user_id, book_isbn),
    CONSTRAINT chk_cart_qty CHECK (quantity > 0),
    FOREIGN KEY (user_id)   REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (book_isbn) REFERENCES book(isbn) ON DELETE CASCADE
);
