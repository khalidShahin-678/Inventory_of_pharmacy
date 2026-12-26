package com.khalid.pharmacy.stats;

import com.khalid.pharmacy.invoice.InvoiceRepository;
import com.khalid.pharmacy.item.ItemRepository;
import com.khalid.pharmacy.record.StockRecordRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class StatsService {

    /** أقل من أو يساوي الرقم ده يعتبر مخزون قليل. */
    private static final int LOW_STOCK_THRESHOLD = 5;

    private final ItemRepository items;
    private final InvoiceRepository invoices;
    private final StockRecordRepository records;

    public StatsService(ItemRepository items, InvoiceRepository invoices, StockRecordRepository records) {
        this.items = items;
        this.invoices = invoices;
        this.records = records;
    }

    @Transactional(readOnly = true)
    public StatsResponse overview() {
        Instant weekAgo = Instant.now().minus(7, ChronoUnit.DAYS);

        List<StatsResponse.LowStockItem> lowStock = items.findLowStock(LOW_STOCK_THRESHOLD, PageRequest.of(0, 10)).stream()
                .map(item -> new StatsResponse.LowStockItem(
                        item.getId(), item.getArabicName(), item.getCategory().getName(), item.getQuantity()))
                .toList();

        List<StatsResponse.TopItem> topItems = records.findTopMoved(PageRequest.of(0, 5)).stream()
                .map(row -> new StatsResponse.TopItem(
                        (Integer) row[0], (String) row[1], ((Number) row[2]).longValue()))
                .toList();

        return new StatsResponse(
                items.count(),
                items.sumQuantity(),
                items.countByQuantityLessThanEqual(0),
                items.countByQuantityGreaterThanAndQuantityLessThanEqual(0, LOW_STOCK_THRESHOLD),
                invoices.count(),
                records.count(),
                records.countByCreatedAtAfter(weekAgo),
                lowStock,
                topItems
        );
    }
}
