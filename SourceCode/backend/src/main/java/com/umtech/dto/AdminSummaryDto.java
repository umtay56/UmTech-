package com.umtech.dto;

import com.umtech.entity.OrderStatus;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/** Numbers for the first screen of the admin panel. */
public record AdminSummaryDto(BigDecimal revenue,
                              long orderCount,
                              long openOrders,
                              Map<OrderStatus, Long> ordersByStatus,
                              long customerCount,
                              long activeProducts,
                              long lowStockCount,
                              long outOfStockCount,
                              long unansweredQuestions,
                              int lowStockLimit,
                              List<OrderDto> recentOrders,
                              List<ProductSummaryDto> lowStockProducts) {
}
