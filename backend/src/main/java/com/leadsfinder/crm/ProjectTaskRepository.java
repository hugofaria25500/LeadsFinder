package com.leadsfinder.crm;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectTaskRepository extends JpaRepository<ProjectTask, Long> {

    /** All tasks in the order they were added. */
    List<ProjectTask> findAllByOrderByIdAsc();

    List<ProjectTask> findByProjectIdOrderByIdAsc(Long projectId);

    long countByProjectId(Long projectId);

    void deleteByProjectId(Long projectId);
}
