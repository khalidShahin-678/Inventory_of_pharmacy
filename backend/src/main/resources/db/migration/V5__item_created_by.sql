-- V5 — created_by على الأصناف
--
-- كل صنف بيتسجل مين أضافه، زي invoices.user_id بالظبط.
--
-- العمود nullable عن قصد: الصنف اللي صاحبه مش معروف (داتا قديمة أو مستوردة)
-- بيفضل NULL، بدل ما ننسبه لمستخدم حقيقي ممكن يكونش هو اللي أضافه.
-- الإنشاء من الـ API بيفرض createdById، فالبيانات الجديدة بتبقى دايمًا معروفة.

ALTER TABLE items
  ADD COLUMN created_by INT NULL,
  ADD CONSTRAINT fk_items_created_by FOREIGN KEY (created_by) REFERENCES users (id),
  ADD KEY idx_items_created_by (created_by);
