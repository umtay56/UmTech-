package com.umtech.dto;

import com.umtech.entity.OptionType;
import com.umtech.entity.Product;
import com.umtech.entity.ProductGroup;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

/**
 * Full product data for the product page: the devices the part fits, and the other
 * options of its listing so the customer can switch color or model on the same page.
 */
public record ProductDetailDto(Long id, String sku, String name, String description, CategoryDto category,
                               String color, String variant, BigDecimal price, int stockQuantity,
                               String imageUrl, boolean active, List<DeviceDto> compatibleDevices,
                               Long groupId, String groupName, OptionType optionType, String optionName,
                               List<ProductOptionDto> options) {

    /** Without the other options (admin forms). */
    public static ProductDetailDto from(Product p) {
        return from(p, List.of());
    }

    public static ProductDetailDto from(Product p, List<Product> options) {
        List<DeviceDto> devices = p.getCompatibleDevices().stream()
                .map(DeviceDto::from)
                .sorted(Comparator.comparing(DeviceDto::modelName))
                .toList();
        ProductGroup group = p.getGroup();
        List<ProductOptionDto> optionDtos = options.stream()
                .map(ProductOptionDto::from)
                .sorted(Comparator.comparing(ProductOptionDto::optionName, String.CASE_INSENSITIVE_ORDER))
                .toList();
        return new ProductDetailDto(p.getId(), p.getSku(), p.getName(), p.getDescription(),
                CategoryDto.from(p.getCategory()), p.getColor(), p.getVariant(), p.getPrice(),
                p.getStockQuantity(), p.getImageUrl(), p.isActive(), devices,
                group != null ? group.getId() : null,
                group != null ? group.getName() : p.getName(),
                group != null ? group.getOptionType() : OptionType.NONE,
                p.getOptionName(), optionDtos);
    }
}
