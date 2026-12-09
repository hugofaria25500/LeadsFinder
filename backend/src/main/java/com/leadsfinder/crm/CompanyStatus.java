package com.leadsfinder.crm;

/**
 * Where a lead is in your sales process, in the order a sale normally moves.
 * NEW = not contacted yet; CONTACT_ATTEMPT = called/wrote without reaching the decision maker;
 * DECISION_MAKER = spoke to whoever decides; PREPARING_PROPOSAL = they agreed to see it and you are building it;
 * PROPOSAL_SENT = link and prices sent; FOLLOW_UP = they saw it, you wait for an answer;
 * NEGOTIATION = doubts, price, adjustments; WON / LOST = finished.
 */
public enum CompanyStatus {
    NEW, CONTACT_ATTEMPT, DECISION_MAKER, PREPARING_PROPOSAL, PROPOSAL_SENT, FOLLOW_UP, NEGOTIATION, WON, LOST;

    /** Won and lost leads are finished: they are no longer "open". */
    public boolean isOpen() {
        return this != WON && this != LOST;
    }
}
