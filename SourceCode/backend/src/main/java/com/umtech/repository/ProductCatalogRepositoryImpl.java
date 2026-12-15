package com.umtech.repository;

import com.umtech.entity.Category;
import com.umtech.entity.Product;
import com.umtech.entity.ProductGroup;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.criteria.*;
import org.springframework.data.jpa.domain.Specification;

import java.util.List;

/** Spring Data picks this class up by its name (interface name + "Impl"). */
class ProductCatalogRepositoryImpl implements ProductCatalogRepository {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public List<CatalogRow> findCatalogRows(Specification<Product> spec) {
        CriteriaBuilder cb = entityManager.getCriteriaBuilder();
        CriteriaQuery<CatalogRow> query = cb.createQuery(CatalogRow.class);
        Root<Product> product = query.from(Product.class);
        Join<Product, ProductGroup> group = product.join("group");
        Join<Product, Category> category = product.join("category");

        query.select(cb.construct(CatalogRow.class,
                product.get("id"), product.get("name"), product.get("optionName"),
                group.get("id"), group.get("name"), group.get("optionType"),
                category.get("id"), category.get("name"),
                product.get("price"), product.get("stockQuantity"), product.get("imageUrl"), product.get("color")));
        Predicate predicate = spec.toPredicate(product, query, cb);
        if (predicate != null) {
            query.where(predicate);
        }
        return entityManager.createQuery(query).getResultList();
    }
}
