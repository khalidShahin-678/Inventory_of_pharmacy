package com.khalid.pharmacy.invoice;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface InvoiceRepository extends JpaRepository<Invoice, Integer> {

    List<Invoice> findByUserId(Integer userId);

    /**
     * أحدث الفواتير مع عدد سطورها ومجموع كمياتها، في استعلام واحد بدل ما نلف على كل فاتورة.
     */
    @Query("""
            select new com.khalid.pharmacy.invoice.InvoiceSummary(
                       i.id, i.type, i.status, u.name, i.createdAt,
                       count(r.id), coalesce(sum(r.quantity), 0))
            from Invoice i
            join i.user u
            left join StockRecord r on r.invoice = i
            group by i.id, i.type, i.status, u.name, i.createdAt
            order by i.createdAt desc
            """)
    List<InvoiceSummary> findRecentSummaries();

    /** نفس الملخص بس لحالة معينة، وهي اللي شاشة الطلبات المعلقة بتستخدمها. */
    @Query("""
            select new com.khalid.pharmacy.invoice.InvoiceSummary(
                       i.id, i.type, i.status, u.name, i.createdAt,
                       count(r.id), coalesce(sum(r.quantity), 0))
            from Invoice i
            join i.user u
            left join StockRecord r on r.invoice = i
            where i.status = :status
            group by i.id, i.type, i.status, u.name, i.createdAt
            order by i.createdAt desc
            """)
    List<InvoiceSummary> findSummariesByStatus(@Param("status") InvoiceStatus status);
}
