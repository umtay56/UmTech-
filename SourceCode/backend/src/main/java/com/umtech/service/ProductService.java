package com.umtech.service;

import com.umtech.dto.CatalogCardDto;
import com.umtech.dto.CatalogQuery;
import com.umtech.dto.CatalogSort;
import com.umtech.dto.PartOrigin;
import com.umtech.dto.PageResponse;
import com.umtech.dto.ProductDetailDto;
import com.umtech.dto.ProductSummaryDto;
import com.umtech.entity.OptionType;
import com.umtech.entity.Product;
import com.umtech.entity.ProductType;
import com.umtech.exception.ResourceNotFoundException;
import com.umtech.repository.CatalogRow;
import com.umtech.repository.ProductRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.stream.Collectors;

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

    /**
     * Shop catalog as cards: products of the same listing (e.g. one back cover in three colors,
     * or one case for every model) are shown as one card. Filters work on the products,
     * so on the Galaxy A54 page the "Clear Case" card opens the A54 case.
     * About 2,600 products in total, so grouping and paging in memory is fast enough.
     */
    public PageResponse<CatalogCardDto> catalog(CatalogQuery q, int page, int size) {
        Specification<Product> spec = isActive();
        if (q.categoryId() != null) {
            spec = spec.and(inCategory(q.categoryId()));
        }
        if (q.deviceId() != null) {
            spec = spec.and(fitsDevice(q.deviceId()));
        }
        if (q.productType() != null) {
            spec = spec.and(inProductType(q.productType()));
        }
        if (q.text() != null && !q.text().isBlank()) {
            spec = spec.and(matchesText(q.text()));
        }
        if (q.inStockOnly()) {
            spec = spec.and(inStock());
        }
        if (q.minPrice() != null) {
            spec = spec.and(priceAtLeast(q.minPrice()));
        }
        if (q.maxPrice() != null) {
            spec = spec.and(priceAtMost(q.maxPrice()));
        }
        if (q.origin() != null) {
            spec = spec.and(isUmTechPart(q.origin() == PartOrigin.COMPATIBLE));
        }
        List<CatalogCardDto> cards = productRepository.findCatalogRows(spec).stream()
                .collect(Collectors.groupingBy(CatalogRow::groupId, LinkedHashMap::new, Collectors.toList()))
                .values().stream()
                .map(CatalogCardDto::from)
                .sorted(cardOrder(q.sort()))
                .toList();

        int pageSize = Math.clamp(size, 1, MAX_PAGE_SIZE);
        int pageNumber = Math.max(page, 0);
        int from = Math.min(pageNumber * pageSize, cards.size());
        int to = Math.min(from + pageSize, cards.size());
        int totalPages = (cards.size() + pageSize - 1) / pageSize;
        return new PageResponse<>(cards.subList(from, to), pageNumber, pageSize, cards.size(), totalPages);
    }

    private static Comparator<CatalogCardDto> cardOrder(CatalogSort sort) {
        Comparator<CatalogCardDto> byName = Comparator.comparing(CatalogCardDto::name, String.CASE_INSENSITIVE_ORDER);
        return switch (sort == null ? CatalogSort.RECOMMENDED : sort) {
            case PRICE_ASC -> Comparator.comparing(CatalogCardDto::price).thenComparing(byName);
            case PRICE_DESC -> Comparator.comparing(CatalogCardDto::price).reversed().thenComparing(byName);
            case NAME -> byName;
            case RECOMMENDED -> Comparator.comparing(CatalogCardDto::categoryId).thenComparing(byName);
        };
    }

    /** Product page, with the other options of the same listing (colors or devices). */
    public ProductDetailDto findById(Long id) {
        Product product = productRepository.findWithDetailsById(id)
                .filter(Product::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Product", id));
        boolean hasOptions = product.getGroup() != null && product.getGroup().getOptionType() != OptionType.NONE;
        List<Product> options = hasOptions
                ? productRepository.findByGroupIdAndActiveTrue(product.getGroup().getId())
                : List.of();
        return ProductDetailDto.from(product, options);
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
