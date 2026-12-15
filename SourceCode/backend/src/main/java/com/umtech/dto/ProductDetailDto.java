package com.umtech.dto;

import com.umtech.entity.Product;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

/** Full product data for the product page, with the devices the part fits. */
public record ProductDetailDto(Long id, String sku, String name, String description, CategoryDto category,
                               String color, String variant, BigDecimal price, int stockQuantity,
                               String imageUrl, boolean active, List<DeviceDto> compatibleDevices) {

    public static ProductDetailDto from(Product p) {
        List<DeviceDto> devices = p.getCompatibleDevices().stream()
                .map(DeviceDto::from)
                .sorted(Comparator.comparing(DeviceDto::modelName))
                .toList();
        return new ProductDetailDto(p.getId(), p.getSku(), p.getName(), p.getDescription(),
                CategoryDto.from(p.getCategory()), p.getColor(), p.getVariant(), p.getPrice(),
                p.getStockQuantity(), p.getImageUrl(), p.isActive(), devices);
    }
}
