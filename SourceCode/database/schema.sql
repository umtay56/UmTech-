DROP TABLE IF EXISTS favorites              CASCADE;
DROP TABLE IF EXISTS product_images         CASCADE;
DROP TABLE IF EXISTS stock_movements        CASCADE;
DROP TABLE IF EXISTS product_questions      CASCADE;
DROP TABLE IF EXISTS order_items            CASCADE;
DROP TABLE IF EXISTS orders                 CASCADE;
DROP TABLE IF EXISTS product_compatibilities CASCADE;
DROP TABLE IF EXISTS products               CASCADE;
DROP TABLE IF EXISTS product_groups         CASCADE;
DROP TABLE IF EXISTS devices                CASCADE;
DROP TABLE IF EXISTS categories             CASCADE;
DROP TABLE IF EXISTS users                  CASCADE;

CREATE TABLE users (
    id            BIGSERIAL PRIMARY KEY,
    firebase_uid  VARCHAR(128) NOT NULL UNIQUE,
    email         VARCHAR(255) NOT NULL UNIQUE,
    full_name     VARCHAR(150) NOT NULL,
    phone         VARCHAR(30),
    address       VARCHAR(500),
    role          VARCHAR(20)  NOT NULL DEFAULT 'CUSTOMER'
                  CHECK (role IN ('CUSTOMER', 'ADMIN')),
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE categories (
    id            BIGSERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL UNIQUE,
    slug          VARCHAR(100) NOT NULL UNIQUE,
    description   VARCHAR(300),
    product_type  VARCHAR(20)  NOT NULL
                  CHECK (product_type IN ('SPARE_PART', 'ACCESSORY'))
);

CREATE TABLE devices (
    id          BIGSERIAL PRIMARY KEY,
    model_name  VARCHAR(120) NOT NULL UNIQUE,
    model_code  VARCHAR(30),
    series      VARCHAR(40)  NOT NULL
);
CREATE INDEX idx_devices_series ON devices(series);

CREATE TABLE product_groups (
    id           BIGSERIAL PRIMARY KEY,
    name         VARCHAR(200) NOT NULL,
    category_id  BIGINT       NOT NULL REFERENCES categories(id),
    option_type  VARCHAR(10)  NOT NULL DEFAULT 'NONE'
                 CHECK (option_type IN ('NONE', 'COLOR', 'DEVICE'))
);
CREATE INDEX idx_product_groups_category ON product_groups(category_id);

CREATE TABLE products (
    id              BIGSERIAL PRIMARY KEY,
    sku             VARCHAR(40)  NOT NULL UNIQUE,
    name            VARCHAR(200) NOT NULL,
    description     VARCHAR(1000),
    category_id     BIGINT       NOT NULL REFERENCES categories(id),
    group_id        BIGINT       REFERENCES product_groups(id),
    option_name     VARCHAR(120),
    color           VARCHAR(40),
    variant         VARCHAR(80),
    price           NUMERIC(12,2) NOT NULL CHECK (price >= 0),
    stock_quantity  INTEGER      NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    image_url       VARCHAR(500),
    active          BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP    NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_active   ON products(active);
CREATE INDEX idx_products_group    ON products(group_id);

CREATE TABLE product_images (
    product_id    BIGINT       PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
    content_type  VARCHAR(30)  NOT NULL CHECK (content_type IN ('image/jpeg','image/png','image/webp')),
    data          BYTEA        NOT NULL,
    updated_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE product_compatibilities (
    product_id  BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    device_id   BIGINT NOT NULL REFERENCES devices(id)  ON DELETE CASCADE,
    PRIMARY KEY (product_id, device_id)
);
CREATE INDEX idx_compat_device ON product_compatibilities(device_id);

CREATE TABLE orders (
    id                BIGSERIAL PRIMARY KEY,
    order_number      VARCHAR(30)  NOT NULL UNIQUE,
    user_id           BIGINT       NOT NULL REFERENCES users(id),
    status            VARCHAR(20)  NOT NULL DEFAULT 'PENDING'
                      CHECK (status IN ('PENDING','CONFIRMED','SHIPPED','DELIVERED','CANCELLED')),
    payment_status    VARCHAR(20)  NOT NULL DEFAULT 'PAID'
                      CHECK (payment_status IN ('PAID','FAILED')),
    total_amount      NUMERIC(12,2) NOT NULL CHECK (total_amount >= 0),
    shipping_address  VARCHAR(500) NOT NULL,
    created_at        TIMESTAMP    NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_orders_user ON orders(user_id);

CREATE TABLE order_items (
    id            BIGSERIAL PRIMARY KEY,
    order_id      BIGINT       NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id    BIGINT       NOT NULL REFERENCES products(id),
    product_name  VARCHAR(200) NOT NULL,
    sku           VARCHAR(40)  NOT NULL,
    quantity      INTEGER      NOT NULL CHECK (quantity > 0),
    unit_price    NUMERIC(12,2) NOT NULL CHECK (unit_price >= 0)
);
CREATE INDEX idx_order_items_order ON order_items(order_id);

CREATE TABLE product_questions (
    id           BIGSERIAL PRIMARY KEY,
    product_id   BIGINT       NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    user_id      BIGINT       NOT NULL REFERENCES users(id),
    question     VARCHAR(1000) NOT NULL,
    answer       VARCHAR(2000),
    answered_by  BIGINT       REFERENCES users(id),
    created_at   TIMESTAMP    NOT NULL DEFAULT NOW(),
    answered_at  TIMESTAMP
);
CREATE INDEX idx_questions_product ON product_questions(product_id);

CREATE TABLE stock_movements (
    id              BIGSERIAL PRIMARY KEY,
    product_id      BIGINT      NOT NULL REFERENCES products(id),
    movement_type   VARCHAR(20) NOT NULL
                    CHECK (movement_type IN ('STOCK_IN','STOCK_OUT','ORDER','ADJUSTMENT')),
    quantity        INTEGER     NOT NULL,
    previous_stock  INTEGER     NOT NULL,
    new_stock       INTEGER     NOT NULL,
    reason          VARCHAR(300),
    performed_by    BIGINT      REFERENCES users(id),
    created_at      TIMESTAMP   NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_stock_movements_product ON stock_movements(product_id);

CREATE TABLE favorites (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT    NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id  BIGINT    NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_favorites_user_product UNIQUE (user_id, product_id)
);
