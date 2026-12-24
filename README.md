# Inventory of pharmacy

إدارة مخزن أدوية: أصناف، تصنيفات، وحركة الأصناف داخل فواتير.

الهدف من المشروع متابعة حركة الأصناف، وخلاص. مفيش أسعار ولا تواريخ انتهاء، ودي مش ناقصة، دي قرار.

## الجداول

| الجدول | الغرض |
|---|---|
| `users` | المستخدمين اللي بيعملوا الحركات |
| `categories` | تصنيفات الأصناف |
| `items` | الأصناف، ولكل صنف كمية حالية |
| `invoices` | الفواتير أو العمليات، ليها نوع ومستخدم |
| `records` | سطر الحركة: صنف + كمية داخل فاتورة |

## العلاقات

- `categories` 1 : N `items`
- `users` 1 : N `invoices`
- `invoices` 1 : N `records`
- `items` 1 : N `records`

## ملاحظات على الأسماء

- `users` بدل `user`، لأن user كلمة محجوزة في Postgres.
- الأعمدة snake_case، والرسم كان PascalCase: `CategoryID` ← `category_id`، `UserID` ← `user_id`، `ItemID` ← `item_id`، `InvoiceID` ← `invoice_id`، `CreatedAt` ← `created_at`، `joinedAt` ← `joined_at`، `Pass|Hash` ← `pass_hash`.
- `Before` بقت `qty_before`. لو عايزها `before` زي الرسم قولي وأغيرها.

## التشغيل

```bash
createdb pharmacy
psql -d pharmacy -f db/schema.sql
```

## القاعدة اللي المشروع كله قايم عليها

`items.quantity` مش قيمة مستقلة، هي مجموع `records.quantity` للصنف. عشان كده:

- أي حركة بتتكتب في نفس الـ transaction اللي بتحدث فيها `quantity`.
- لو الرقمين اختلفوا، الصح هو اللي في `records`.

## الخطوة الجاية

منع بيع كمية أكبر من المتاح، والتأكد إن اتنين مبيعوش آخر وحدة في نفس اللحظة.
