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
- **الأمان:** Spring Security 7 + JWT

## هيكل الريبو

```
backend/                                    مشروع Spring Boot (Maven)، فيه mvnw
backend/src/main/resources/db/migration/    ملفات Flyway
frontend/                                   مشروع React بـ Vite و TypeScript
```

## التشغيل

قاعدة البيانات: اعمل الداتابيز بس، والجداول هتتعمل لوحدها من Flyway أول ما الباك إند يقوم.

```bash
mysql -u root -p -e "CREATE DATABASE inventory_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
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

الفرونت بينادي `/api`، و Vite بيوصّلها للباك إند على 8080. لو الباك إند على بورت تاني:

```bash
API_TARGET=http://localhost:8081 npm run dev
```

`spring.jpa.hibernate.ddl-auto=validate`، يعني Hibernate بيتحقق من الجداول ومش بيعملها. اللي بيعملها هو Flyway من `db/migration`.

## قاعدة الـ migrations

أي تعديل على الداتابيز بعد كده بيبقى **ملف جديد**: `V9__اسم_التعديل.sql`، وهكذا.

مفيش تعديل على ملف migration اتشغّل على أي داتابيز، حتى لو سطر واحد. Flyway بيحسب checksum لكل ملف، وأي تغيير فيه بيكسر التشغيل بعد كده.

## المصادقة والصلاحيات

كل الـ endpoints محتاجة توكن، ما عدا `/api/auth/login`. التوكن JWT بيتحط في الهيدر:

```
Authorization: Bearer <token>
```

### الأدوار

| الدور | صلاحياته |
|---|---|
| `ADMIN` | كل حاجة، وإنشاء وتعديل المستخدمين |
| `PHARMACIST` | المخزن كله والإحصاءات، من غير إدارة مستخدمين |
| `NORMAL_USER` | المخزن والحركات، من غير تعديل أصناف ولا إحصاءات |

### أول مستخدم

أول ما يقوم التطبيق وجدول المستخدمين فاضي، بيعمل أدمن واحد من الإعدادات:

```
app.bootstrap.admin-username=${ADMIN_USERNAME:admin}
app.bootstrap.admin-password=${ADMIN_PASSWORD:admin12345}
```

بعد كده بيمتنع تلقائيًا. **غيّر الباسورد قبل أي استخدام حقيقي**، وده أسهل بأنك تدخل بالأدمن وتعدّل من صفحة المستخدمين.

### الإعدادات السرية

مفتاح توقيع التوكن وباسورد الداتابيز مينفعش يبقوا في الريبو. في التطوير ليهم قيم افتراضية، وفي أي استخدام حقيقي بيتحطوا في متغيرات بيئة:

```bash
export JWT_SECRET='مفتاح-32-بايت-على-الأقل'
export DB_PASSWORD='...'
```

## الـ API

| الميثود | المسار | مين مسموح له |
|---|---|---|
| `POST` | `/api/auth/login` | الكل |
| `GET` | `/api/items`، `/api/items/{id}` | أي مستخدم داخل |
| `POST` | `/api/items` | أي مستخدم داخل |
| `PUT` | `/api/items/{id}` | `ADMIN`، `PHARMACIST` |
| `GET` | `/api/categories` | أي مستخدم داخل |
| `POST` / `PUT` | `/api/categories` | أي مستخدم داخل |
| `POST` | `/api/invoices/withdraw` | أي مستخدم داخل |
| `POST` | `/api/invoices/add` | أي مستخدم داخل |
| `GET` | `/api/invoices`، `/api/invoices/{id}` | أي مستخدم داخل |
| `POST` | `/api/invoices/requests` | أي مستخدم داخل |
| `GET` | `/api/invoices/pending` | `ADMIN`، `PHARMACIST` |
| `POST` | `/api/invoices/{id}/confirm` | `ADMIN`، `PHARMACIST` |
| `POST` | `/api/invoices/{id}/reject` | `ADMIN`، `PHARMACIST` |
| `GET` | `/api/users` | أي مستخدم داخل |
| `POST` / `PUT` | `/api/users` | `ADMIN` |
| `GET` | `/api/stats` | `ADMIN`، `PHARMACIST` |

`userId` و `createdById` **مش** بيتاخدوا من الـ body. بييجوا من التوكن، عشان محدش يقدر يعمل حركة باسم حد تاني.

### شكل الخطأ في الحركة

لو سطر واحد في الفاتورة فيه مشكلة، الفاتورة كلها بتتلغي، والرد بيبقى `422`:

```json
{
  "error": "الفاتورة اتلغت: 1 سطر فيه مشكلة، ومفيش أي تغيير اتسجل",
  "records": [
    {
      "position": 2,
      "itemId": 7,
      "itemName": "بنادول",
      "requested": 100,
      "available": 4,
      "message": "الكمية المطلوبة 100 أكبر من المتاح 4"
    }
  ]
}
```

`position` هو رقم السطر في الفاتورة اللي اتبعتت، بيبدأ من 1.

## الموبايل: اعمل النواقص، والتأكيد من الكمبيوتر

صفحة الموبايل على `/m`، وفيه صفحة النواقص بس: المستخدم بيدخل من متصفح الموبايل،
والصفحة بتمشي خطوة خطوة: **ابدأ** ← بحث أو تصنيف ← الأصناف ← سهم يضيف الكمية
وينزل للي بعده ← **إنهاء**.

بعد «إنهاء» الطلب بيتسجل **PENDING** ومستني تأكيد. الكمبيوتر اللي عليه السيرفر
بيفتح **الطلبات المعلقة** ويأكد أو يرفض، وأرصدة الأصناف مبتتغيرش غير وقت التأكيد.

### تشغيله من الموبايل

1. الموبايل والكمبيوتر على نفس شبكة الواي فاي.
2. شغّل الباك إند والفرونت زي العادي (`npm run dev` في `frontend/`).
3. اعرف IP الكمبيوتر (`ipconfig` على ويندوز)، وافتح من الموبايل:
   `http://192.168.x.x:5173/m`

