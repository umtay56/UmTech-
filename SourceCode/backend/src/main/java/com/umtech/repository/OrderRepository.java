package com.umtech.repository;

import com.umtech.entity.Order;
import com.umtech.entity.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByUserIdOrderByCreatedAtDescIdDesc(Long userId);

    Page<Order> findByStatus(OrderStatus status, Pageable pageable);
}
