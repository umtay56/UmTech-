package com.umtech.dto;

import com.umtech.entity.OrderItem;

import java.math.BigDecimal;

public record OrderItemDto(Long productId, String productName, String sku, int quantity,
                           BigDecimal unitPrice, BigDecimal lineTotal) {

    public static OrderItemDto from(OrderItem i) {
        return new OrderItemDto(i.getProduct().getId(), i.getProductName(), i.getSku(), i.getQuantity(),
                i.getUnitPrice(), i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity())));
    }
}
