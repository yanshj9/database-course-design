CREATE TABLE goods (
    goods_id SERIAL PRIMARY KEY,
    goods_name VARCHAR(50) NOT NULL UNIQUE,
    goods_type VARCHAR(50) NOT NULL,
    remarks VARCHAR(50)
);

CREATE TABLE purchase (
    purchase_id SERIAL PRIMARY KEY,
    goods_id INT NOT NULL,
    purchase_price DECIMAL(10, 2) NOT NULL,
    purchase_quantity INT NOT NULL CHECK (purchase_quantity >= 0),
    purchase_cost DECIMAL(10, 2) GENERATED ALWAYS AS (purchase_price * purchase_quantity) STORED,
    purchase_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    remarks VARCHAR(50),
    FOREIGN KEY (goods_id) REFERENCES goods(goods_id)
);

CREATE TABLE sales (
    sales_id SERIAL PRIMARY KEY,
    goods_id INT NOT NULL,
    sales_price DECIMAL(10, 2) NOT NULL,
    sales_quantity INT NOT NULL CHECK (sales_quantity >= 0),
    sales_cost DECIMAL(10, 2) GENERATED ALWAYS AS (sales_price * sales_quantity) STORED,
    sales_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    remarks VARCHAR(50),
    FOREIGN KEY (goods_id) REFERENCES goods(goods_id)
);

CREATE TABLE stock (
    goods_id INT PRIMARY KEY NOT NULL,
    stock_quantity INT NOT NULL CHECK (stock_quantity >= 0),
    warning_threshold INT NOT NULL CHECK (warning_threshold >= 0),
    stock_status VARCHAR(5),
    remarks VARCHAR(50),
    FOREIGN KEY (goods_id) REFERENCES goods(goods_id)
);

CREATE TABLE accounts (
    account_id SERIAL PRIMARY KEY,
    account_nickname VARCHAR(20) NOT NULL UNIQUE,
    account_password VARCHAR(255) NOT NULL,
    permission_level INT NOT NULL,
    full_name VARCHAR(20),
    gender BOOLEAN,
    contact_info VARCHAR(20),
    remarks VARCHAR(50)
);
