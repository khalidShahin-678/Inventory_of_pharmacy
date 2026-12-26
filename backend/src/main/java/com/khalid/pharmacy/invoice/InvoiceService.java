package com.khalid.pharmacy.invoice;

import com.khalid.pharmacy.common.ConflictException;
import com.khalid.pharmacy.common.MovementRejectedException;
import com.khalid.pharmacy.common.NotFoundException;
import com.khalid.pharmacy.common.RecordProblem;
import com.khalid.pharmacy.item.Item;
import com.khalid.pharmacy.item.ItemRepository;
import com.khalid.pharmacy.record.RecordRequest;
import com.khalid.pharmacy.security.AuthUser;
import com.khalid.pharmacy.record.RecordResponse;
import com.khalid.pharmacy.record.StockRecord;
import com.khalid.pharmacy.record.StockRecordRepository;
import com.khalid.pharmacy.user.User;
import com.khalid.pharmacy.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class InvoiceService {

    private final InvoiceRepository invoices;
    private final StockRecordRepository records;
    private final ItemRepository items;
    private final UserRepository users;

    public InvoiceService(InvoiceRepository invoices,
                          StockRecordRepository records,
                          ItemRepository items,
                          UserRepository users) {
        this.invoices = invoices;
        this.records = records;
        this.items = items;
        this.users = users;
    }

    /** سحب من المخزن: كل الكميات بتتخصم. */
    @Transactional
    public InvoiceResponse withdraw(InvoiceRequest request, AuthUser me) {
        return move(request, false, "سحب", me);
    }

    /** إضافة للمخزن: كل الكميات بتتزاد. */
    @Transactional
    public InvoiceResponse add(InvoiceRequest request, AuthUser me) {
        return move(request, true, "إضافة", me);
    }

    /**
     * طلب سحب جاي من الموبايل.
     * بيتسجل PENDING من غير ما يلمس أي رصيد: المخزن بيتغير وقت ما الكمبيوتر يأكد بس.
     * لسه بنفحص المتاح دلوقتي، عشان المستخدم يعرف بدري لو حاجة مش متاحة.
     */
    @Transactional
    public InvoiceResponse requestWithdraw(InvoiceRequest request, AuthUser me) {
        User user = findUser(me);
        List<RecordRequest> lines = request.getRecords();

        Map<Integer, Item> found = new LinkedHashMap<>();
        items.findAllById(distinctIds(lines)).forEach(item -> found.put(item.getId(), item));

        List<RecordProblem> problems = checkLines(lines, found, new HashMap<>(), false);
        if (!problems.isEmpty()) {
            throw new MovementRejectedException(
                    "الطلب مش اتبعت: " + problems.size() + " سطر فيه مشكلة", problems);
        }

        Invoice invoice = invoices.save(
                new Invoice(typeOrDefault(request.getType(), "سحب"), user, InvoiceStatus.PENDING));

        Map<Integer, Integer> applied = new HashMap<>();
        List<RecordResponse> saved = new ArrayList<>();
        for (RecordRequest line : lines) {
            Item item = found.get(line.getItemId());
            int before = applied.getOrDefault(item.getId(), item.getQuantity());
            int after = before - line.getQuantity();
            applied.put(item.getId(), after);
            saved.add(RecordResponse.from(
                    records.save(new StockRecord(item, invoice, line.getQuantity(), before, after))));
        }

        return response(invoice, user, saved);
    }

    /** الطلبات اللي مستنية تأكيد من الكمبيوتر. */
    @Transactional(readOnly = true)
    public List<InvoiceSummary> pending() {
        return invoices.findSummariesByStatus(InvoiceStatus.PENDING);
    }

    /**
     * تأكيد طلب معلق: هنا بس الأرصدة بتتخصم.
     * بنقفل الأصناف ونعيد الفحص على الرصيد الحالي، لأن المخزن ممكن يكون اتغير
     * بين وقت الطلب ووقت التأكيد.
     */
    @Transactional
    public InvoiceResponse confirm(Integer id, AuthUser me) {
        Invoice invoice = findPending(id);
        List<StockRecord> lines = records.findByInvoiceId(id);

        Map<Integer, Item> locked = lockItems(lines.stream().map(line -> line.getItem().getId()).toList());

        Map<Integer, Integer> running = new HashMap<>();
        List<RecordProblem> problems = new ArrayList<>();
        for (int i = 0; i < lines.size(); i++) {
            StockRecord line = lines.get(i);
            int position = i + 1;
            Item item = locked.get(line.getItem().getId());

            if (item == null) {
                problems.add(new RecordProblem(position, line.getItem().getId(), null,
                        line.getQuantity(), 0,
                        "الصنف رقم " + line.getItem().getId() + " مش موجود"));
                continue;
            }

            int before = running.getOrDefault(item.getId(), item.getQuantity());
            int after = before - line.getQuantity();

            if (after < 0) {
                problems.add(new RecordProblem(position, item.getId(), item.getArabicName(),
                        line.getQuantity(), before,
                        "المتاح بقى " + before + " بس، والطلب كان " + line.getQuantity()));
                continue;
            }

            running.put(item.getId(), after);
        }

        if (!problems.isEmpty()) {
            throw new MovementRejectedException(
                    "مش قادر يأكد الطلب: المخزن اتغير من وقت الطلب", problems);
        }

        Map<Integer, Integer> applied = new HashMap<>();
        for (StockRecord line : lines) {
            Item item = locked.get(line.getItem().getId());
            int before = applied.getOrDefault(item.getId(), item.getQuantity());
            int after = before - line.getQuantity();
            item.setQuantity(after);
            applied.put(item.getId(), after);
            line.setQtyBefore(before);
            line.setQtyAfter(after);
        }

        User user = findUser(me);
        invoice.setStatus(InvoiceStatus.CONFIRMED);
        invoice.setConfirmedAt(Instant.now());
        invoice.setConfirmedBy(user);

        return findOne(id);
    }

    /** رفض طلب معلق: مفيش أي تغيير في المخزن. */
    @Transactional
    public InvoiceResponse reject(Integer id, AuthUser me) {
        Invoice invoice = findPending(id);
        User user = findUser(me);
        invoice.setStatus(InvoiceStatus.REJECTED);
        invoice.setConfirmedAt(Instant.now());
        invoice.setConfirmedBy(user);
        return findOne(id);
    }

    /** أحدث الفواتير، من غير سطورها. */
    @Transactional(readOnly = true)
    public List<InvoiceSummary> list() {
        return invoices.findRecentSummaries();
    }

    @Transactional(readOnly = true)
    public InvoiceResponse findOne(Integer id) {
        Invoice invoice = invoices.findById(id)
                .orElseThrow(() -> new NotFoundException("الفاتورة رقم " + id + " مش موجودة"));

        List<RecordResponse> lines = records.findByInvoiceId(id).stream()
                .map(RecordResponse::from)
                .toList();

        return response(invoice, invoice.getUser(), lines);
    }

    /**
     * العملية كلها في transaction واحدة: الفاتورة وسطورها وتحديث أرصدة الأصناف.
     *
     * ترتيب الشغل:
     * 1. قفل الأصناف بـ SELECT ... FOR UPDATE، بترتيب تصاعدي على الـ id عشان
     *    فاتورتين بيتحركوا على نفس الأصناف في نفس اللحظة ما يعملوش deadlock.
     * 2. فحص كل سطر على رصيد جاري، مش على رصيد الصنف في الداتابيز. لو نفس الصنف
     *    متكرر في أكتر من سطر، الفحص لازم يشوف مجموع الكميات مش كل سطر لوحده.
     * 3. لو أي سطر فيه مشكلة، بنرمي استثناء وبنرجع كل المشاكل مع موقع كل سطر،
     *    والـ transaction بتتراجع كلها. مفيش أي تغيير بيتسجل.
     * 4. لو كله سليم، بنحفظ الفاتورة وبعدين السطور، وكل سطر بيسجل الرصيد قبله وبعده.
     */
    private InvoiceResponse move(InvoiceRequest request, boolean incoming, String defaultType, AuthUser me) {
        // مين عمل الحركة بييجي من التوكن، مش من الـ body
        User user = findUser(me);

        List<RecordRequest> lines = request.getRecords();

        // 1) القفل
        Map<Integer, Item> locked = lockItems(distinctIds(lines));

        // 2) الفحص على رصيد جاري + 3) سطر واحد بايظ بيلغي الفاتورة كلها
        Map<Integer, Integer> running = new HashMap<>();
        List<RecordProblem> problems = checkLines(lines, locked, running, incoming);
        if (!problems.isEmpty()) {
            throw new MovementRejectedException(
                    "الفاتورة اتلغت: " + problems.size() + " سطر فيه مشكلة، ومفيش أي تغيير اتسجل",
                    problems);
        }

        // 4) التنفيذ
        Invoice invoice = invoices.save(new Invoice(typeOrDefault(request.getType(), defaultType), user));

        Map<Integer, Integer> applied = new HashMap<>();
        List<RecordResponse> saved = new ArrayList<>();

        for (RecordRequest line : lines) {
            Item item = locked.get(line.getItemId());
            int before = applied.getOrDefault(item.getId(), item.getQuantity());
            int after = incoming ? before + line.getQuantity() : before - line.getQuantity();

            item.setQuantity(after);
            applied.put(item.getId(), after);

            StockRecord record = records.save(new StockRecord(item, invoice, line.getQuantity(), before, after));
            saved.add(RecordResponse.from(record));
        }

        return response(invoice, user, saved);
    }

    /** قفل الأصناف بترتيب تصاعدي على الـ id، عشان مفيش deadlock بين فاتورتين. */
    private Map<Integer, Item> lockItems(List<Integer> itemIds) {
        Map<Integer, Item> locked = new LinkedHashMap<>();
        for (Integer id : itemIds.stream().distinct().sorted().toList()) {
            items.findByIdForUpdate(id).ifPresent(item -> locked.put(item.getId(), item));
        }
        return locked;
    }

    /**
     * فحص السطور على رصيد جاري: لو نفس الصنف متكرر في أكتر من سطر،
     * كل سطر بيتحسب على اللي قبله مش على رصيد الداتابيز.
     * الـ running بيخرج منه الرصيد المتوقع بعد آخر سطر.
     */
    private List<RecordProblem> checkLines(List<RecordRequest> lines, Map<Integer, Item> known,
                                           Map<Integer, Integer> running, boolean incoming) {
        List<RecordProblem> problems = new ArrayList<>();

        for (int i = 0; i < lines.size(); i++) {
            RecordRequest line = lines.get(i);
            int position = i + 1;
            Item item = known.get(line.getItemId());

            if (item == null) {
                problems.add(new RecordProblem(position, line.getItemId(), null,
                        line.getQuantity(), 0,
                        "الصنف رقم " + line.getItemId() + " مش موجود"));
                continue;
            }

            int before = running.getOrDefault(item.getId(), item.getQuantity());
            int after = incoming ? before + line.getQuantity() : before - line.getQuantity();

            if (after < 0) {
                problems.add(new RecordProblem(position, item.getId(), item.getArabicName(),
                        line.getQuantity(), before,
                        "الكمية المطلوبة " + line.getQuantity() + " أكبر من المتاح " + before));
                continue;
            }

            running.put(item.getId(), after);
        }

        return problems;
    }

    private List<Integer> distinctIds(List<RecordRequest> lines) {
        return lines.stream().map(RecordRequest::getItemId).distinct().toList();
    }

    private User findUser(AuthUser me) {
        return users.findById(me.id())
                .orElseThrow(() -> new NotFoundException("المستخدم رقم " + me.id() + " مش موجود"));
    }

    private Invoice findPending(Integer id) {
        Invoice invoice = invoices.findById(id)
                .orElseThrow(() -> new NotFoundException("الفاتورة رقم " + id + " مش موجودة"));
        if (invoice.getStatus() != InvoiceStatus.PENDING) {
            throw new ConflictException("الفاتورة رقم " + id + " مش مستنية تأكيد، حالتها " + invoice.getStatus());
        }
        return invoice;
    }

    private InvoiceResponse response(Invoice invoice, User user, List<RecordResponse> lines) {
        return new InvoiceResponse(
                invoice.getId(),
                invoice.getType(),
                invoice.getStatus(),
                user.getId(),
                user.getName(),
                invoice.getCreatedAt(),
                lines
        );
    }

    private String typeOrDefault(String type, String fallback) {
        if (type == null) {
            return fallback;
        }
        String trimmed = type.trim();
        return trimmed.isEmpty() ? fallback : trimmed;
    }
}
