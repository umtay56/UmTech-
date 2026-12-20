package com.umtech.repository;

import com.umtech.entity.Order;
import com.umtech.entity.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserIdOrderByCreatedAtDescIdDesc(Long userId);

    Page<Order> findByStatus(OrderStatus status, Pageable pageable);

    @Query("select coalesce(sum(o.totalAmount), 0) from Order o where o.status <> com.umtech.entity.OrderStatus.CANCELLED")
    BigDecimal totalRevenue();

    @Query("select o.status, count(o) from Order o group by o.status")
    List<Object[]> countPerStatus();

    @EntityGraph(attributePaths = "user")
    List<Order> findTop5ByOrderByCreatedAtDescIdDesc();
}
