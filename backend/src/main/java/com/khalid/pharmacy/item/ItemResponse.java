package com.khalid.pharmacy.item;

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
        return new ItemResponse(
                item.getId(),
                item.getBarcode(),
                item.getArabicName(),
                item.getEnglishName(),
                item.getQuantity(),
                item.getCategory().getId(),
                item.getCategory().getName(),
                item.getCreatedBy().getId(),
                item.getCreatedBy().getName(),
                item.getCreatedAt()
        );
    }
}
