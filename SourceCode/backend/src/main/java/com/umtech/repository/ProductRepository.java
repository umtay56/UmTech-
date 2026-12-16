package com.umtech.repository;

import com.umtech.entity.Product;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product>,
        ProductCatalogRepository {

    /** Loads the category in the same query to avoid one extra query per product. */
    @Override
    @EntityGraph(attributePaths = "category")
    Page<Product> findAll(Specification<Product> spec, Pageable pageable);

    @EntityGraph(attributePaths = {"category", "compatibleDevices"})
    Optional<Product> findWithDetailsById(Long id);

    boolean existsBySkuIgnoreCase(String sku);

    /** The options of one listing, with devices for the "pick your model" list. */
    @EntityGraph(attributePaths = "compatibleDevices")
    List<Product> findByGroupIdAndActiveTrue(Long groupId);

    long countByGroupId(Long groupId);

    long countByActiveTrue();

    long countByActiveTrueAndStockQuantity(int stockQuantity);

    long countByActiveTrueAndStockQuantityBetween(int min, int max);

    /** Products in the shop that are running out, lowest stock first. */
    @EntityGraph(attributePaths = "category")
    List<Product> findTop8ByActiveTrueAndStockQuantityLessThanEqualOrderByStockQuantityAscIdAsc(int maxStock);

    List<Product> findByGroupId(Long groupId);

    /**
     * SELECT ... FOR UPDATE: other transactions that want to change the same product wait
     * until this one finishes, so two orders can never sell the last item twice.
     * Rows are locked in id order to avoid deadlocks.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Product p where p.id in :ids order by p.id")
    List<Product> findAllByIdForUpdate(@Param("ids") Collection<Long> ids);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Product p where p.id = :id")
    Optional<Product> findByIdForUpdate(@Param("id") Long id);
}
