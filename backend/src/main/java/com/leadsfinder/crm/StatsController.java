package com.leadsfinder.crm;

import com.leadsfinder.crm.Dtos.FinanceResponse;
import com.leadsfinder.crm.Dtos.StatsResponse;
import com.leadsfinder.crm.Dtos.SaleResponse;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Read-only endpoints for the statistics and sales pages. */
@RestController
public class StatsController {

    private final StatsService service;

    public StatsController(StatsService service) {
        this.service = service;
    }

    @GetMapping("/api/stats")
    public StatsResponse stats() {
        return service.stats();
    }

    @GetMapping("/api/finance")
    public FinanceResponse finance() {
        return service.finance();
    }

    @GetMapping("/api/sales")
    public List<SaleResponse> sales() {
        return service.sales();
    }
}
