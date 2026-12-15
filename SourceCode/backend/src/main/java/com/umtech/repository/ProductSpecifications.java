package com.umtech.repository;

import com.umtech.entity.Device;
import com.umtech.entity.Product;
import jakarta.persistence.criteria.Join;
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

    public static Specification<Product> inCategory(Long categoryId) {
        return (root, query, cb) -> cb.equal(root.get("category").get("id"), categoryId);
    }

    public static Specification<Product> fitsDevice(Long deviceId) {
        return (root, query, cb) -> {
            Join<Product, Device> devices = root.join("compatibleDevices");
            return cb.equal(devices.get("id"), deviceId);
        };
    }

    /** Matches the text in the product name or SKU, ignoring case. */
    public static Specification<Product> matchesText(String text) {
        String pattern = "%" + text.trim().toLowerCase() + "%";
        return (root, query, cb) -> cb.or(
                cb.like(cb.lower(root.get("name")), pattern),
                cb.like(cb.lower(root.get("sku")), pattern));
    }

    /** For the admin stock tab: products at or below the given stock level. */
    public static Specification<Product> stockAtMost(int quantity) {
        return (root, query, cb) -> cb.le(root.get("stockQuantity"), quantity);
    }
}
