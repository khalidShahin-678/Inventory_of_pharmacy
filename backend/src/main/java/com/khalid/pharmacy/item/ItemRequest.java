package com.khalid.pharmacy.item;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public class ItemRequest {

    /**
     * اختياري. المسافات بتتشال منه في الـ service قبل الحفظ.
     * لو الطلبات كلها EAN-13، ضيف @Pattern(regexp = "^[0-9]{13}$").
     */
    @Size(max = 64, message = "الباركود لازم يكون 64 حرف أو أقل")
    private String barcode;

    @NotBlank(message = "الاسم العربي مطلوب")
    @Size(max = 180, message = "الاسم العربي لازم يكون 180 حرف أو أقل")
    private String arabicName;

    @NotBlank(message = "الاسم الإنجليزي مطلوب")
    @Size(max = 180, message = "الاسم الإنجليزي لازم يكون 180 حرف أو أقل")
    private String englishName;

    @NotNull(message = "التصنيف مطلوب")
    private Integer categoryId;

    @NotNull(message = "المستخدم اللي بيضيف الصنف مطلوب")
    private Integer createdById;

    @NotNull(message = "الكمية مطلوبة")
    @PositiveOrZero(message = "الكمية مبتقبلش تكون سالبة")
    private Integer quantity = 0;

    public String getBarcode() {
        return barcode;
    }

    public void setBarcode(String barcode) {
        this.barcode = barcode;
    }

    public String getArabicName() {
        return arabicName;
    }

    public void setArabicName(String arabicName) {
        this.arabicName = arabicName;
    }

    public String getEnglishName() {
        return englishName;
    }

    public void setEnglishName(String englishName) {
        this.englishName = englishName;
    }

    public Integer getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Integer categoryId) {
        this.categoryId = categoryId;
    }

    public Integer getCreatedById() {
        return createdById;
    }

    public void setCreatedById(Integer createdById) {
        this.createdById = createdById;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }
}
