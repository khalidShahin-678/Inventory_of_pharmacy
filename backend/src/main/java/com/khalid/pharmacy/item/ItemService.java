package com.khalid.pharmacy.item;

import com.khalid.pharmacy.category.Category;
import com.khalid.pharmacy.category.CategoryRepository;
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

        Item item = new Item(request.getName().trim(), category);
        item.setQuantity(request.getQuantity());

        return ItemResponse.from(items.save(item));
    }
}
