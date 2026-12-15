package com.umtech.repository;

import com.umtech.entity.ProductGroup;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductGroupRepository extends JpaRepository<ProductGroup, Long> {

    /** Admin "add to an existing listing" search. */
    @EntityGraph(attributePaths = "category")
    List<ProductGroup> findTop20ByNameContainingIgnoreCaseOrderByName(String text);
}
