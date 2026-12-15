package com.umtech.dto;

import com.umtech.entity.ProductType;

import java.math.BigDecimal;

/** All filters of the shop catalog. Every field is optional (null = no filter). */
public record CatalogQuery(Long categoryId, Long deviceId, String text, ProductType productType,
                           boolean inStockOnly, BigDecimal minPrice, BigDecimal maxPrice, PartOrigin origin,
                           CatalogSort sort) {
}
