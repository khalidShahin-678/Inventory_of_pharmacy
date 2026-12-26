package com.khalid.pharmacy.invoice;

import java.time.Instant;

/** سطر واحد في قائمة الفواتير: الفاتورة ومجموع سطورها من غير ما نجيب السطور نفسها. */
public record InvoiceSummary(
        Integer id,
        String type,
        InvoiceStatus status,
        String userName,
        Instant createdAt,
        long lineCount,
        long totalQuantity
) {
}
