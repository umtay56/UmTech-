package com.umtech.repository;

import com.umtech.entity.Favorite;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface FavoriteRepository extends JpaRepository<Favorite, Long> {

    /** The favorites page: newest first, with product and category in one query. */
    @EntityGraph(attributePaths = {"product", "product.category"})
    List<Favorite> findByUserIdOrderByCreatedAtDescIdDesc(Long userId);

    /** Only the ids, so the site can fill the heart icons without loading products. */
    @Query("select f.product.id from Favorite f where f.user.id = :userId")
    List<Long> findProductIdsByUserId(@Param("userId") Long userId);

    boolean existsByUserIdAndProductId(Long userId, Long productId);

    @Modifying
    @Query("delete from Favorite f where f.user.id = :userId and f.product.id = :productId")
    int deleteByUserIdAndProductId(@Param("userId") Long userId, @Param("productId") Long productId);
}
