-- V1 — initial schema
-- Inventory of pharmacy. MySQL 8.0.16+.
-- Kept to the original design: the job is tracking stock movement.
-- No price, no expiry, nothing that does not serve that.
-- Requires MySQL 8.0.16+ (CHECK constraints are enforced from that version).

SET NAMES utf8mb4;

CREATE TABLE categories (
  id   INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE items (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(180) NOT NULL,
  -- الكمية الحالية. محسوبة من records، بتتكتب مع الحركة في نفس الـ transaction.
  quantity    INT NOT NULL DEFAULT 0,
  category_id INT NOT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_items_category FOREIGN KEY (category_id) REFERENCES categories (id),
  CONSTRAINT chk_items_quantity CHECK (quantity >= 0),
  KEY idx_items_category (category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE users (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  name      VARCHAR(120) NOT NULL UNIQUE,
  pass_hash VARCHAR(255) NOT NULL,
  joined_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE invoices (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  -- بيع، شراء، مرتجع، أو أي نوع تحتاجه
  type       VARCHAR(30) NOT NULL,
  user_id    INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_invoices_user FOREIGN KEY (user_id) REFERENCES users (id),
  KEY idx_invoices_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE records (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  item_id    INT NOT NULL,
  invoice_id INT NOT NULL,
  quantity   INT NOT NULL,
  -- كمية الصنف اللي كانت موجودة قبل الحركة
  qty_before INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_records_item FOREIGN KEY (item_id) REFERENCES items (id),
  CONSTRAINT fk_records_invoice FOREIGN KEY (invoice_id) REFERENCES invoices (id),
  CONSTRAINT chk_records_quantity CHECK (quantity > 0),
  KEY idx_records_item (item_id),
  KEY idx_records_invoice (invoice_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
