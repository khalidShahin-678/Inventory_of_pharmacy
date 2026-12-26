package com.khalid.pharmacy.common;

/**
 * مشكلة في سطر واحد جوه فاتورة.
 *
 * @param position موقع السطر في الفاتورة اللي اتبعتت، بيبدأ من 1
 */
public record RecordProblem(
        int position,
        Integer itemId,
        String itemName,
        int requested,
        int available,
        String message
) {
}
