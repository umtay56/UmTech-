package com.umtech.service;

import com.umtech.dto.PageResponse;
import com.umtech.dto.ProductDetailDto;
import com.umtech.dto.ProductSummaryDto;
import com.umtech.entity.Product;
import com.umtech.exception.ResourceNotFoundException;
import com.umtech.repository.ProductRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static com.umtech.repository.ProductSpecifications.*;

/** Read-only catalog queries, used by the shop and by the admin product list. */
@Service
@Transactional(readOnly = true)
public class ProductService {

    private static final int MAX_PAGE_SIZE = 100;

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    /** Shop catalog: only active products. Every filter is optional and they are combined with AND. */
    public PageResponse<ProductSummaryDto> search(Long categoryId, Long deviceId, String text, int page, int size) {
        return search(isActive(), categoryId, deviceId, text, null, page, size);
    }

    /**
     * Admin list: shows hidden products too. maxStock finds low-stock items;
     * active filters by visibility (null = both).
     */
    public PageResponse<ProductSummaryDto> searchForAdmin(Long categoryId, String text, Integer maxStock,
                                                          Boolean active, int page, int size) {
        Specification<Product> base = active == null ? all() : hasActive(active);
        return search(base, categoryId, null, text, maxStock, page, size);
    }

    public ProductDetailDto findById(Long id) {
        Product product = productRepository.findWithDetailsById(id)
                .filter(Product::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Product", id));
        return ProductDetailDto.from(product);
    }

    public ProductDetailDto findByIdForAdmin(Long id) {
        return productRepository.findWithDetailsById(id)
                .map(ProductDetailDto::from)
                .orElseThrow(() -> new ResourceNotFoundException("Product", id));
    }

    private PageResponse<ProductSummaryDto> search(Specification<Product> spec, Long categoryId, Long deviceId,
                                                   String text, Integer maxStock, int page, int size) {
        if (categoryId != null) {
            spec = spec.and(inCategory(categoryId));
        }
        if (deviceId != null) {
            spec = spec.and(fitsDevice(deviceId));
        }
        if (text != null && !text.isBlank()) {
            spec = spec.and(matchesText(text));
        }
        if (maxStock != null) {
            spec = spec.and(stockAtMost(maxStock));
        }
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, MAX_PAGE_SIZE),
                Sort.by("name").and(Sort.by("id")));
        return PageResponse.from(productRepository.findAll(spec, pageable).map(ProductSummaryDto::from));
    }
}
