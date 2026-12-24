-- Inventory of pharmacy — schema
-- Kept to the original design: the job is tracking stock movement.
-- No price, no expiry, nothing that does not serve that.

BEGIN;

-- التصنيفات
CREATE TABLE categories (
  id   SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

-- الأصناف
CREATE TABLE items (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  -- الكمية الحالية. محسوبة من records، بتتكتب مع الحركة في نفس الـ transaction.
  quantity    INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  category_id INTEGER NOT NULL REFERENCES categories(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX items_category_id_idx ON items (category_id);

-- المستخدمين
CREATE TABLE users (
  id        SERIAL PRIMARY KEY,
  name      TEXT NOT NULL UNIQUE,
  pass_hash TEXT NOT NULL,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- الفواتير
CREATE TABLE invoices (
  id         SERIAL PRIMARY KEY,
  -- بيع، شراء، مرتجع، أو أي نوع تحتاجه
  type       TEXT NOT NULL,
  user_id    INTEGER NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX invoices_user_id_idx ON invoices (user_id);

-- الحركات: كل سطر بيحرك صنف جوه فاتورة
CREATE TABLE records (
  id         SERIAL PRIMARY KEY,
  item_id    INTEGER NOT NULL REFERENCES items(id),
  invoice_id INTEGER NOT NULL REFERENCES invoices(id),
  quantity   INTEGER NOT NULL CHECK (quantity > 0),
  -- كمية الصنف اللي كانت موجودة قبل الحركة
  qty_before INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX records_item_id_idx ON records (item_id);
CREATE INDEX records_invoice_id_idx ON records (invoice_id);

COMMIT;
