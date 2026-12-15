package com.umtech.controller;

import com.umtech.dto.PageResponse;
import com.umtech.dto.ProductDetailDto;
import com.umtech.dto.ProductImageFile;
import com.umtech.dto.ProductSummaryDto;
import com.umtech.service.ProductImageService;
import com.umtech.service.ProductService;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;
    private final ProductImageService productImageService;

    public ProductController(ProductService productService, ProductImageService productImageService) {
        this.productService = productService;
        this.productImageService = productImageService;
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

    /**
     * GET /api/products/{id}/image: the uploaded photo. The URL changes (?v=...) on every upload,
     * so browsers may keep it in their cache for a long time.
     */
    @GetMapping("/{id}/image")
    public ResponseEntity<byte[]> image(@PathVariable Long id) {
        ProductImageFile image = productImageService.find(id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(image.contentType()))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(30)).cachePublic())
                .body(image.data());
    }
}
