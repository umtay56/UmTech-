package com.umtech.dto;

/** A stored product photo, ready to be sent to the browser. */
public record ProductImageFile(String contentType, byte[] data) {
}
