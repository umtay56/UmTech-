package com.umtech.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.util.List;

/**
 * Admin "Add product" form. With groupId the product becomes a new option of an existing
 * listing (optionName is then required, e.g. "Green" or "Galaxy A57"); without it, it gets its own listing.
 */
public record ProductCreateRequest(
        @NotBlank @Size(max = 40) String sku,
        @NotBlank @Size(max = 200) String name,
        @Size(max = 1000) String description,
        @NotNull Long categoryId,
        @Size(max = 40) String color,
        @Size(max = 80) String variant,
        @NotNull @DecimalMin("0.00") @Digits(integer = 10, fraction = 2) BigDecimal price,
        @NotNull @Min(0) @Max(100000) Integer stockQuantity,
        @Size(max = 500) String imageUrl,
        List<Long> compatibleDeviceIds,
        Long groupId,
        @Size(max = 120) String optionName) {
}
