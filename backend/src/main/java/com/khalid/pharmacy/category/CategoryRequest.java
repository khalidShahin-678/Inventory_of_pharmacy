package com.khalid.pharmacy.category;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class CategoryRequest {

    @NotBlank(message = "اسم التصنيف مطلوب")
    @Size(max = 120, message = "اسم التصنيف لازم يكون 120 حرف أو أقل")
    private String name;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }
}
