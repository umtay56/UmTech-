package com.umtech.controller;

import com.umtech.dto.CreateOrderRequest;
import com.umtech.dto.OrderDto;
import com.umtech.security.AuthenticatedUser;
import com.umtech.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Checkout and the customer's order history. Requires a registered user. */
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderDto placeOrder(@AuthenticationPrincipal AuthenticatedUser user,
                               @Valid @RequestBody CreateOrderRequest request) {
        return orderService.placeOrder(user, request);
    }

    /** Order history page. */
    @GetMapping
    public List<OrderDto> myOrders(@AuthenticationPrincipal AuthenticatedUser user) {
        return orderService.findMyOrders(user);
    }

    @GetMapping("/{id}")
    public OrderDto get(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable Long id) {
        return orderService.findOrder(user, id);
    }
}
