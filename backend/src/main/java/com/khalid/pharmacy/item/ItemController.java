package com.khalid.pharmacy.item;

import com.khalid.pharmacy.security.AuthUser;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/items")
public class ItemController {

    private final ItemService itemService;

    public ItemController(ItemService itemService) {
        this.itemService = itemService;
    }

    /** كل الأصناف، أو أصناف تصنيف معين لو اتبعت categoryId. */
    @GetMapping
    public List<ItemResponse> list(@RequestParam(required = false) Integer categoryId) {
        return itemService.findAll(categoryId);
    }

    @GetMapping("/{id}")
    public ItemResponse get(@PathVariable Integer id) {
        return itemService.findOne(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ItemResponse create(@Valid @RequestBody ItemRequest request,
                               @AuthenticationPrincipal AuthUser me) {
        return itemService.create(request, me);
    }

    /** تعديل بيانات صنف موجود: للأدمن والصيدلي بس. */
    @PreAuthorize("hasAnyRole('ADMIN', 'PHARMACIST')")
    @PutMapping("/{id}")
    public ItemResponse update(@PathVariable Integer id, @Valid @RequestBody ItemUpdateRequest request) {
        return itemService.update(id, request);
    }
}
