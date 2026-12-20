package com.umtech.repository;

import com.umtech.entity.Product;
import org.springframework.data.jpa.domain.Specification;

import java.util.List;

public interface ProductCatalogRepository {
    List<CatalogRow> findCatalogRows(Specification<Product> spec);
}
