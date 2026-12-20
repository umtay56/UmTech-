package com.umtech.controller;

import com.umtech.dto.AdminSummaryDto;
import com.umtech.service.AdminSummaryService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/summary")
@PreAuthorize("hasRole('ADMIN')")
public class AdminSummaryController {
    private final AdminSummaryService summaryService;

    public AdminSummaryController(AdminSummaryService summaryService) {
        this.summaryService = summaryService;
    }

    @GetMapping
    public AdminSummaryDto summary() {
        return summaryService.summary();
    }
}
