-- V3 — split the item name and add a barcode
--
-- name → arabic_name + english_name.
-- barcode اختياري، ولو موجود لازم يكون فريد.
--
-- ملاحظة: بنسيب الفهرس القديم (name, category_id) يتشال مع العمود نفسه،
-- لأن MySQL بيشيل العمود من الفهرس تلقائيًا. بعد التشغيل لو لقيت فهرس زيادة
-- على category_id، امسحه بـ:
--   SHOW INDEX FROM items;
--   DROP INDEX <اسم الفهرس القديم> ON items;

ALTER TABLE items
  ADD COLUMN barcode VARCHAR(64) NULL AFTER id,
  ADD COLUMN arabic_name VARCHAR(180) NULL AFTER barcode,
  ADD COLUMN english_name VARCHAR(180) NULL AFTER arabic_name;

-- الموجود حاليًا كان في name، وهو عربي في الغالب
UPDATE items SET arabic_name = name;

ALTER TABLE items
  DROP COLUMN name,
  MODIFY COLUMN arabic_name VARCHAR(180) NOT NULL,
  ADD CONSTRAINT uq_items_barcode UNIQUE (barcode),
  ADD CONSTRAINT uq_items_arabic_name_category UNIQUE (arabic_name, category_id);
