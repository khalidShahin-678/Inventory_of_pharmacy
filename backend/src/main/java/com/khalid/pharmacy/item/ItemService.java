package com.khalid.pharmacy.item;

import com.khalid.pharmacy.category.Category;
import com.khalid.pharmacy.category.CategoryRepository;
import com.khalid.pharmacy.common.ConflictException;
import com.khalid.pharmacy.common.NotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ItemService {

    private final ItemRepository items;
    private final CategoryRepository categories;

    public ItemService(ItemRepository items, CategoryRepository categories) {
        this.items = items;
        this.categories = categories;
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
    public ItemResponse create(ItemRequest request) {
        Category category = categories.findById(request.getCategoryId())
                .orElseThrow(() -> new NotFoundException("التصنيف رقم " + request.getCategoryId() + " مش موجود"));

        String arabicName = normalizeName(request.getArabicName());
        String englishName = normalizeName(request.getEnglishName());
        String barcode = normalizeBarcode(request.getBarcode());

        // الفحص ده بيطلع رسالة واضحة للمستخدم. لكنه مش ضمان، لأن طلبين في نفس اللحظة
        // ممكن يعدوا الفحص مع بعض. الضمان الحقيقي هو الـ unique constraint في الداتابيز.
        if (items.existsByArabicNameAndCategoryId(arabicName, category.getId())) {
            throw new ConflictException(
                    "فيه صنف اسمه \"" + arabicName + "\" في التصنيف ده بالفعل");
        }
        if (barcode != null && items.existsByBarcode(barcode)) {
            throw new ConflictException("الباركود " + barcode + " مستخدم في صنف تاني");
        }

        Item item = new Item(arabicName, category);
        item.setEnglishName(englishName);
        item.setBarcode(barcode);
        item.setQuantity(request.getQuantity());

        return ItemResponse.from(items.save(item));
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
