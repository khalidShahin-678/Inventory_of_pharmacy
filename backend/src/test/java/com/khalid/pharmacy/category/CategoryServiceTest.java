package com.khalid.pharmacy.category;

import com.khalid.pharmacy.common.ConflictException;
import com.khalid.pharmacy.common.NotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CategoryServiceTest {

    @Mock
    private CategoryRepository categories;

    @InjectMocks
    private CategoryService service;

    @Test
    void createTrimsTheName() {
        when(categories.existsByName("أدوية")).thenReturn(false);
        when(categories.save(any(Category.class))).thenAnswer(call -> call.getArgument(0));

        CategoryRequest request = new CategoryRequest();
        request.setName("  أدوية  ");

        service.create(request);

        ArgumentCaptor<Category> saved = ArgumentCaptor.forClass(Category.class);
        verify(categories).save(saved.capture());
        assertEquals("أدوية", saved.getValue().getName());
    }

    @Test
    void createRefusesADuplicateName() {
        when(categories.existsByName("أدوية")).thenReturn(true);

        CategoryRequest request = new CategoryRequest();
        request.setName("أدوية");

        assertThrows(ConflictException.class, () -> service.create(request));
        verify(categories, never()).save(any(Category.class));
    }

    @Test
    void findOneThrowsWhenMissing() {
        when(categories.findById(9)).thenReturn(Optional.empty());
        assertThrows(NotFoundException.class, () -> service.findOne(9));
    }
}
