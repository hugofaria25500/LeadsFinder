package com.leadsfinder.crm;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InspirationRepository extends JpaRepository<Inspiration, Long> {

    /** Newest first; id breaks ties so the order is stable. */
    List<Inspiration> findAllByOrderByCreatedAtDescIdDesc();
}
