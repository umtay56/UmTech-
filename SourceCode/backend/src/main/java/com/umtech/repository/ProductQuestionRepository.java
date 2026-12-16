package com.umtech.repository;

import com.umtech.entity.ProductQuestion;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductQuestionRepository extends JpaRepository<ProductQuestion, Long> {

    List<ProductQuestion> findByProductIdOrderByCreatedAtDescIdDesc(Long productId);

    List<ProductQuestion> findByUserIdOrderByCreatedAtDescIdDesc(Long userId);

    Page<ProductQuestion> findByAnswerIsNull(Pageable pageable);

    long countByAnswerIsNull();

    Page<ProductQuestion> findByAnswerIsNotNull(Pageable pageable);
}
