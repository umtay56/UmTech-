package com.umtech.controller;

import com.umtech.dto.OrderDto;
import com.umtech.dto.OrderStatusRequest;
import com.umtech.dto.PageResponse;
import com.umtech.entity.OrderStatus;
import com.umtech.security.AuthenticatedUser;
import com.umtech.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** Admin view of all orders. */
@RestController
@RequestMapping("/api/admin/orders")
@PreAuthorize("hasRole('ADMIN')")
public class AdminOrderController {

    private final OrderService orderService;

    public AdminOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public PageResponse<OrderDto> list(@RequestParam(required = false) OrderStatus status,
                                       @RequestParam(defaultValue = "0") int page,
                                       @RequestParam(defaultValue = "20") int size) {
        return orderService.findAll(status, page, size);
    }

    @PatchMapping("/{id}/status")
    public OrderDto updateStatus(@AuthenticationPrincipal AuthenticatedUser admin, @PathVariable Long id,
                                 @Valid @RequestBody OrderStatusRequest request) {
        return orderService.updateStatus(admin, id, request.status());
    }
}
