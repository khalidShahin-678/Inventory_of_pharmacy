package com.khalid.pharmacy.item;

import com.khalid.pharmacy.category.Category;
import com.khalid.pharmacy.category.CategoryRepository;
import com.khalid.pharmacy.common.ConflictException;
import com.khalid.pharmacy.common.NotFoundException;
import com.khalid.pharmacy.security.AuthUser;
import com.khalid.pharmacy.user.User;
import com.khalid.pharmacy.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ItemService {

    private final ItemRepository items;
    private final CategoryRepository categories;
    private final UserRepository users;

    public ItemService(ItemRepository items, CategoryRepository categories, UserRepository users) {
        this.items = items;
        this.categories = categories;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<ItemResponse> findAll(Integer categoryId) {
        List<Item> found = categoryId == null
                ? items.findAll()
                : items.findByCategoryId(categoryId);
        return found.stream().map(ItemResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ItemResponse findOne(Integer id) {
        return items.findById(id)
                .map(ItemResponse::from)
                .orElseThrow(() -> new NotFoundException("الصنف رقم " + id + " مش موجود"));
    }

    @Transactional
    public ItemResponse create(ItemRequest request, AuthUser me) {
        Category category = categoryOr404(request.getCategoryId());
        // المستخدم بييجي من التوكن، مش من الـ body
        User creator = users.findById(me.id())
                .orElseThrow(() -> new NotFoundException("المستخدم رقم " + me.id() + " مش موجود"));

        String arabicName = normalizeName(request.getArabicName());
        String englishName = normalizeName(request.getEnglishName());
        String barcode = normalizeBarcode(request.getBarcode());

        assertNameIsFree(arabicName, category.getId(), null);
        assertBarcodeIsFree(barcode, null);

        Item item = new Item(arabicName, category, creator);
        item.setEnglishName(englishName);
        item.setBarcode(barcode);
        item.setQuantity(request.getQuantity());

        return ItemResponse.from(items.save(item));
    }

    @Transactional
    public ItemResponse update(Integer id, ItemUpdateRequest request) {
        Item item = items.findById(id)
                .orElseThrow(() -> new NotFoundException("الصنف رقم " + id + " مش موجود"));
        Category category = categoryOr404(request.getCategoryId());

        String arabicName = normalizeName(request.getArabicName());
        String englishName = normalizeName(request.getEnglishName());
        String barcode = normalizeBarcode(request.getBarcode());

        assertNameIsFree(arabicName, category.getId(), id);
        assertBarcodeIsFree(barcode, id);

        item.setArabicName(arabicName);
        item.setEnglishName(englishName);
        item.setBarcode(barcode);
        item.setCategory(category);

        return ItemResponse.from(item);
    }

    private Category categoryOr404(Integer categoryId) {
        return categories.findById(categoryId)
                .orElseThrow(() -> new NotFoundException("التصنيف رقم " + categoryId + " مش موجود"));
    }

    /**
     * الفحص ده بيطلع رسالة واضحة للمستخدم، لكنه مش ضمان: طلبين في نفس اللحظة ممكن
     * يعدوا الفحص مع بعض. الضمان الحقيقي هو الـ unique constraint في الداتابيز،
     * و DataIntegrityViolationException في الـ handler هي اللي بتمسك الحالة دي.
     */
    private void assertNameIsFree(String arabicName, Integer categoryId, Integer excludedItemId) {
        boolean taken = excludedItemId == null
                ? items.existsByArabicNameAndCategoryId(arabicName, categoryId)
                : items.existsByArabicNameAndCategoryIdAndIdNot(arabicName, categoryId, excludedItemId);

        if (taken) {
            throw new ConflictException("فيه صنف اسمه \"" + arabicName + "\" في التصنيف ده بالفعل");
        }
    }

    private void assertBarcodeIsFree(String barcode, Integer excludedItemId) {
        if (barcode == null) {
            return;
        }
        boolean taken = excludedItemId == null
                ? items.existsByBarcode(barcode)
                : items.existsByBarcodeAndIdNot(barcode, excludedItemId);

        if (taken) {
            throw new ConflictException("الباركود " + barcode + " مستخدم في صنف تاني");
        }
    }

    /**
     * تنضيف الأسماء: trim، وبعدين مسافة واحدة بين كل كلمة واللي بعدها.
     * النص اللي بيبقى فاضي بعد التنضيف بيرجع null.
     */
    static String normalizeName(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        if (trimmed.isEmpty()) {
            return null;
        }
        return trimmed.replaceAll("\\s+", " ");
    }

    /**
     * الباركود: المسافات بتتشال منه خالص، من أوله وآخره ومن النص.
     * "  6221 0412  " بتبقى "62210412".
     */
    static String normalizeBarcode(String value) {
        if (value == null) {
            return null;
        }
        String cleaned = value.replaceAll("\\s+", "");
        return cleaned.isEmpty() ? null : cleaned;
    }
}
