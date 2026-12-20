package com.umtech.dto;

import com.umtech.entity.Device;
import com.umtech.entity.Product;

import java.math.BigDecimal;
import java.util.Comparator;

public record ProductOptionDto(Long productId, String optionName, BigDecimal price, int stockQuantity,
                               Long deviceId, String series) {
    public static ProductOptionDto from(Product p) {
        Device device = p.getCompatibleDevices().stream()
                .min(Comparator.comparing(Device::getId))
                .orElse(null);
        return new ProductOptionDto(p.getId(), p.getOptionName() != null ? p.getOptionName() : p.getName(),
                p.getPrice(), p.getStockQuantity(),
                device != null ? device.getId() : null, device != null ? device.getSeries() : null);
    }
}
