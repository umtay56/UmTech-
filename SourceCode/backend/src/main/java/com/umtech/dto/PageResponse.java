package com.umtech.dto;

import org.springframework.data.domain.Page;

import java.util.List;

/** Stable JSON shape for paged lists (Spring's Page object is not meant to be serialized). */
public record PageResponse<T>(List<T> content, int page, int size, long totalElements, int totalPages) {

    public static <T> PageResponse<T> from(Page<T> page) {
        return new PageResponse<>(page.getContent(), page.getNumber(), page.getSize(),
                page.getTotalElements(), page.getTotalPages());
    }
}
