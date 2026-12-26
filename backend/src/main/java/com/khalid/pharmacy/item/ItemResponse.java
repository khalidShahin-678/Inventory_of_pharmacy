package com.khalid.pharmacy.item;

import com.khalid.pharmacy.user.User;

import java.time.Instant;

public record ItemResponse(
        Integer id,
        String barcode,
        String arabicName,
        String englishName,
        Integer quantity,
        Integer categoryId,
        String categoryName,
        Integer createdById,
        String createdByName,
        Instant createdAt
) {

    public static ItemResponse from(Item item) {
        User creator = item.getCreatedBy();
        return new ItemResponse(
                item.getId(),
                item.getBarcode(),
                item.getArabicName(),
                item.getEnglishName(),
                item.getQuantity(),
                item.getCategory().getId(),
                item.getCategory().getName(),
                creator == null ? null : creator.getId(),
                creator == null ? null : creator.getName(),
                item.getCreatedAt()
        );
    }
}
