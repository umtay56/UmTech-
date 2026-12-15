package com.umtech.dto;

import com.umtech.entity.Category;
import com.umtech.entity.ProductType;

public record CategoryDto(Long id, String name, String slug, String description, ProductType productType) {

    public static CategoryDto from(Category c) {
        return new CategoryDto(c.getId(), c.getName(), c.getSlug(), c.getDescription(), c.getProductType());
    }
}
