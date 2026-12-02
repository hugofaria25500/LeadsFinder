package com.leadsfinder.lead;

import java.util.List;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Recalculates every lead's opportunity score when the app starts.
 * This way, if the scoring rules change in a new version, old rows follow the new rules automatically.
 */
@Component
public class ScoreRefresher implements ApplicationRunner {

    private final LeadRepository repository;

    public ScoreRefresher(LeadRepository repository) {
        this.repository = repository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        List<Lead> all = repository.findAll();
        all.forEach(Lead::refreshScore); // changes are saved when the transaction ends
    }
}
