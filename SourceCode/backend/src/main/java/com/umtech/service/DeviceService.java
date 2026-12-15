package com.umtech.service;

import com.umtech.dto.DeviceDto;
import com.umtech.entity.Device;
import com.umtech.repository.DeviceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Backs the "Find Your Device" picker. */
@Service
@Transactional(readOnly = true)
public class DeviceService {

    private final DeviceRepository deviceRepository;

    public DeviceService(DeviceRepository deviceRepository) {
        this.deviceRepository = deviceRepository;
    }

    public List<String> findAllSeries() {
        return deviceRepository.findAllSeries();
    }

    /** Filters by series, or searches by model name / code, or returns all devices. */
    public List<DeviceDto> find(String series, String search) {
        List<Device> devices;
        if (search != null && !search.isBlank()) {
            String q = search.trim();
            devices = deviceRepository
                    .findByModelNameContainingIgnoreCaseOrModelCodeContainingIgnoreCaseOrderByModelNameAsc(q, q);
        } else if (series != null && !series.isBlank()) {
            devices = deviceRepository.findBySeriesOrderByModelNameAsc(series);
        } else {
            devices = deviceRepository.findAllByOrderBySeriesAscModelNameAsc();
        }
        return devices.stream().map(DeviceDto::from).toList();
    }
}
