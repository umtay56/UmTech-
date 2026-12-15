package com.umtech.dto;

import com.umtech.entity.Order;
import com.umtech.entity.OrderStatus;
import com.umtech.entity.PaymentStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/** One order with its lines, for the order history page and the admin order list. */
public record OrderDto(Long id, String orderNumber, OrderStatus status, PaymentStatus paymentStatus,
                       BigDecimal totalAmount, String shippingAddress, LocalDateTime createdAt,
                       String customerName, String customerEmail, List<OrderItemDto> items) {

    public static OrderDto from(Order o) {
        return new OrderDto(o.getId(), o.getOrderNumber(), o.getStatus(), o.getPaymentStatus(),
                o.getTotalAmount(), o.getShippingAddress(), o.getCreatedAt(),
                o.getUser().getFullName(), o.getUser().getEmail(),
                o.getItems().stream().map(OrderItemDto::from).toList());
    }
}
