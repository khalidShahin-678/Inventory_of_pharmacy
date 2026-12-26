package com.khalid.pharmacy.record;

public record RecordResponse(
        Integer id,
        Integer itemId,
        String arabicName,
        String englishName,
        Integer quantity,
        Integer qtyBefore,
        Integer qtyAfter
) {

    public static RecordResponse from(StockRecord record) {
        return new RecordResponse(
                record.getId(),
                record.getItem().getId(),
                record.getItem().getArabicName(),
                record.getItem().getEnglishName(),
                record.getQuantity(),
                record.getQtyBefore(),
                record.getQtyAfter()
        );
    }
}
