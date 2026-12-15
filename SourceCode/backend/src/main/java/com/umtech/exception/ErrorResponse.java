package com.umtech.exception;

import java.time.LocalDateTime;
import java.util.Map;

/** The single JSON error format returned by every endpoint. */
public record ErrorResponse(LocalDateTime timestamp, int status, String error, String message,
                            String path, Map<String, String> fieldErrors) {

    public static ErrorResponse of(int status, String error, String message, String path) {
        return new ErrorResponse(LocalDateTime.now(), status, error, message, path, null);
    }
}
