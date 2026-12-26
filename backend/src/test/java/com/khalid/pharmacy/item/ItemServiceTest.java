package com.khalid.pharmacy.item;

import com.khalid.pharmacy.category.Category;
import com.khalid.pharmacy.category.CategoryRepository;
import com.khalid.pharmacy.common.ConflictException;
import com.khalid.pharmacy.common.NotFoundException;
import com.khalid.pharmacy.security.AuthUser;
import com.khalid.pharmacy.user.Role;
import com.khalid.pharmacy.user.User;
import com.khalid.pharmacy.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ItemServiceTest {

    /** المستخدم اللي جاي من التوكن في التستات. */
    private static final AuthUser ME = new AuthUser(1, "khalid", Role.NORMAL_USER);

    @Mock
    private ItemRepository items;

    @Mock
    private CategoryRepository categories;

    @Mock
    private UserRepository users;

    @InjectMocks
    private ItemService service;

    private static Category category(Integer id, String name) {
        Category category = new Category(name);
        ReflectionTestUtils.setField(category, "id", id);
        return category;
    }

    private static User user(Integer id, String name) {
        User user = new User(name, "$2a$10$abcdefghijklmnopqrstuv");
        ReflectionTestUtils.setField(user, "id", id);
        return user;
    }

    private static Item item(Integer id, String arabicName, Category category, User creator) {
        Item item = new Item(arabicName, category, creator);
        ReflectionTestUtils.setField(item, "id", id);
        return item;
    }

    private static ItemRequest createRequest(String arabic, String english, String barcode, int categoryId) {
        ItemRequest r = new ItemRequest();
        r.setArabicName(arabic);
        r.setEnglishName(english);
        r.setBarcode(barcode);
        r.setCategoryId(categoryId);
        r.setQuantity(10);
        return r;
    }

    private static ItemUpdateRequest updateRequest(String arabic, String english, String barcode, int categoryId) {
        ItemUpdateRequest r = new ItemUpdateRequest();
        r.setArabicName(arabic);
        r.setEnglishName(english);
        r.setBarcode(barcode);
        r.setCategoryId(categoryId);
        return r;
    }

    @Test
    void createRefusesADuplicateNameInsideTheSameCategory() {
        when(categories.findById(1)).thenReturn(Optional.of(category(1, "أدوية")));
        when(users.findById(1)).thenReturn(Optional.of(user(1, "khalid")));
        when(items.existsByArabicNameAndCategoryId("بنادول", 1)).thenReturn(true);

        ConflictException ex = assertThrows(ConflictException.class,
                () -> service.create(createRequest("  بنادول  ", "Panadol", null, 1), ME));

        assertTrue(ex.getMessage().contains("بنادول"));
        verify(items, never()).save(any(Item.class));
    }

    @Test
    void createRefusesABarcodeThatIsAlreadyUsed() {
        when(categories.findById(1)).thenReturn(Optional.of(category(1, "أدوية")));
        when(users.findById(1)).thenReturn(Optional.of(user(1, "khalid")));
        when(items.existsByArabicNameAndCategoryId("أسبرين", 1)).thenReturn(false);
        when(items.existsByBarcode("62210412")).thenReturn(true);

        ConflictException ex = assertThrows(ConflictException.class,
                () -> service.create(createRequest("أسبرين", "Aspirin", " 6221 0412 ", 1), ME));

        assertTrue(ex.getMessage().contains("62210412"));
        verify(items, never()).save(any(Item.class));
    }

    @Test
    void createSkipsTheBarcodeCheckWhenNoBarcodeWasSent() {
        when(categories.findById(1)).thenReturn(Optional.of(category(1, "أدوية")));
        when(users.findById(1)).thenReturn(Optional.of(user(1, "khalid")));
        when(items.existsByArabicNameAndCategoryId("أسبرين", 1)).thenReturn(false);
        when(items.save(any(Item.class))).thenAnswer(call -> call.getArgument(0));

        service.create(createRequest("أسبرين", "Aspirin", "   ", 1), ME);

        verify(items, never()).existsByBarcode(any());
        verify(items).save(any(Item.class));
    }

    @Test
    void createFailsWhenTheCategoryIsMissing() {
        when(categories.findById(7)).thenReturn(Optional.empty());
        assertThrows(NotFoundException.class,
                () -> service.create(createRequest("بنادول", "Panadol", null, 7), ME));
    }

    @Test
    void createFailsWhenTheUserIsMissing() {
        when(categories.findById(1)).thenReturn(Optional.of(category(1, "أدوية")));
        when(users.findById(1)).thenReturn(Optional.empty());
        assertThrows(NotFoundException.class,
                () -> service.create(createRequest("بنادول", "Panadol", null, 1), ME));
    }

    @Test
    void updateRefusesANameTakenByAnotherItemInTheSameCategory() {
        Category cat = category(1, "أدوية");
        Item existing = item(5, "بنادول", cat, user(1, "khalid"));
        when(items.findById(5)).thenReturn(Optional.of(existing));
        when(categories.findById(1)).thenReturn(Optional.of(cat));
        when(items.existsByArabicNameAndCategoryIdAndIdNot("أسبرين", 1, 5)).thenReturn(true);

        assertThrows(ConflictException.class,
                () -> service.update(5, updateRequest("أسبرين", "Aspirin", null, 1)));
    }

    @Test
    void updateRefusesABarcodeTakenByAnotherItem() {
        Category cat = category(1, "أدوية");
        Item existing = item(5, "بنادول", cat, user(1, "khalid"));
        when(items.findById(5)).thenReturn(Optional.of(existing));
        when(categories.findById(1)).thenReturn(Optional.of(cat));
        when(items.existsByArabicNameAndCategoryIdAndIdNot("بنادول", 1, 5)).thenReturn(false);
        when(items.existsByBarcodeAndIdNot("62210412", 5)).thenReturn(true);

        assertThrows(ConflictException.class,
                () -> service.update(5, updateRequest("بنادول", "Panadol", "62210412", 1)));
    }

    @Test
    void updateAllowsKeepingItsOwnNameAndBarcode() {
        Category cat = category(1, "أدوية");
        User creator = user(1, "khalid");
        Item existing = item(5, "بنادول", cat, creator);
        when(items.findById(5)).thenReturn(Optional.of(existing));
        when(categories.findById(1)).thenReturn(Optional.of(cat));
        when(items.existsByArabicNameAndCategoryIdAndIdNot("بنادول", 1, 5)).thenReturn(false);
        when(items.existsByBarcodeAndIdNot("62210412", 5)).thenReturn(false);

        ItemResponse response = service.update(5, updateRequest(" بنادول ", "Panadol Extra", "62210412", 1));

        assertEquals("بنادول", response.arabicName());
        assertEquals("Panadol Extra", response.englishName());
        assertEquals(1, response.createdById(), "اللي أضاف الصنف مش بيتغير");
    }

    @Test
    void updateNeverTouchesTheQuantity() {
        Category cat = category(1, "أدوية");
        Item existing = item(5, "بنادول", cat, user(1, "khalid"));
        existing.setQuantity(42);
        when(items.findById(5)).thenReturn(Optional.of(existing));
        when(categories.findById(1)).thenReturn(Optional.of(cat));
        when(items.existsByArabicNameAndCategoryIdAndIdNot("بنادول", 1, 5)).thenReturn(false);

        ItemResponse response = service.update(5, updateRequest("بنادول", "Panadol", null, 1));

        assertEquals(42, response.quantity());
    }
}
