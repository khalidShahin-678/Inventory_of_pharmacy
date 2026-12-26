-- V7 — role على المستخدم
--
-- القيم المسموح بها: ADMIN, PHARMACIST, NORMAL_USER.
-- الـ CHECK constraint هو اللي بيمنع أي قيمة تانية، مش الكود بس.
-- الافتراضي NORMAL_USER عشان أي مستخدم موجود قبل الترقية يبقى أقل صلاحية.

ALTER TABLE users
  ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'NORMAL_USER',
  ADD CONSTRAINT chk_users_role CHECK (role IN ('ADMIN', 'PHARMACIST', 'NORMAL_USER'));
