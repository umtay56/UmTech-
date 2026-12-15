package com.umtech.controller;

import com.umtech.dto.PageResponse;
import com.umtech.dto.ProductDetailDto;
import com.umtech.dto.ProductSummaryDto;
import com.umtech.service.ProductService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    /** GET /api/products?categoryId=2&deviceId=40&q=battery&page=0&size=20 */
    @GetMapping
    public PageResponse<ProductSummaryDto> search(@RequestParam(required = false) Long categoryId,
                                                  @RequestParam(required = false) Long deviceId,
                                                  @RequestParam(required = false) String q,
                                                  @RequestParam(defaultValue = "0") int page,
                                                  @RequestParam(defaultValue = "20") int size) {
        return productService.search(categoryId, deviceId, q, page, size);
    }

    @GetMapping("/{id}")
    public ProductDetailDto get(@PathVariable Long id) {
        return productService.findById(id);
    }
}
