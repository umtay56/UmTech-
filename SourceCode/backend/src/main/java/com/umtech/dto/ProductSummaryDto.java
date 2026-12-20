package com.umtech.dto;

import com.umtech.entity.Product;

import java.math.BigDecimal;

public record ProductSummaryDto(Long id, String sku, String name, Long categoryId, String categoryName,
                                String color, String variant, BigDecimal price, int stockQuantity,
                                String imageUrl, boolean active, String optionName) {
    public static ProductSummaryDto from(Product p) {
        return new ProductSummaryDto(p.getId(), p.getSku(), p.getName(),
                p.getCategory().getId(), p.getCategory().getName(),
                p.getColor(), p.getVariant(), p.getPrice(), p.getStockQuantity(), p.getImageUrl(),
                p.isActive(), p.getOptionName());
    }
}
