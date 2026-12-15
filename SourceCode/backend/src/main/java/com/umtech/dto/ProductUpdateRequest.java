package com.umtech.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.util.List;

/**
 * Admin product edit. SKU and stock are not changed here:
 * stock only changes through the stock endpoint, so every change is recorded in stock_movements.
 */
public record ProductUpdateRequest(
        @NotBlank @Size(max = 200) String name,
        @Size(max = 1000) String description,
        @NotNull Long categoryId,
        @Size(max = 40) String color,
        @Size(max = 80) String variant,
        @NotNull @DecimalMin("0.00") @Digits(integer = 10, fraction = 2) BigDecimal price,
        @Size(max = 500) String imageUrl,
        @NotNull Boolean active,
        List<Long> compatibleDeviceIds,
        @Size(max = 120) String optionName) {
}
