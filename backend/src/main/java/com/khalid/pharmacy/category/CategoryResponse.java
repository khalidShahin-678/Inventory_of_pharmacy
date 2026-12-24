package com.khalid.pharmacy.category;

public record CategoryResponse(Integer id, String name) {

    public static CategoryResponse from(Category category) {
        return new CategoryResponse(category.getId(), category.getName());
    }
}
