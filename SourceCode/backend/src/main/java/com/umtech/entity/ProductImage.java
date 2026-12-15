package com.umtech.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/** Photo of a product, uploaded in the admin panel and stored in PostgreSQL (BYTEA). */
@Entity
@Table(name = "product_images")
public class ProductImage {

    /** Same value as the product id: one photo per product. */
    @Id
    @Column(name = "product_id")
    private Long productId;

    @Column(name = "content_type", nullable = false, length = 30)
    private String contentType;

    @Column(nullable = false)
    private byte[] data;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    protected ProductImage() {
    }

    public ProductImage(Long productId) {
        this.productId = productId;
    }

    public Long getProductId() { return productId; }
    public String getContentType() { return contentType; }
    public void setContentType(String contentType) { this.contentType = contentType; }
    public byte[] getData() { return data; }
    public void setData(byte[] data) { this.data = data; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
