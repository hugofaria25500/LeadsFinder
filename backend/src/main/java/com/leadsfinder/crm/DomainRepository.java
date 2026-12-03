package com.leadsfinder.crm;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DomainRepository extends JpaRepository<Domain, Long> {

    /** Closest expiry first (the ones that need attention), id breaks ties. */
    List<Domain> findAllByOrderByExpiresOnAscIdAsc();

    List<Domain> findByCompanyId(Long companyId);

    boolean existsByName(String name);
}
