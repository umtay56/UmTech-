package com.umtech.dto;

import com.umtech.entity.OptionType;
import com.umtech.repository.CatalogRow;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

/**
 * One card in the shop: a listing with the options that match the current filters.
 * productId is the option the card opens (the cheapest one in stock).
 * fromPrice is true when the options have different prices ("from ₺179").
 * color is the color of that option (used to tint the drawing when there is no photo).
 */
public record CatalogCardDto(Long groupId, Long productId, String name, Long categoryId, String categoryName,
                             OptionType optionType, int optionCount, BigDecimal price, boolean fromPrice,
                             boolean inStock, int stockQuantity, String imageUrl, String color) {

    private static final Comparator<CatalogRow> BEST_OPTION =
            Comparator.comparing((CatalogRow r) -> r.stockQuantity() == 0)
                    .thenComparing(CatalogRow::price)
                    .thenComparing(CatalogRow::productId);

    /** rows: the matching products of one listing (never empty). */
    public static CatalogCardDto from(List<CatalogRow> rows) {
        CatalogRow best = rows.stream().min(BEST_OPTION).orElseThrow();
        BigDecimal min = rows.stream().map(CatalogRow::price).min(BigDecimal::compareTo).orElseThrow();
        BigDecimal max = rows.stream().map(CatalogRow::price).max(BigDecimal::compareTo).orElseThrow();
        boolean inStock = rows.stream().anyMatch(r -> r.stockQuantity() > 0);
        // A device listing filtered down to one device reads better with its full name,
        // e.g. "Clear Case for Galaxy A54" on the Galaxy A54 page.
        String name = best.optionType() == OptionType.DEVICE && rows.size() == 1
                ? best.productName() : best.groupName();
        String color = best.optionType() == OptionType.COLOR && best.optionName() != null
                ? best.optionName() : best.color();
        return new CatalogCardDto(best.groupId(), best.productId(), name, best.categoryId(), best.categoryName(),
                best.optionType(), rows.size(), min, min.compareTo(max) != 0, inStock, best.stockQuantity(),
                best.imageUrl(), color);
    }
}
