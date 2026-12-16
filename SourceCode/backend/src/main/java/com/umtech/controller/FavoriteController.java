package com.umtech.controller;

import com.umtech.dto.ProductSummaryDto;
import com.umtech.security.AuthenticatedUser;
import com.umtech.service.FavoriteService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** The heart button and the "My favorites" page. Only for logged-in users (see SecurityConfig). */
@RestController
@RequestMapping("/api/favorites")
public class FavoriteController {

    private final FavoriteService favoriteService;

    public FavoriteController(FavoriteService favoriteService) {
        this.favoriteService = favoriteService;
    }

    @GetMapping
    public List<ProductSummaryDto> mine(@AuthenticationPrincipal AuthenticatedUser user) {
        return favoriteService.findMine(user);
    }

    @GetMapping("/ids")
    public List<Long> myProductIds(@AuthenticationPrincipal AuthenticatedUser user) {
        return favoriteService.findMyProductIds(user);
    }

    @PutMapping("/{productId}")
    public ResponseEntity<Void> add(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable Long productId) {
        favoriteService.add(user, productId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<Void> remove(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable Long productId) {
        favoriteService.remove(user, productId);
        return ResponseEntity.noContent().build();
    }
}
