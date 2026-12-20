package com.umtech.dto;

import com.umtech.entity.MovementType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record StockUpdateRequest(
        @NotNull MovementType movementType,
        @NotNull @Min(0) @Max(100000) Integer quantity,
        @Size(max = 300) String reason) {
}
