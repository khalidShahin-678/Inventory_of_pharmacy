package com.khalid.pharmacy.record;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StockRecordRepository extends JpaRepository<StockRecord, Integer> {

    /** السطور بتاعة فاتورة معينة، وهي الطريقة اللي بنجيب بيها الفاتورة بسطورها. */
    List<StockRecord> findByInvoiceId(Integer invoiceId);
}
