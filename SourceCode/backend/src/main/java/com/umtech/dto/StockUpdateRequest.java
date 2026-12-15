package com.umtech.dto;

import com.umtech.entity.MovementType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Admin stock change:
 *  STOCK_IN   - quantity is added
 *  STOCK_OUT  - quantity is removed (damaged, lost, ...)
 *  ADJUSTMENT - quantity becomes the new stock level (after counting)
 */
public record StockUpdateRequest(
        @NotNull MovementType movementType,
        @NotNull @Min(0) @Max(100000) Integer quantity,
        @Size(max = 300) String reason) {
}
