package com.umtech.repository;

import com.umtech.entity.Device;
import com.umtech.entity.Product;
import com.umtech.entity.ProductType;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;

import java.math.BigDecimal;
import java.util.Arrays;
import org.springframework.data.jpa.domain.Specification;

public final class ProductSpecifications {
    private ProductSpecifications() {
    }

    public static Specification<Product> all() {
        return (root, query, cb) -> cb.conjunction();
    }

    public static Specification<Product> isActive() {
        return hasActive(true);
    }

    public static Specification<Product> hasActive(boolean active) {
        return (root, query, cb) -> cb.equal(root.get("active"), active);
    }

    public static Specification<Product> inStock() {
        return (root, query, cb) -> cb.greaterThan(root.get("stockQuantity"), 0);
    }

    public static Specification<Product> priceAtLeast(BigDecimal min) {
        return (root, query, cb) -> cb.greaterThanOrEqualTo(root.get("price"), min);
    }

    public static Specification<Product> priceAtMost(BigDecimal max) {
        return (root, query, cb) -> cb.lessThanOrEqualTo(root.get("price"), max);
    }

    public static Specification<Product> isUmTechPart(boolean umTech) {
        return (root, query, cb) -> umTech
                ? cb.like(root.get("sku"), "UT-%")
                : cb.notLike(root.get("sku"), "UT-%");
    }

    public static Specification<Product> inCategory(Long categoryId) {
        return (root, query, cb) -> cb.equal(root.get("category").get("id"), categoryId);
    }

    public static Specification<Product> fitsDevice(Long deviceId) {
        return (root, query, cb) -> {
            Join<Product, Device> devices = root.join("compatibleDevices");
            return cb.equal(devices.get("id"), deviceId);
        };
    }

    public static Specification<Product> inProductType(ProductType type) {
        return (root, query, cb) -> cb.equal(root.get("category").get("productType"), type);
    }

    public static Specification<Product> matchesText(String text) {
        String[] words = Arrays.stream(text.trim().toLowerCase().split("\\s+"))
                .filter(w -> !w.isEmpty())
                .toArray(String[]::new);
        return (root, query, cb) -> cb.and(Arrays.stream(words).map(word -> {
            String pattern = "%" + word + "%";
            Subquery<Long> device = query.subquery(Long.class);
            Root<Product> correlated = device.correlate(root);
            Join<Product, Device> devices = correlated.join("compatibleDevices");
            device.select(devices.get("id")).where(cb.like(cb.lower(devices.get("modelName")), pattern));
            return cb.or(
                    cb.like(cb.lower(root.get("name")), pattern),
                    cb.like(cb.lower(root.get("sku")), pattern),
                    cb.exists(device));
        }).toArray(Predicate[]::new));
    }

    public static Specification<Product> stockAtMost(int quantity) {
        return (root, query, cb) -> cb.le(root.get("stockQuantity"), quantity);
    }
}