الـ dev server بقى بيسمع على الشبكة (`host: true`)، والـ `/api` بيعدي من البروكسي
على نفس العنوان، فمفيش إعداد زيادة.

### حالات الفاتورة

| الحالة | معناها |
|---|---|
| `PENDING` | جاية من الموبايل ومستنية تأكيد، والمخزن لسه ما اتلمسش |
| `CONFIRMED` | اتأكدت، والكميات اتخصمت |
| `REJECTED` | اترفضت، ومفيش أي تغيير في المخزن |

وقت التأكيد السيرفر بيعيد فحص المتاح من جديد تحت قفل، لأن المخزن ممكن يكون اتغير
بين وقت الطلب ووقت التأكيد. لو حاجة بقت مش متاحة، التأكيد بيترفض بـ `422`
وبيرجع نفس شكل الخطأ اللي فوق.

## القاعدة اللي المشروع كله قايم عليها

`items.quantity` مش قيمة مستقلة، هي مجموع `records.quantity` للصنف. عشان كده:

- أي حركة بتتكتب في نفس الـ transaction اللي بتحدث فيها `quantity`.
- لو الرقمين اختلفوا، الصح هو اللي في `records`.
- الأصناف بتتقفل بـ `SELECT ... FOR UPDATE` بترتيب تصاعدي على الـ id، عشان فاتورتين على نفس الأصناف ما يبيعوش آخر وحدة مرتين وما يعملوش deadlock.

## الاختبارات

```bash
cd backend
./mvnw test -Dtest='!PharmacyApplicationTests'
```

`PharmacyApplicationTests` بتحمّل الـ context كامل، فمحتاجة MySQL شغالة على الإعدادات اللي في `application.properties`. لو مش عايز تشغلها، استخدم الأمر اللي فوق.
