package com.khalid.pharmacy.record;

import com.khalid.pharmacy.invoice.Invoice;
import com.khalid.pharmacy.item.Item;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * سطر حركة: صنف + كمية داخل فاتورة.
 * الكلاس اسمه StockRecord مش Record، لأن java.lang.Record موجود من Java 16 وهيتعارض معاه.
 * الجدول اسمه records زي ما هو.
 *
 * الكمية قبل وبعد الحركة متسجلين على السطر نفسه، عشان مراجعة المخزن تبقى ممكنة
 * من غير إعادة حساب الرصيد من أول الشهر.
 */
@Entity
@Table(name = "records")
public class StockRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "item_id", nullable = false)
    private Item item;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "invoice_id", nullable = false)
    private Invoice invoice;

    @Column(nullable = false)
    private Integer quantity;

    /** كمية الصنف اللي كانت موجودة قبل الحركة. */
    @Column(name = "qty_before", nullable = false)
    private Integer qtyBefore;

    /** كمية الصنف بعد الحركة. */
    @Column(name = "qty_after", nullable = false)
    private Integer qtyAfter;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected StockRecord() {
    }

    public StockRecord(Item item, Invoice invoice, Integer quantity, Integer qtyBefore, Integer qtyAfter) {
        this.item = item;
        this.invoice = invoice;
        this.quantity = quantity;
        this.qtyBefore = qtyBefore;
        this.qtyAfter = qtyAfter;
    }

    public Integer getId() {
        return id;
    }

    public Item getItem() {
        return item;
    }

    public void setItem(Item item) {
        this.item = item;
    }

    public Invoice getInvoice() {
        return invoice;
    }

    public void setInvoice(Invoice invoice) {
        this.invoice = invoice;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public Integer getQtyBefore() {
        return qtyBefore;
    }

    public void setQtyBefore(Integer qtyBefore) {
        this.qtyBefore = qtyBefore;
    }

    public Integer getQtyAfter() {
        return qtyAfter;
    }

    public void setQtyAfter(Integer qtyAfter) {
        this.qtyAfter = qtyAfter;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
