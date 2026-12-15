package com.umtech.controller;

import com.umtech.dto.*;
import com.umtech.security.AuthenticatedUser;
import com.umtech.service.AdminProductService;
import com.umtech.service.ProductImageService;
import com.umtech.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

import java.util.List;

/** Admin panel tabs "Add product" and "Stock". */
@RestController
@RequestMapping("/api/admin/products")
@PreAuthorize("hasRole('ADMIN')")
public class AdminProductController {

    private final AdminProductService adminProductService;
    private final ProductService productService;
    private final ProductImageService productImageService;

    public AdminProductController(AdminProductService adminProductService, ProductService productService,
                                  ProductImageService productImageService) {
        this.adminProductService = adminProductService;
        this.productService = productService;
        this.productImageService = productImageService;
    }

    /** GET /api/admin/products?q=A54&maxStock=5&active=false (includes hidden products unless filtered) */
    @GetMapping
    public PageResponse<ProductSummaryDto> list(@RequestParam(required = false) Long categoryId,
                                                @RequestParam(required = false) String q,
                                                @RequestParam(required = false) Integer maxStock,
                                                @RequestParam(required = false) Boolean active,
                                                @RequestParam(defaultValue = "0") int page,
                                                @RequestParam(defaultValue = "20") int size) {
        return productService.searchForAdmin(categoryId, q, maxStock, active, page, size);
    }

    /** Hide from the shop (active=false) or show again (active=true). */
    @PatchMapping("/{id}/active")
    public ProductSummaryDto setActive(@PathVariable Long id, @Valid @RequestBody ProductActiveRequest request) {
        return adminProductService.setActive(id, request.active());
    }

    /** GET /api/admin/products/listings?q=A54 back: listings a new product can join as an option. */
    @GetMapping("/listings")
    public List<ProductGroupDto> listings(@RequestParam(required = false) String q) {
        return adminProductService.searchListings(q);
    }

    @GetMapping("/{id}")
    public ProductDetailDto get(@PathVariable Long id) {
        return productService.findByIdForAdmin(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductDetailDto create(@AuthenticationPrincipal AuthenticatedUser admin,
                                   @Valid @RequestBody ProductCreateRequest request) {
        return adminProductService.create(admin, request);
    }

    @PutMapping("/{id}")
    public ProductDetailDto update(@PathVariable Long id, @Valid @RequestBody ProductUpdateRequest request) {
        return adminProductService.update(id, request);
    }

    @PatchMapping("/{id}/stock")
    public StockMovementDto changeStock(@AuthenticationPrincipal AuthenticatedUser admin, @PathVariable Long id,
                                        @Valid @RequestBody StockUpdateRequest request) {
        return adminProductService.changeStock(admin, id, request);
    }

    /** PUT /api/admin/products/{id}/image (multipart form, field "file"): upload or replace the photo. */
    @PutMapping(path = "/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ProductDetailDto uploadImage(@PathVariable Long id, @RequestParam("file") MultipartFile file)
            throws IOException {
        return productImageService.upload(id, file.getBytes());
    }

    @DeleteMapping("/{id}/image")
    public ProductDetailDto deleteImage(@PathVariable Long id) {
        return productImageService.delete(id);
    }

    @GetMapping("/{id}/stock-movements")
    public List<StockMovementDto> stockHistory(@PathVariable Long id) {
        return adminProductService.stockHistory(id);
    }
}
