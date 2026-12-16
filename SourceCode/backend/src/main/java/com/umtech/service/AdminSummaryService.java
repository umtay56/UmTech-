package com.umtech.service;

import com.umtech.dto.AdminSummaryDto;
import com.umtech.dto.OrderDto;
import com.umtech.dto.ProductSummaryDto;
import com.umtech.entity.OrderStatus;
import com.umtech.entity.Role;
import com.umtech.repository.OrderRepository;
import com.umtech.repository.ProductQuestionRepository;
import com.umtech.repository.ProductRepository;
import com.umtech.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumMap;
import java.util.Map;

/** Collects the admin dashboard numbers with a few count/sum queries (no rows are loaded for counting). */
@Service
public class AdminSummaryService {

    /** Same limit as the "Low stock" filter in the admin stock tab. */
    public static final int LOW_STOCK_LIMIT = 5;

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final ProductQuestionRepository questionRepository;
    private final UserRepository userRepository;

    public AdminSummaryService(OrderRepository orderRepository, ProductRepository productRepository,
                               ProductQuestionRepository questionRepository, UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.questionRepository = questionRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public AdminSummaryDto summary() {
        // every status is listed, also the ones with no orders yet
        Map<OrderStatus, Long> perStatus = new EnumMap<>(OrderStatus.class);
        for (OrderStatus status : OrderStatus.values()) {
            perStatus.put(status, 0L);
        }
        for (Object[] row : orderRepository.countPerStatus()) {
            perStatus.put((OrderStatus) row[0], (Long) row[1]);
        }
        long orderCount = perStatus.values().stream().mapToLong(Long::longValue).sum();
        long openOrders = perStatus.get(OrderStatus.PENDING) + perStatus.get(OrderStatus.CONFIRMED);

        return new AdminSummaryDto(
                orderRepository.totalRevenue(),
                orderCount,
                openOrders,
                perStatus,
                userRepository.countByRole(Role.CUSTOMER),
                productRepository.countByActiveTrue(),
                productRepository.countByActiveTrueAndStockQuantityBetween(1, LOW_STOCK_LIMIT),
                productRepository.countByActiveTrueAndStockQuantity(0),
                questionRepository.countByAnswerIsNull(),
                LOW_STOCK_LIMIT,
                orderRepository.findTop5ByOrderByCreatedAtDescIdDesc().stream().map(OrderDto::from).toList(),
                productRepository.findTop8ByActiveTrueAndStockQuantityLessThanEqualOrderByStockQuantityAscIdAsc(LOW_STOCK_LIMIT)
                        .stream().map(ProductSummaryDto::from).toList());
    }
}
