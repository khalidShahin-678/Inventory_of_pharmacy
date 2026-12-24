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

- `users` بدل `user`، عشان نتجنب اسم جدول ملتبس مع دالة USER() في MySQL.
- الأعمدة snake_case، والرسم كان PascalCase: `CategoryID` ← `category_id`، `UserID` ← `user_id`، `ItemID` ← `item_id`، `InvoiceID` ← `invoice_id`، `CreatedAt` ← `created_at`، `joinedAt` ← `joined_at`، `Pass|Hash` ← `pass_hash`.
- `Before` بقت `qty_before`. لو عايزها `before` زي الرسم قولي وأغيرها.

## الستاك

- **Backend:** Spring Boot 4.2.1، Java 25، Maven
- **Frontend:** React 19 + Vite + TypeScript
- **Database:** MySQL 8.0.16+، والـ migrations بـ Flyway

## هيكل الريبو

```
backend/                                    مشروع Spring Boot (Maven)، فيه mvnw
backend/src/main/resources/db/migration/    ملفات Flyway
frontend/                                   مشروع React بـ Vite و TypeScript
```

## التشغيل

قاعدة البيانات: اعمل الداتابيز بس، والجداول هتتعمل لوحدها من Flyway أول ما الباك إند يقوم.

```bash
mysql -u root -p -e "CREATE DATABASE pharmacy CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

الباك إند:

```bash
cd backend
./mvnw spring-boot:run
```

الفرونت إند:

```bash
cd frontend
npm install
npm run dev
```

`spring.jpa.hibernate.ddl-auto=validate`، يعني Hibernate بيتحقق من الجداول ومش بيعملها. اللي بيعملها هو Flyway من `db/migration`.

أي تعديل على الداتابيز بعد كده بيبقى ملف جديد: `V2__اسم_التعديل.sql`، وهكذا. مفيش تعديل على ملف قديم اتعمل له deploy.

## القاعدة اللي المشروع كله قايم عليها

`items.quantity` مش قيمة مستقلة، هي مجموع `records.quantity` للصنف. عشان كده:

- أي حركة بتتكتب في نفس الـ transaction اللي بتحدث فيها `quantity`.
- لو الرقمين اختلفوا، الصح هو اللي في `records`.

## الخطوة الجاية

منع بيع كمية أكبر من المتاح، والتأكد إن اتنين مبيعوش آخر وحدة في نفس اللحظة.
