package com.umtech.controller;

import com.umtech.dto.DeviceDto;
import com.umtech.service.DeviceService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/devices")
public class DeviceController {

    private final DeviceService deviceService;

    public DeviceController(DeviceService deviceService) {
        this.deviceService = deviceService;
    }

    /** GET /api/devices?series=A Series  or  /api/devices?search=A54 */
    @GetMapping
    public List<DeviceDto> list(@RequestParam(required = false) String series,
                                @RequestParam(required = false) String search) {
        return deviceService.find(series, search);
    }

    @GetMapping("/series")
    public List<String> series() {
        return deviceService.findAllSeries();
    }
}
