package com.leadsfinder.lead;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StatusChangeRepository extends JpaRepository<StatusChange, Long> {
    List<StatusChange> findByLeadIdOrderByChangedAtDesc(Long leadId);

    void deleteByLeadId(Long leadId);
}
