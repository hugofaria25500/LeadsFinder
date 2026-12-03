package com.leadsfinder.crm;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.time.YearMonth;
import org.junit.jupiter.api.Test;

/** The month-by-month rules for one-off, monthly and yearly costs (no database needed). */
class ExpenseTest {

    private static Expense cost(long cents, String start, Expense.Recurrence recurrence, String end) {
        Expense e = Expense.create();
        e.setAmountCents(cents);
        e.setStartDate(LocalDate.parse(start));
        e.setRecurrence(recurrence);
        e.setEndDate(end == null ? null : LocalDate.parse(end));
        return e;
    }

    @Test
    void aOneOffCostHappensOnlyInItsMonth() {
        Expense e = cost(1200, "2026-03-15", Expense.Recurrence.ONCE, null);
        assertTrue(e.occursIn(YearMonth.of(2026, 3)));
        assertFalse(e.occursIn(YearMonth.of(2026, 4)));
        assertFalse(e.occursIn(YearMonth.of(2026, 2)));
        assertEquals(1200, e.spentUpTo(YearMonth.of(2026, 12)));
        assertEquals(0, e.spentUpTo(YearMonth.of(2026, 2))); // not started yet
    }

    @Test
    void aMonthlyCostRepeatsUntilItsEndMonthInclusive() {
        Expense e = cost(2000, "2026-01-10", Expense.Recurrence.MONTHLY, "2026-04-02");
        assertEquals(4 * 2000, e.spentUpTo(YearMonth.of(2026, 12))); // jan, feb, mar, apr
        assertFalse(e.occursIn(YearMonth.of(2026, 5)));
        assertEquals(0, e.monthlyCentsAt(YearMonth.of(2026, 6))); // ended: no longer on the bill
        assertEquals(2000, e.monthlyCentsAt(YearMonth.of(2026, 4)));
    }

    @Test
    void aRunningMonthlyCostKeepsCounting() {
        Expense e = cost(500, "2026-10-01", Expense.Recurrence.MONTHLY, null);
        assertEquals(3 * 500, e.spentUpTo(YearMonth.of(2026, 12)));
    }

    @Test
    void aYearlyCostComesBackEveryTwelveMonths() {
        Expense e = cost(12000, "2025-06-20", Expense.Recurrence.YEARLY, null);
        assertTrue(e.occursIn(YearMonth.of(2025, 6)));
        assertTrue(e.occursIn(YearMonth.of(2026, 6)));
        assertFalse(e.occursIn(YearMonth.of(2026, 7)));
        assertEquals(2 * 12000, e.spentUpTo(YearMonth.of(2026, 12)));
        assertEquals(1000, e.monthlyCentsAt(YearMonth.of(2026, 12))); // spread over 12 months
    }
}
