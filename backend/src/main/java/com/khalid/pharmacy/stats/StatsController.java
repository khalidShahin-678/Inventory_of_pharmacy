package com.khalid.pharmacy.stats;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/stats")
public class StatsController {

    private final StatsService statsService;

    public StatsController(StatsService statsService) {
        this.statsService = statsService;
    }

    /** الإحصاءات والتحليلات: للأدمن والصيدلي بس. */
    @PreAuthorize("hasAnyRole('ADMIN', 'PHARMACIST')")
    @GetMapping
    public StatsResponse overview() {
        return statsService.overview();
    }
}
