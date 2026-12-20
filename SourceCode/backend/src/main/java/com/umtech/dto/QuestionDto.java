package com.umtech.dto;

import com.umtech.entity.ProductQuestion;

import java.time.LocalDateTime;

public record QuestionDto(Long id, Long productId, String productName, String productSku,
                          String question, String askedBy, LocalDateTime createdAt,
                          String answer, LocalDateTime answeredAt) {
    public static QuestionDto from(ProductQuestion q) {
        return new QuestionDto(q.getId(), q.getProduct().getId(), q.getProduct().getName(),
                q.getProduct().getSku(), q.getQuestion(), shortName(q.getUser().getFullName()),
                q.getCreatedAt(), q.getAnswer(), q.getAnsweredAt());
    }

    static String shortName(String fullName) {
        String[] parts = fullName.trim().split("\\s+");
        if (parts.length == 1) {
            return parts[0];
        }
        return parts[0] + " " + parts[parts.length - 1].charAt(0) + ".";
    }
}
