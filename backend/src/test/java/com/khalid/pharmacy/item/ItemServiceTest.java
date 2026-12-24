package com.khalid.pharmacy.item;

import com.khalid.pharmacy.category.Category;
import com.khalid.pharmacy.category.CategoryRepository;
import com.khalid.pharmacy.common.ConflictException;
import com.khalid.pharmacy.common.NotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ItemServiceTest {

    @Mock
    private ItemRepository items;

    @Mock
    private CategoryRepository categories;

    @InjectMocks
    private ItemService service;

    private static Category category(Integer id, String name) {
        Category category = new Category(name);
        ReflectionTestUtils.setField(category, "id", id);
        return category;
    }

    private static ItemRequest request(String arabic, String english, String barcode, int categoryId) {
        ItemRequest r = new ItemRequest();
        r.setArabicName(arabic);
        r.setEnglishName(english);
        r.setBarcode(barcode);
        r.setCategoryId(categoryId);
        r.setQuantity(10);
        return r;
    }

    @Test
    void createRefusesADuplicateNameInsideTheSameCategory() {
        when(categories.findById(1)).thenReturn(Optional.of(category(1, "أدوية")));
        when(items.existsByArabicNameAndCategoryId("بنادول", 1)).thenReturn(true);

        ConflictException ex = assertThrows(ConflictException.class,
                () -> service.create(request("  بنادول  ", "Panadol", null, 1)));

        assertTrue(ex.getMessage().contains("بنادول"));
        verify(items, never()).save(any(Item.class));
    }

    @Test
    void createRefusesABarcodeThatIsAlreadyUsed() {
        when(categories.findById(1)).thenReturn(Optional.of(category(1, "أدوية")));
        when(items.existsByArabicNameAndCategoryId("أسبرين", 1)).thenReturn(false);
        when(items.existsByBarcode("62210412")).thenReturn(true);

        ConflictException ex = assertThrows(ConflictException.class,
                () -> service.create(request("أسبرين", "Aspirin", " 6221 0412 ", 1)));

        // الباركود اتنضف قبل الفحص، عشان "6221 0412" و"62210412" يبقوا نفس الحاجة
        assertTrue(ex.getMessage().contains("62210412"));
        verify(items, never()).save(any(Item.class));
    }

    @Test
    void createSkipsTheBarcodeCheckWhenNoBarcodeWasSent() {
        when(categories.findById(1)).thenReturn(Optional.of(category(1, "أدوية")));
        when(items.existsByArabicNameAndCategoryId("أسبرين", 1)).thenReturn(false);
        when(items.save(any(Item.class))).thenAnswer(call -> call.getArgument(0));

        service.create(request("أسبرين", "Aspirin", "   ", 1));

        verify(items, never()).existsByBarcode(any());
        verify(items).save(any(Item.class));
    }

    @Test
    void createFailsWhenTheCategoryIsMissing() {
        when(categories.findById(7)).thenReturn(Optional.empty());
        assertThrows(NotFoundException.class,
                () -> service.create(request("بنادول", "Panadol", null, 7)));
    }
}
