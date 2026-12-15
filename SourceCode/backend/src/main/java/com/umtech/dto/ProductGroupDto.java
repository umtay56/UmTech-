package com.umtech.dto;

import com.umtech.entity.OptionType;
import com.umtech.entity.ProductGroup;

/** A listing, for the admin "add to an existing listing" search. */
public record ProductGroupDto(Long id, String name, Long categoryId, String categoryName, OptionType optionType) {

    public static ProductGroupDto from(ProductGroup g) {
        return new ProductGroupDto(g.getId(), g.getName(), g.getCategory().getId(), g.getCategory().getName(),
                g.getOptionType());
    }
}
