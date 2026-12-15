package com.umtech.service;

import com.umtech.dto.ProductDetailDto;
import com.umtech.dto.ProductImageFile;
import com.umtech.entity.Product;
import com.umtech.entity.ProductImage;
import com.umtech.exception.BusinessException;
import com.umtech.exception.ResourceNotFoundException;
import com.umtech.repository.ProductImageRepository;
import com.umtech.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

/**
 * Product photos. They are stored in the database, so a pg_dump contains the whole shop.
 * The file type is checked from the first bytes of the file, not from the name or the
 * Content-Type header the browser sends, so only real JPEG, PNG and WebP images are accepted.
 */
@Service
@Transactional
public class ProductImageService {

    public static final int MAX_BYTES = 2 * 1024 * 1024;

    private final ProductImageRepository imageRepository;
    private final ProductRepository productRepository;
    private final ProductService productService;

    public ProductImageService(ProductImageRepository imageRepository, ProductRepository productRepository,
                               ProductService productService) {
        this.imageRepository = imageRepository;
        this.productRepository = productRepository;
        this.productService = productService;
    }

    @Transactional(readOnly = true)
    public ProductImageFile find(Long productId) {
        ProductImage image = imageRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product image", productId));
        return new ProductImageFile(image.getContentType(), image.getData());
    }

    /** Saves (or replaces) the photo and points the product's image URL at it. */
    public ProductDetailDto upload(Long productId, byte[] data) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", productId));
        if (data == null || data.length == 0) {
            throw new BusinessException("Please choose a photo.");
        }
        if (data.length > MAX_BYTES) {
            throw new BusinessException("The photo is too large (max 2 MB).");
        }
        String contentType = detectType(data);
        if (contentType == null) {
            throw new BusinessException("Only JPEG, PNG or WebP photos can be uploaded.");
        }
        ProductImage image = imageRepository.findById(productId).orElseGet(() -> new ProductImage(productId));
        image.setContentType(contentType);
        image.setData(data);
        imageRepository.save(image);
        // the version number makes browsers load the new photo instead of a cached old one
        product.setImageUrl("/api/products/" + productId + "/image?v=" + Instant.now().getEpochSecond());
        return productService.findByIdForAdmin(productId);
    }

    /** Removes the photo; the shop shows the drawing again. */
    public ProductDetailDto delete(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", productId));
        imageRepository.deleteById(productId);
        product.setImageUrl(null);
        return productService.findByIdForAdmin(productId);
    }

    /** Recognises the file by its "magic bytes". */
    static String detectType(byte[] d) {
        if (d.length >= 3 && (d[0] & 0xFF) == 0xFF && (d[1] & 0xFF) == 0xD8 && (d[2] & 0xFF) == 0xFF) {
            return "image/jpeg";
        }
        if (d.length >= 8 && (d[0] & 0xFF) == 0x89 && d[1] == 'P' && d[2] == 'N' && d[3] == 'G') {
            return "image/png";
        }
        if (d.length >= 12 && d[0] == 'R' && d[1] == 'I' && d[2] == 'F' && d[3] == 'F'
                && d[8] == 'W' && d[9] == 'E' && d[10] == 'B' && d[11] == 'P') {
            return "image/webp";
        }
        return null;
    }
}
