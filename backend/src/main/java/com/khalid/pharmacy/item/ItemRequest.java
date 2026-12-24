package com.khalid.pharmacy.item;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public class ItemRequest {

    @NotBlank(message = "اسم الصنف مطلوب")
    @Size(max = 180, message = "اسم الصنف لازم يكون 180 حرف أو أقل")
    private String name;

    @NotNull(message = "التصنيف مطلوب")
    private Integer categoryId;

    @NotNull(message = "الكمية مطلوبة")
    @PositiveOrZero(message = "الكمية مبتقبلش تكون سالبة")
    private Integer quantity = 0;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Integer getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Integer categoryId) {
        this.categoryId = categoryId;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }
}
