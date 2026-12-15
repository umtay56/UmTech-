package com.umtech.service;

import com.umtech.entity.MovementType;
import com.umtech.entity.Product;
import com.umtech.entity.StockMovement;
import com.umtech.entity.User;
import com.umtech.exception.BusinessException;
import com.umtech.repository.StockMovementRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * The ONLY place where a product's stock is changed.
 * Every change also writes a stock_movements row, so the stock history is always complete.
 * Callers must load the product with a row lock (ProductRepository.find...ForUpdate).
 */
@Service
public class StockService {

    private final StockMovementRepository stockMovementRepository;

    public StockService(StockMovementRepository stockMovementRepository) {
        this.stockMovementRepository = stockMovementRepository;
    }

    /**
     * @param change      positive adds stock, negative removes stock
     * @param performedBy null for system actions
     */
    @Transactional(propagation = Propagation.MANDATORY)
    public StockMovement change(Product product, int change, MovementType type, String reason, User performedBy) {
        int previous = product.getStockQuantity();
        int next = previous + change;
        if (next < 0) {
            throw new BusinessException("Not enough stock for " + product.getName()
                    + " (available: " + previous + ")");
        }
        product.setStockQuantity(next);

        StockMovement movement = new StockMovement();
        movement.setProduct(product);
        movement.setMovementType(type);
        movement.setQuantity(change);
        movement.setPreviousStock(previous);
        movement.setNewStock(next);
        movement.setReason(reason);
        movement.setPerformedBy(performedBy);
        return stockMovementRepository.save(movement);
    }
}
