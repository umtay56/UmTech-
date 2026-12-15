package com.umtech.repository;

import com.umtech.entity.Product;
import org.springframework.data.jpa.domain.Specification;

import java.util.List;

/** Custom query for the shop catalog: one light row per matching product, no entities loaded. */
public interface ProductCatalogRepository {

    List<CatalogRow> findCatalogRows(Specification<Product> spec);
}
