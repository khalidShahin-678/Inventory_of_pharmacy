package com.khalid.pharmacy.category;

import com.khalid.pharmacy.common.ConflictException;
import com.khalid.pharmacy.common.NotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categories;

    public CategoryService(CategoryRepository categories) {
        this.categories = categories;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> findAll() {
        return categories.findAll().stream().map(CategoryResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public CategoryResponse findOne(Integer id) {
        return categories.findById(id)
                .map(CategoryResponse::from)
                .orElseThrow(() -> new NotFoundException("التصنيف رقم " + id + " مش موجود"));
    }

    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        String name = request.getName().trim();
        if (categories.existsByName(name)) {
            throw new ConflictException("فيه تصنيف اسمه " + name + " بالفعل");
        }
        return CategoryResponse.from(categories.save(new Category(name)));
    }

    @Transactional
    public CategoryResponse rename(Integer id, CategoryRequest request) {
        Category category = categories.findById(id)
                .orElseThrow(() -> new NotFoundException("التصنيف رقم " + id + " مش موجود"));

        String name = request.getName().trim();
        if (!name.equals(category.getName()) && categories.existsByName(name)) {
            throw new ConflictException("فيه تصنيف اسمه " + name + " بالفعل");
        }
        category.setName(name);
        return CategoryResponse.from(category);
    }
}
