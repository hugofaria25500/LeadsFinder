package com.leadsfinder.crm;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InspirationRepository extends JpaRepository<Inspiration, Long> {

    /** One category's gallery, newest first; id breaks ties so the order is stable. */
    List<Inspiration> findByCategoryIdOrderByCreatedAtDescIdDesc(Long categoryId);

    void deleteByCategoryId(Long categoryId);
}
