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

/** Small reusable filters, combined in ProductService for the catalog search. */
public final class ProductSpecifications {

    private ProductSpecifications() {
    }

    /** Matches every product; the starting point for combining filters. */
    public static Specification<Product> all() {
        return (root, query, cb) -> cb.conjunction();
    }

    public static Specification<Product> isActive() {
        return hasActive(true);
    }

    /** true = shown in the shop, false = hidden by an admin. */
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

    /** UmTech's own (compatible) products have SKUs starting with "UT-"; the rest are Samsung codes. */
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

    /**
     * Every word must appear in the product name, the SKU or the name of a device it fits,
     * ignoring case. So "battery a54" and "A54 battery" find the same products.
     */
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

    /** For the admin stock tab: products at or below the given stock level. */
    public static Specification<Product> stockAtMost(int quantity) {
        return (root, query, cb) -> cb.le(root.get("stockQuantity"), quantity);
    }
}
