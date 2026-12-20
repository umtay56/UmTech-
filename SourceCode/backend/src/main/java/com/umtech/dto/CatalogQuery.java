package com.umtech.dto;

import com.umtech.entity.ProductType;

import java.math.BigDecimal;

public record CatalogQuery(Long categoryId, Long deviceId, String text, ProductType productType,
                           boolean inStockOnly, BigDecimal minPrice, BigDecimal maxPrice, PartOrigin origin,
                           CatalogSort sort) {
}
