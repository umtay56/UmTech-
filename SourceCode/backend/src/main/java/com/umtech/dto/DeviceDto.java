package com.umtech.dto;

import com.umtech.entity.Device;

public record DeviceDto(Long id, String modelName, String modelCode, String series) {

    public static DeviceDto from(Device d) {
        return new DeviceDto(d.getId(), d.getModelName(), d.getModelCode(), d.getSeries());
    }
}
