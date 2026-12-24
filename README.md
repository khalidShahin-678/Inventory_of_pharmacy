# Inventory of pharmacy

نظام مخزون وفواتير: أصناف، تصنيفات، فواتير، وحركات مخزون، ومستخدمين.

## الجداول

| الجدول | الغرض |
|---|---|
| `users` | المستخدمين اللي بيعملوا الفواتير |
| `categories` | تصنيفات الأصناف |
| `items` | الأصناف، ولكل صنف كمية حالية |
| `invoices` | الفواتير، بيع أو شراء أو مرتجع |
| `records` | سطر الحركة: صنف + كمية + سعر داخل فاتورة |

## العلاقات

- `categories` 1 : N `items`
- `users` 1 : N `invoices`
- `invoices` 1 : N `records`
- `items` 1 : N `records`

## القرارات اللي اتاخدت على الرسم الأصلي

1. **`records.unit_price` اتضاف.** من غيره مجموع الفاتورة مش ممكن يتحسب.
2. **`items.quantity` قيمة محسوبة**، بتتكتب في نفس الـ transaction مع الحركة، ومصدر الحقيقة هو `records`.
3. **`Before` بقت `qty_before`**، بمعنى الكمية الموجودة قبل الحركة.
4. **`invoice_type` بقي enum**: `SALE` و `PURCHASE` و `RETURN`.
5. **`created_at` و `updated_at`** في كل جدول.
6. **`users` فيها `email` و `pass_hash`** بدل عمود `Pass|Hash`، لأن علامة `|` في اسم عمود بتتعبك في SQL.
7. **`items.name` unique جوه التصنيف** مش على مستوى الجدول كله.
8. **كل الـ foreign keys عليها indexes.**

## أسماء الأعمدة

الرسم كان بـ PascalCase، والـ SQL بـ snake_case:

`CategoryID` ← `category_id`، `UserID` ← `user_id`، `ItemID` ← `item_id`، `InvoiceID` ← `invoice_id`، `CreatedAt` ← `created_at`، `Pass|Hash` ← `pass_hash`.

## التشغيل

```bash
createdb pharmacy
psql -d pharmacy -f db/schema.sql
```

## الخطوة الجاية

- تفعيل تحديث `updated_at` بـ trigger.
- حساب `items.quantity` جوه transaction واحدة مع الحركة.
- منع بيع كمية أكبر من المتاح، والتأكد إن اتنين مبيعوش آخر وحدة في نفس اللحظة.
