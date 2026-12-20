package com.umtech.service;

import com.umtech.dto.ProductSummaryDto;
import com.umtech.entity.Favorite;
import com.umtech.entity.Product;
import com.umtech.exception.ResourceNotFoundException;
import com.umtech.repository.FavoriteRepository;
import com.umtech.repository.ProductRepository;
import com.umtech.repository.UserRepository;
import com.umtech.security.AuthenticatedUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FavoriteService {
    private final FavoriteRepository favoriteRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public FavoriteService(FavoriteRepository favoriteRepository, ProductRepository productRepository,
                           UserRepository userRepository) {
        this.favoriteRepository = favoriteRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductSummaryDto> findMine(AuthenticatedUser auth) {
        return favoriteRepository.findByUserIdOrderByCreatedAtDescIdDesc(auth.userId()).stream()
                .map(Favorite::getProduct)
                .filter(Product::isActive)
                .map(ProductSummaryDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Long> findMyProductIds(AuthenticatedUser auth) {
        return favoriteRepository.findProductIdsByUserId(auth.userId());
    }

    @Transactional
    public void add(AuthenticatedUser auth, Long productId) {
        Product product = productRepository.findById(productId)
                .filter(Product::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Product", productId));
        if (!favoriteRepository.existsByUserIdAndProductId(auth.userId(), productId)) {
            favoriteRepository.save(new Favorite(userRepository.getReferenceById(auth.userId()), product));
        }
    }

    @Transactional
    public void remove(AuthenticatedUser auth, Long productId) {
        favoriteRepository.deleteByUserIdAndProductId(auth.userId(), productId);
    }
}
