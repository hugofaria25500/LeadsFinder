-- Clearer sales stages plus a "next action" per lead.
--
-- Old stage            -> new stage              next action given to the lead
-- NEW                  -> NEW                    CALL
-- CONTACTED            -> CONTACT_ATTEMPT        FOLLOW_UP
-- NO_ANSWER            -> CONTACT_ATTEMPT        CALL        (try again)
-- MEETING              -> DECISION_MAKER         PRESENT_PROPOSAL
-- PROPOSAL             -> PROPOSAL_SENT          FOLLOW_UP
-- NEGOTIATION          -> NEGOTIATION            FOLLOW_UP
-- WON                  -> WON                    CLOSE
-- LOST                 -> LOST                   (none)
ALTER TABLE companies ADD COLUMN next_action TEXT;

-- The next action is derived from the OLD status, so it must be set before the status is renamed.
UPDATE companies SET next_action = CASE status
    WHEN 'NEW'         THEN 'CALL'
    WHEN 'CONTACTED'   THEN 'FOLLOW_UP'
    WHEN 'NO_ANSWER'   THEN 'CALL'
    WHEN 'MEETING'     THEN 'PRESENT_PROPOSAL'
    WHEN 'PROPOSAL'    THEN 'FOLLOW_UP'
    WHEN 'NEGOTIATION' THEN 'FOLLOW_UP'
    WHEN 'WON'         THEN 'CLOSE'
    ELSE NULL
END;

UPDATE companies SET status = CASE status
    WHEN 'CONTACTED' THEN 'CONTACT_ATTEMPT'
    WHEN 'NO_ANSWER' THEN 'CONTACT_ATTEMPT'
    WHEN 'MEETING'   THEN 'DECISION_MAKER'
    WHEN 'PROPOSAL'  THEN 'PROPOSAL_SENT'
    ELSE status
END;

-- The automatic history lines ("Status: NEW → MEETING") keep reading correctly.
UPDATE company_notes SET content =
    REPLACE(REPLACE(REPLACE(REPLACE(content,
        'CONTACTED', 'CONTACT_ATTEMPT'),
        'NO_ANSWER', 'CONTACT_ATTEMPT'),
        'MEETING', 'DECISION_MAKER'),
        'PROPOSAL', 'PROPOSAL_SENT')
WHERE automatic = 1 AND content LIKE 'Status: %';
