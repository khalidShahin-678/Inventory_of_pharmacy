-- V5 — created_by على الأصناف
--
-- كل صنف لازم يكون ليه مستخدم عمله. زي invoices.user_id بالظبط.

ALTER TABLE items
  ADD COLUMN created_by INT NULL;

-- لو فيه أصناف موجودة، بننسبها لأول مستخدم في الجدول.
-- لو مفيش مستخدمين خالص والجدول فيه أصناف، الـ ALTER اللي تحت هيفشل عن قصد:
-- اعمل مستخدم الأول، وبعدين شغّل الـ migration تاني.
UPDATE items
SET created_by = (SELECT MIN(users.id) FROM users)
WHERE created_by IS NULL;

ALTER TABLE items
  MODIFY COLUMN created_by INT NOT NULL,
  ADD CONSTRAINT fk_items_created_by FOREIGN KEY (created_by) REFERENCES users (id),
  ADD KEY idx_items_created_by (created_by);
