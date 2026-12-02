package com.leadsfinder.crm;

/** Where a company is in your sales process, in the order a sale normally moves. */
public enum CompanyStatus {
    NEW, CONTACTED, MEETING, PROPOSAL, WON, LOST;

    /** Won and lost deals are finished: they are no longer "open". */
    public boolean isOpen() {
        return this != WON && this != LOST;
    }
}
