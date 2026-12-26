package com.khalid.pharmacy.invoice;

import com.khalid.pharmacy.record.RecordResponse;

import java.time.Instant;
import java.util.List;

public record InvoiceResponse(
        Integer id,
        String type,
        Integer userId,
        String userName,
        Instant createdAt,
        List<RecordResponse> records
) {
}
