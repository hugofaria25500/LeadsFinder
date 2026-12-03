package com.leadsfinder.crm;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import java.time.LocalDate;
import java.time.YearMonth;
import org.junit.jupiter.api.Test;

/** How a domain turns into costs: one payment per paid year, starting at registration. */
class DomainTest {

    private static Domain domain(String registered, String expires, Long annualCents) {
        Domain d = Domain.create();
        d.setName("example.pt");
        d.setRegisteredOn(LocalDate.parse(registered));
        d.setExpiresOn(LocalDate.parse(expires));
        d.setAnnualCents(annualCents);
        return d;
    }

    @Test
    void oneYearRegisteredIsPaidOnce() {
        Expense cost = domain("2025-06-20", "2026-06-20", 1450L).asYearlyCost();
        assertEquals(1450, cost.spentUpTo(YearMonth.of(2026, 12)));
        assertEquals(0, cost.monthlyCentsAt(YearMonth.of(2026, 12))); // expired and not renewed: no more cost
    }

    @Test
    void eachRenewalAddsAPayment() {
        Expense cost = domain("2025-06-20", "2027-06-20", 1200L).asYearlyCost(); // renewed once
        assertEquals(2 * 1200, cost.spentUpTo(YearMonth.of(2026, 12)));
        assertEquals(100, cost.monthlyCentsAt(YearMonth.of(2026, 12))); // 12 EUR / 12 months
    }

    @Test
    void noReportedCostMeansNoExpense() {
        assertNull(domain("2025-06-20", "2026-06-20", null).asYearlyCost());
    }
}
