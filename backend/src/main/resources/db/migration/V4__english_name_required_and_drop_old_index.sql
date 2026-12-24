-- V4 — الاسم الإنجليزي بقى إجباري، ومسح الفهرس القديم اللي فضل على category_id

-- 1) english_name إجباري
--
-- لو عندك أصناف موجودة من غير اسم إنجليزي، الـ ALTER ده هيفشل عن قصد.
-- املأها الأول بالقيمة الصح، وبعدين شغّل الـ migration تاني:
--   UPDATE items SET english_name = '<الاسم الإنجليزي>' WHERE english_name IS NULL;
ALTER TABLE items
  MODIFY COLUMN english_name VARCHAR(180) NOT NULL;

-- 2) الفهرس القديم كان (name, category_id). لما V3 مسح عمود name، الفهرس فضل
--    على category_id لوحده باسم name، وبقى مكرر مع idx_items_category.
--    MySQL مفيهاش DROP INDEX IF EXISTS، فبندور عليه في information_schema الأول.
SET @old_index := (
  SELECT INDEX_NAME
  FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'items'
    AND INDEX_NAME = 'name'
  LIMIT 1
);

SET @drop_sql := IF(@old_index IS NULL, 'DO 0', CONCAT('DROP INDEX `', @old_index, '` ON items'));
PREPARE drop_old_index FROM @drop_sql;
EXECUTE drop_old_index;
DEALLOCATE PREPARE drop_old_index;
