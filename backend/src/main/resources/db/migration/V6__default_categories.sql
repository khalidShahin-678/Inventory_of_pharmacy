-- V6 — التصنيفات الافتراضية
--
-- التصنيفات اللي المخزن بيبدأ بيها.
-- INSERT IGNORE عشان لو واحد منهم متضاف قبل كده بإيد حد ميحصلش خطأ (name عليه UNIQUE).

SET NAMES utf8mb4;

INSERT IGNORE INTO categories (name) VALUES
  ('عام'),
  ('اقراص'),
  ('شراب'),
  ('حقن'),
  ('لبوس'),
  ('كريمات');
