package com.leadsfinder.crm;

/** Where a lead is in your sales process, in the order a sale normally moves. */
public enum CompanyStatus {
    NEW, CONTACTED, NO_ANSWER, MEETING, PROPOSAL, NEGOTIATION, WON, LOST;

    /** Won and lost leads are finished: they are no longer "open". */
    public boolean isOpen() {
        return this != WON && this != LOST;
    }
}
