package com.khalid.pharmacy.item;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * تعديل صنف موجود.
 *
 * مفيش quantity هنا عن قصد: الكمية بتتغير من الحركات بس، ولو خليت حد يعدلها من
 * هنا، هتبقى رقم مستقل عن records وهيتناقض معاها.
 *
 * ومفيش createdById كمان، لأن اللي أضاف الصنف مش بيتغير.
 */
public class ItemUpdateRequest {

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
}
