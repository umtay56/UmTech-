package com.umtech.dto;

import com.umtech.entity.Device;
import com.umtech.entity.Product;

import java.math.BigDecimal;
import java.util.Comparator;

/** One choice inside a listing: a color of a part, or the device a case is made for. */
public record ProductOptionDto(Long productId, String optionName, BigDecimal price, int stockQuantity,
                               Long deviceId, String series) {

    public static ProductOptionDto from(Product p) {
        // for device listings: the device this option is made for
        Device device = p.getCompatibleDevices().stream()
                .min(Comparator.comparing(Device::getId))
                .orElse(null);
        return new ProductOptionDto(p.getId(), p.getOptionName() != null ? p.getOptionName() : p.getName(),
                p.getPrice(), p.getStockQuantity(),
                device != null ? device.getId() : null, device != null ? device.getSeries() : null);
    }
}
