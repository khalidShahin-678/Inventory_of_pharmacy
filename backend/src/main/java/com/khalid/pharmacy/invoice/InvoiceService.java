package com.khalid.pharmacy.invoice;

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

        return new InvoiceResponse(
                invoice.getId(),
                invoice.getType(),
                invoice.getUser().getId(),
                invoice.getUser().getName(),
                invoice.getCreatedAt(),
                lines
        );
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
        User user = users.findById(me.id())
                .orElseThrow(() -> new NotFoundException("المستخدم رقم " + me.id() + " مش موجود"));

        List<RecordRequest> lines = request.getRecords();

        // 1) القفل
        Map<Integer, Item> locked = new LinkedHashMap<>();
        List<Integer> ids = lines.stream()
                .map(RecordRequest::getItemId)
                .distinct()
                .sorted()
                .toList();
        for (Integer id : ids) {
            items.findByIdForUpdate(id).ifPresent(item -> locked.put(item.getId(), item));
        }

        // 2) الفحص على رصيد جاري
        Map<Integer, Integer> running = new HashMap<>();
        List<RecordProblem> problems = new ArrayList<>();

        for (int i = 0; i < lines.size(); i++) {
            RecordRequest line = lines.get(i);
            int position = i + 1;
            Item item = locked.get(line.getItemId());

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

        // 3) سطر واحد بايظ بيلغي الفاتورة كلها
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

        return new InvoiceResponse(
                invoice.getId(),
                invoice.getType(),
                user.getId(),
                user.getName(),
                invoice.getCreatedAt(),
                saved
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
