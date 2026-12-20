package com.umtech.repository;

import com.umtech.entity.OptionType;

import java.math.BigDecimal;

public record CatalogRow(Long productId, String productName, String optionName, Long groupId, String groupName,
                         OptionType optionType, Long categoryId, String categoryName,
                         BigDecimal price, int stockQuantity, String imageUrl, String color) {
}
