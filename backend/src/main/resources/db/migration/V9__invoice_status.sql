-- V9 — حالة الفاتورة
--
-- الفاتورة اللي جاية من الموبايل بتتسجل PENDING الأول من غير ما تلمس أرصدة الأصناف.
-- الكمبيوتر اللي عليه السيرفر بيأكدها أو يرفضها، والأرصدة بتتغير وقت التأكيد بس.
-- الفواتير القديمة كلها CONFIRMED لأنها اتسجلت فعلاً وخصمت من المخزن.

ALTER TABLE invoices
  ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'CONFIRMED',
  ADD COLUMN confirmed_at DATETIME NULL,
  ADD COLUMN confirmed_by INT NULL,
  ADD CONSTRAINT fk_invoices_confirmer FOREIGN KEY (confirmed_by) REFERENCES users (id),
  ADD KEY idx_invoices_status (status);
