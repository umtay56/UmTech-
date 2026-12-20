package com.umtech.dto;

import com.umtech.entity.OptionType;
import com.umtech.repository.CatalogRow;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

public record CatalogCardDto(Long groupId, Long productId, String name, Long categoryId, String categoryName,
                             OptionType optionType, int optionCount, BigDecimal price, boolean fromPrice,
                             boolean inStock, int stockQuantity, String imageUrl, String color) {
    private static final Comparator<CatalogRow> BEST_OPTION =
            Comparator.comparing((CatalogRow r) -> r.stockQuantity() == 0)
                    .thenComparing(CatalogRow::price)
                    .thenComparing(CatalogRow::productId);

    public static CatalogCardDto from(List<CatalogRow> rows) {
        CatalogRow best = rows.stream().min(BEST_OPTION).orElseThrow();
        BigDecimal min = rows.stream().map(CatalogRow::price).min(BigDecimal::compareTo).orElseThrow();
        BigDecimal max = rows.stream().map(CatalogRow::price).max(BigDecimal::compareTo).orElseThrow();
        boolean inStock = rows.stream().anyMatch(r -> r.stockQuantity() > 0);
        String name = best.optionType() == OptionType.DEVICE && rows.size() == 1
                ? best.productName() : best.groupName();
        String color = best.optionType() == OptionType.COLOR && best.optionName() != null
                ? best.optionName() : best.color();
        return new CatalogCardDto(best.groupId(), best.productId(), name, best.categoryId(), best.categoryName(),
                best.optionType(), rows.size(), min, min.compareTo(max) != 0, inStock, best.stockQuantity(),
                best.imageUrl(), color);
    }
}
