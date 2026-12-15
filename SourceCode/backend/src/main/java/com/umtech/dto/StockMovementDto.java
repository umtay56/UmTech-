package com.umtech.dto;

import com.umtech.entity.MovementType;
import com.umtech.entity.StockMovement;

import java.time.LocalDateTime;

/** quantity is the change: positive = stock added, negative = stock removed. */
public record StockMovementDto(Long id, MovementType movementType, int quantity, int previousStock,
                               int newStock, String reason, String performedBy, LocalDateTime createdAt) {

    public static StockMovementDto from(StockMovement m) {
        String by = m.getPerformedBy() == null ? "System" : m.getPerformedBy().getFullName();
        return new StockMovementDto(m.getId(), m.getMovementType(), m.getQuantity(), m.getPreviousStock(),
                m.getNewStock(), m.getReason(), by, m.getCreatedAt());
    }
}
