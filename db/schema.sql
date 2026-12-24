-- Inventory of pharmacy — schema
-- Written from the hand-drawn ERD, with the open questions settled.
-- Target: PostgreSQL 14+
--
-- Table names are plural lowercase because `user` is a reserved word in Postgres.
-- Field names use snake_case; the ERD used PascalCase, the mapping is in README.md.

BEGIN;

-- Categories -----------------------------------------------------------------
CREATE TABLE categories (
  id         SERIAL PRIMARY KEY,
  name       TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Items ----------------------------------------------------------------------
CREATE TABLE items (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  -- Derived: sum(records.quantity) for this item. Never edit on its own.
  -- Must be written in the same transaction as the record that changes it.
  quantity    INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (name, category_id)
);
CREATE INDEX items_category_id_idx ON items (category_id);

-- Users ----------------------------------------------------------------------
CREATE TABLE users (
  id         SERIAL PRIMARY KEY,
  name       TEXT NOT NULL UNIQUE,
  email      TEXT NOT NULL UNIQUE,
  pass_hash  TEXT NOT NULL,
  joined_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Invoices -------------------------------------------------------------------
CREATE TYPE invoice_type AS ENUM ('SALE', 'PURCHASE', 'RETURN');

CREATE TABLE invoices (
  id         SERIAL PRIMARY KEY,
  type       invoice_type NOT NULL,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX invoices_user_id_idx ON invoices (user_id);

-- Records (one stock movement inside an invoice) -----------------------------
CREATE TABLE records (
  id         SERIAL PRIMARY KEY,
  item_id    INTEGER NOT NULL REFERENCES items(id) ON DELETE RESTRICT,
  invoice_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  quantity   INTEGER NOT NULL CHECK (quantity > 0),
  -- Quantity on hand for this item before this movement (the ERD's "Before").
  qty_before INTEGER NOT NULL CHECK (qty_before >= 0),
  -- Without a price an invoice total cannot be computed.
  unit_price NUMERIC(12,2) NOT NULL CHECK (unit_price >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX records_item_id_idx ON records (item_id);
CREATE INDEX records_invoice_id_idx ON records (invoice_id);

COMMIT;
