package com.khalid.pharmacy.invoice;

/**
 * حالة الفاتورة.
 * PENDING: جاية من الموبايل ومستنية تأكيد من الكمبيوتر، وأرصدة الأصناف لسه ما اتلمستش.
 * CONFIRMED: اتأكدت والأرصدة اتخصمت.
 * REJECTED: اترفضت، ومفيش أي تغيير في المخزن.
 */
public enum InvoiceStatus {
    PENDING,
    CONFIRMED,
    REJECTED
}
