package com.umtech.controller;

import com.umtech.dto.*;
import com.umtech.security.AuthenticatedUser;
import com.umtech.service.AdminProductService;
import com.umtech.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Admin panel tabs "Add product" and "Stock". */
@RestController
@RequestMapping("/api/admin/products")
@PreAuthorize("hasRole('ADMIN')")
public class AdminProductController {

    private final AdminProductService adminProductService;
    private final ProductService productService;

    public AdminProductController(AdminProductService adminProductService, ProductService productService) {
        this.adminProductService = adminProductService;
        this.productService = productService;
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

    @GetMapping("/{id}/stock-movements")
    public List<StockMovementDto> stockHistory(@PathVariable Long id) {
        return adminProductService.stockHistory(id);
    }
}
