package com.umtech.service;

import com.umtech.dto.*;
import com.umtech.entity.*;
import com.umtech.exception.BusinessException;
import com.umtech.exception.ResourceNotFoundException;
import com.umtech.repository.*;
import com.umtech.security.AuthenticatedUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;

/** Admin panel: add / edit products and change stock. */
@Service
public class AdminProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final DeviceRepository deviceRepository;
    private final UserRepository userRepository;
    private final StockMovementRepository stockMovementRepository;
    private final StockService stockService;
    private final ProductGroupRepository productGroupRepository;

    public AdminProductService(ProductRepository productRepository, CategoryRepository categoryRepository,
                               DeviceRepository deviceRepository, UserRepository userRepository,
                               StockMovementRepository stockMovementRepository, StockService stockService,
                               ProductGroupRepository productGroupRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.deviceRepository = deviceRepository;
        this.userRepository = userRepository;
        this.stockMovementRepository = stockMovementRepository;
        this.stockService = stockService;
        this.productGroupRepository = productGroupRepository;
    }

    @Transactional
    public ProductDetailDto create(AuthenticatedUser admin, ProductCreateRequest request) {
        String sku = request.sku().trim().toUpperCase();
        if (productRepository.existsBySkuIgnoreCase(sku)) {
            throw new BusinessException("A product with SKU " + sku + " already exists");
        }
        Product product = new Product();
        product.setSku(sku);
        product.setName(request.name().trim());
        product.setDescription(request.description());
        product.setCategory(findCategory(request.categoryId()));
        product.setColor(request.color());
        product.setVariant(request.variant());
        product.setPrice(request.price());
        product.setImageUrl(request.imageUrl());
        product.setStockQuantity(0);
        setDevices(product, request.compatibleDeviceIds());
        assignListing(product, request.groupId(), request.optionName());
        productRepository.save(product);

        if (request.stockQuantity() > 0) {
            stockService.change(product, request.stockQuantity(), MovementType.STOCK_IN, "Initial stock",
                    userRepository.getReferenceById(admin.userId()));
        }
        return ProductDetailDto.from(product);
    }

    @Transactional
    public ProductDetailDto update(Long productId, ProductUpdateRequest request) {
        Product product = productRepository.findWithDetailsById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", productId));
        product.setName(request.name().trim());
        product.setDescription(request.description());
        product.setCategory(findCategory(request.categoryId()));
        product.setColor(request.color());
        product.setVariant(request.variant());
        product.setPrice(request.price());
        product.setImageUrl(request.imageUrl());
        product.setActive(request.active());
        if (request.compatibleDeviceIds() != null) {
            setDevices(product, request.compatibleDeviceIds());
        }
        ProductGroup group = product.getGroup();
        if (group != null && group.getOptionType() == OptionType.NONE) {
            // a single-product listing simply follows its product
            group.setName(product.getName());
            group.setCategory(product.getCategory());
        } else if (request.optionName() != null && !request.optionName().isBlank()) {
            product.setOptionName(request.optionName().trim());
        }
        return ProductDetailDto.from(product);
    }

    /**
     * Hides a product from the shop or shows it again.
     * Products are never deleted, because past orders still point to them.
     */
    @Transactional
    public ProductSummaryDto setActive(Long productId, boolean active) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", productId));
        product.setActive(active);
        return ProductSummaryDto.from(product);
    }

    /** Admin "Stock" tab. ORDER movements are created only by checkout. */
    @Transactional
    public StockMovementDto changeStock(AuthenticatedUser admin, Long productId, StockUpdateRequest request) {
        Product product = productRepository.findByIdForUpdate(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", productId));
        int quantity = request.quantity();
        int change = switch (request.movementType()) {
            case STOCK_IN -> quantity;
            case STOCK_OUT -> -quantity;
            case ADJUSTMENT -> quantity - product.getStockQuantity();
            case ORDER -> throw new BusinessException("ORDER movements are created by checkout only");
        };
        if (change == 0) {
            throw new BusinessException("Stock is already " + product.getStockQuantity());
        }
        String reason = request.reason() == null || request.reason().isBlank()
                ? defaultReason(request.movementType()) : request.reason().trim();
        StockMovement movement = stockService.change(product, change, request.movementType(), reason,
                userRepository.getReferenceById(admin.userId()));
        return StockMovementDto.from(movement);
    }

    @Transactional(readOnly = true)
    public List<StockMovementDto> stockHistory(Long productId) {
        if (!productRepository.existsById(productId)) {
            throw new ResourceNotFoundException("Product", productId);
        }
        return stockMovementRepository.findByProductIdOrderByCreatedAtDescIdDesc(productId).stream()
                .map(StockMovementDto::from).toList();
    }

    /** Admin "add to an existing listing" search. */
    @Transactional(readOnly = true)
    public List<ProductGroupDto> searchListings(String text) {
        return productGroupRepository.findTop20ByNameContainingIgnoreCaseOrderByName(text == null ? "" : text.trim())
                .stream().map(ProductGroupDto::from).toList();
    }

    /**
     * Without a listing the product gets its own. With one, it becomes a new option of it;
     * a single-product listing then turns into a color/version listing.
     */
    private void assignListing(Product product, Long groupId, String optionName) {
        if (groupId == null) {
            ProductGroup group = new ProductGroup();
            group.setName(product.getName());
            group.setCategory(product.getCategory());
            group.setOptionType(OptionType.NONE);
            product.setGroup(productGroupRepository.save(group));
            return;
        }
        if (optionName == null || optionName.isBlank()) {
            throw new BusinessException("Option name is required when adding to an existing listing");
        }
        ProductGroup group = productGroupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing", groupId));
        if (group.getOptionType() == OptionType.NONE) {
            group.setOptionType(OptionType.COLOR);
            productRepository.findByGroupId(groupId).stream()
                    .filter(p -> p.getOptionName() == null)
                    .forEach(p -> p.setOptionName("Standard"));
        }
        product.setGroup(group);
        product.setOptionName(optionName.trim());
    }

    private Category findCategory(Long categoryId) {
        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Category", categoryId));
    }

    private void setDevices(Product product, List<Long> deviceIds) {
        product.getCompatibleDevices().clear();
        if (deviceIds == null || deviceIds.isEmpty()) {
            return;
        }
        HashSet<Long> unique = new HashSet<>(deviceIds);
        List<Device> devices = deviceRepository.findAllById(unique);
        if (devices.size() != unique.size()) {
            throw new BusinessException("Unknown device id in compatibleDeviceIds");
        }
        product.getCompatibleDevices().addAll(devices);
    }

    private static String defaultReason(MovementType type) {
        return switch (type) {
            case STOCK_IN -> "Stock received";
            case STOCK_OUT -> "Stock removed";
            case ADJUSTMENT -> "Stock count adjustment";
            case ORDER -> "Order";
        };
    }
}
