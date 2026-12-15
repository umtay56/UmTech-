package com.umtech.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** One cart line. The price is NOT sent: the server always uses the price in the database. */
public record OrderItemRequest(
        @NotNull Long productId,
        @NotNull @Min(1) @Max(99) Integer quantity) {
}
