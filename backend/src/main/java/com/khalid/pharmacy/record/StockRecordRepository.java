package com.khalid.pharmacy.record;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.List;

public interface StockRecordRepository extends JpaRepository<StockRecord, Integer> {

    /** السطور بتاعة فاتورة معينة، وهي الطريقة اللي بنجيب بيها الفاتورة بسطورها. */
    List<StockRecord> findByInvoiceId(Integer invoiceId);

    long countByCreatedAtAfter(Instant instant);

    /** أكتر الأصناف حركة، للتحليلات. */
    @Query("""
            select r.item.id, r.item.arabicName, sum(r.quantity)
            from StockRecord r
            group by r.item.id, r.item.arabicName
            order by sum(r.quantity) desc
            """)
    List<Object[]> findTopMoved(Pageable pageable);
}
