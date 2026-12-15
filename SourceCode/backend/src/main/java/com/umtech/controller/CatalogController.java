package com.umtech.controller;

import com.umtech.dto.CatalogCardDto;
import com.umtech.dto.PageResponse;
import com.umtech.entity.ProductType;
import com.umtech.service.ProductService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Shop listings: one card per listing, with "from" prices when its options differ. */
@RestController
@RequestMapping("/api/catalog")
public class CatalogController {

    private final ProductService productService;

    public CatalogController(ProductService productService) {
        this.productService = productService;
    }

    /** GET /api/catalog?deviceId=63&productType=SPARE_PART&categoryId=2&q=battery&page=0&size=24 */
    @GetMapping
    public PageResponse<CatalogCardDto> search(@RequestParam(required = false) Long categoryId,
                                               @RequestParam(required = false) Long deviceId,
                                               @RequestParam(required = false) String q,
                                               @RequestParam(required = false) ProductType productType,
                                               @RequestParam(defaultValue = "0") int page,
                                               @RequestParam(defaultValue = "24") int size) {
        return productService.catalog(categoryId, deviceId, q, productType, page, size);
    }
}
