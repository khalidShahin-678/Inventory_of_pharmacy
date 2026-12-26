package com.khalid.pharmacy.invoice;

import com.khalid.pharmacy.record.RecordRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public class InvoiceRequest {

    /**
     * وصف حر للي بيستخدم النظام: بيع، شراء، مرتجع...
     * اختياري، ولو مش مبعوت بياخد "سحب" أو "إضافة" حسب العملية.
     * الاتجاه نفسه (زيادة ولا نقص) بيتحدد من الـ endpoint، مش من النص ده،
     * لأن "مرتجع" مثلاً ممكن يكون في الاتجاهين.
     */
    @Size(max = 30, message = "نوع الفاتورة لازم يكون 30 حرف أو أقل")
    private String type;

    @NotNull(message = "المستخدم اللي بيعمل الحركة مطلوب")
    private Integer userId;

    @NotEmpty(message = "الفاتورة لازم يكون فيها سطر واحد على الأقل")
    @Valid
    private List<RecordRequest> records;

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
    }

    public List<RecordRequest> getRecords() {
        return records;
    }

    public void setRecords(List<RecordRequest> records) {
        this.records = records;
    }
}
