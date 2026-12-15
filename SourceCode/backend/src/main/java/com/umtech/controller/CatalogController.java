package com.umtech.controller;

import com.umtech.dto.CatalogCardDto;
import com.umtech.dto.CatalogQuery;
import com.umtech.dto.CatalogSort;
import com.umtech.dto.PageResponse;
import com.umtech.dto.PartOrigin;
import com.umtech.entity.ProductType;
import com.umtech.service.ProductService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;

/** Shop listings: one card per listing, with "from" prices when its options differ. */
@RestController
@RequestMapping("/api/catalog")
public class CatalogController {

    private final ProductService productService;

    public CatalogController(ProductService productService) {
        this.productService = productService;
    }

    /**
     * GET /api/catalog?deviceId=63&productType=SPARE_PART&categoryId=2&q=battery
     *     &inStock=true&minPrice=100&maxPrice=2000&origin=ORIGINAL&sort=PRICE_ASC&page=0&size=24
     */
    @GetMapping
    public PageResponse<CatalogCardDto> search(@RequestParam(required = false) Long categoryId,
                                               @RequestParam(required = false) Long deviceId,
                                               @RequestParam(required = false) String q,
                                               @RequestParam(required = false) ProductType productType,
                                               @RequestParam(defaultValue = "false") boolean inStock,
                                               @RequestParam(required = false) BigDecimal minPrice,
                                               @RequestParam(required = false) BigDecimal maxPrice,
                                               @RequestParam(required = false) PartOrigin origin,
                                               @RequestParam(defaultValue = "RECOMMENDED") CatalogSort sort,
                                               @RequestParam(defaultValue = "0") int page,
                                               @RequestParam(defaultValue = "24") int size) {
        CatalogQuery query = new CatalogQuery(categoryId, deviceId, q, productType, inStock,
                minPrice, maxPrice, origin, sort);
        return productService.catalog(query, page, size);
    }
}
