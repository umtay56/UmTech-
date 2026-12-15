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

    public AdminProductService(ProductRepository productRepository, CategoryRepository categoryRepository,
                               DeviceRepository deviceRepository, UserRepository userRepository,
                               StockMovementRepository stockMovementRepository, StockService stockService) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.deviceRepository = deviceRepository;
        this.userRepository = userRepository;
        this.stockMovementRepository = stockMovementRepository;
        this.stockService = stockService;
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
