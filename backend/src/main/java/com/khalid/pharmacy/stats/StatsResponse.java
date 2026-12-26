package com.khalid.pharmacy.stats;

import java.util.List;

public record StatsResponse(
        long totalItems,
        long totalQuantity,
        long outOfStock,
        long lowStock,
        long totalInvoices,
        long totalRecords,
        long movementsLast7Days,
        List<LowStockItem> lowStockItems,
        List<TopItem> topItems
) {

    /** صنف كميته على وشك تخلص. */
    public record LowStockItem(Integer id, String arabicName, String categoryName, int quantity) {
    }

    /** أكتر الأصناف اللي اتحركت في المخزن. */
    public record TopItem(Integer id, String arabicName, long movedQuantity) {
    }
}
