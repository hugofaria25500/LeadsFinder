package com.leadsfinder.crm;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    /** Newest first. */
    List<Project> findAllByOrderByIdDesc();

    List<Project> findByCompanyId(Long companyId);
}
