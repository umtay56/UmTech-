package com.umtech.dto;

import jakarta.validation.constraints.NotNull;

/** Show (true) or hide (false) a product in the shop. */
public record ProductActiveRequest(@NotNull Boolean active) {
}
