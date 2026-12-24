package com.khalid.pharmacy.item;

import com.khalid.pharmacy.item.Item;

import java.time.Instant;

public record ItemResponse(
        Integer id,
        String name,
        Integer quantity,
        Integer categoryId,
        String categoryName,
        Instant createdAt
) {

    public static ItemResponse from(Item item) {
        return new ItemResponse(
                item.getId(),
                item.getName(),
                item.getQuantity(),
                item.getCategory().getId(),
                item.getCategory().getName(),
                item.getCreatedAt()
        );
    }
}
