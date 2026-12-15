package com.umtech.service;

import com.umtech.dto.CreateOrderRequest;
import com.umtech.dto.OrderDto;
import com.umtech.dto.OrderItemRequest;
import com.umtech.dto.PageResponse;
import com.umtech.entity.*;
import com.umtech.exception.BusinessException;
import com.umtech.exception.ResourceNotFoundException;
import com.umtech.repository.OrderRepository;
import com.umtech.repository.ProductRepository;
import com.umtech.repository.UserRepository;
import com.umtech.security.AuthenticatedUser;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class OrderService {

    private static final DateTimeFormatter ORDER_NUMBER_TIME = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final StockService stockService;

    public OrderService(OrderRepository orderRepository, ProductRepository productRepository,
                        UserRepository userRepository, StockService stockService) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.stockService = stockService;
    }

    /**
     * Checkout. Runs in one transaction: if any line fails (no stock, inactive product),
     * nothing is saved and no stock is changed.
     * Payment is simulated and always succeeds, so the order is created as CONFIRMED / PAID.
     */
    @Transactional
    public OrderDto placeOrder(AuthenticatedUser auth, CreateOrderRequest request) {
        User customer = userRepository.findById(auth.userId())
                .orElseThrow(() -> new ResourceNotFoundException("User", auth.userId()));

        // Same product twice in the cart -> one line. TreeMap keeps ids sorted.
        Map<Long, Integer> quantities = new TreeMap<>();
        for (OrderItemRequest item : request.items()) {
            quantities.merge(item.productId(), item.quantity(), Integer::sum);
        }

        List<Product> products = productRepository.findAllByIdForUpdate(quantities.keySet());
        if (products.size() != quantities.size()) {
            List<Long> found = products.stream().map(Product::getId).toList();
            Long missing = quantities.keySet().stream().filter(id -> !found.contains(id)).findFirst().orElseThrow();
            throw new ResourceNotFoundException("Product", missing);
        }

        Order order = new Order();
        order.setOrderNumber(newOrderNumber());
        order.setUser(customer);
        order.setStatus(OrderStatus.CONFIRMED);
        order.setPaymentStatus(PaymentStatus.PAID);
        order.setShippingAddress(request.shippingAddress().trim());

        BigDecimal total = BigDecimal.ZERO;
        for (Product product : products) {
            int quantity = quantities.get(product.getId());
            if (!product.isActive()) {
                throw new BusinessException(product.getName() + " is no longer sold");
            }
            if (quantity > product.getStockQuantity()) {
                throw new BusinessException("Not enough stock for " + product.getName()
                        + " (available: " + product.getStockQuantity() + ")");
            }
            OrderItem item = new OrderItem();
            item.setProduct(product);
            item.setProductName(product.getName());   // copied, so later edits do not change old orders
            item.setSku(product.getSku());
            item.setQuantity(quantity);
            item.setUnitPrice(product.getPrice());     // price always comes from the database
            order.addItem(item);
            total = total.add(product.getPrice().multiply(BigDecimal.valueOf(quantity)));
        }
        order.setTotalAmount(total);
        orderRepository.save(order);

        for (Product product : products) {
            stockService.change(product, -quantities.get(product.getId()), MovementType.ORDER,
                    "Order " + order.getOrderNumber(), customer);
        }
        return OrderDto.from(order);
    }

    /** Order history page: the user's orders, newest first. */
    @Transactional(readOnly = true)
    public List<OrderDto> findMyOrders(AuthenticatedUser auth) {
        return orderRepository.findByUserIdOrderByCreatedAtDescIdDesc(auth.userId()).stream()
                .map(OrderDto::from).toList();
    }

    /** Customers can only see their own orders; admins can see every order. */
    @Transactional(readOnly = true)
    public OrderDto findOrder(AuthenticatedUser auth, Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", orderId));
        boolean owner = order.getUser().getId().equals(auth.userId());
        if (!owner && auth.role() != Role.ADMIN) {
            throw new ResourceNotFoundException("Order", orderId); // do not reveal that it exists
        }
        return OrderDto.from(order);
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderDto> findAll(OrderStatus status, int page, int size) {
        PageRequest pageable = PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, 100),
                Sort.by(Sort.Direction.DESC, "createdAt", "id"));
        Page<Order> orders = status == null
                ? orderRepository.findAll(pageable)
                : orderRepository.findByStatus(status, pageable);
        return PageResponse.from(orders.map(OrderDto::from));
    }

    /** Admin changes the order status. Cancelling puts the items back into stock. */
    @Transactional
    public OrderDto updateStatus(AuthenticatedUser admin, Long orderId, OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", orderId));
        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new BusinessException("A cancelled order cannot be changed");
        }
        if (newStatus == OrderStatus.CANCELLED) {
            User adminUser = userRepository.getReferenceById(admin.userId());
            Map<Long, Integer> quantities = new TreeMap<>();
            order.getItems().forEach(i -> quantities.merge(i.getProduct().getId(), i.getQuantity(), Integer::sum));
            for (Product product : productRepository.findAllByIdForUpdate(quantities.keySet())) {
                stockService.change(product, quantities.get(product.getId()), MovementType.STOCK_IN,
                        "Order " + order.getOrderNumber() + " cancelled", adminUser);
            }
        }
        order.setStatus(newStatus);
        return OrderDto.from(order);
    }

    /** e.g. UT20261215224105-4821 */
    private static String newOrderNumber() {
        return "UT" + LocalDateTime.now().format(ORDER_NUMBER_TIME) + "-"
                + ThreadLocalRandom.current().nextInt(1000, 10000);
    }
}
