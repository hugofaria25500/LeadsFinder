package com.leadsfinder.crm;

import com.leadsfinder.crm.Dtos.ProjectRequest;
import com.leadsfinder.crm.Dtos.ProjectResponse;
import com.leadsfinder.crm.Dtos.TaskResponse;
import com.leadsfinder.web.BadRequestException;
import com.leadsfinder.web.NotFoundException;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Business logic for client projects and their checklists. */
@Service
@Transactional
public class ProjectService {

    private static final int MAX_TASKS = 100;

    private final ProjectRepository projects;
    private final ProjectTaskRepository tasks;
    private final CompanyRepository companies;
    private final CategoryRepository categories;

    public ProjectService(ProjectRepository projects, ProjectTaskRepository tasks,
                          CompanyRepository companies, CategoryRepository categories) {
        this.projects = projects;
        this.tasks = tasks;
        this.companies = companies;
        this.categories = categories;
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> list() {
        // Load everything once instead of querying per project.
        Map<Long, Company> leads = companies.findAll().stream().collect(Collectors.toMap(Company::getId, Function.identity()));
        Map<Long, Category> cats = categories.findAll().stream().collect(Collectors.toMap(Category::getId, Function.identity()));
        Map<Long, List<ProjectTask>> byProject = tasks.findAllByOrderByIdAsc().stream()
                .collect(Collectors.groupingBy(ProjectTask::getProjectId));
        return projects.findAllByOrderByIdDesc().stream().map(p -> {
            Company lead = p.getCompanyId() == null ? null : leads.get(p.getCompanyId());
            Category category = lead == null ? null : cats.get(lead.getCategoryId());
            return toResponse(p, lead, category, byProject.getOrDefault(p.getId(), List.of()));
        }).toList();
    }

    public ProjectResponse create(ProjectRequest r) {
        if (r.companyId() == null) throw new BadRequestException("Choose the client of the project");
        Project p = Project.create();
        apply(p, r);
        Project saved = projects.save(p);
        if (r.steps() != null) r.steps().forEach(step -> tasks.save(new ProjectTask(saved.getId(), step.trim())));
        return respond(saved);
    }

    public ProjectResponse update(Long id, ProjectRequest r) {
        Project p = get(id);
        apply(p, r);
        return respond(p);
    }

    public void delete(Long id) {
        Project p = get(id);
        tasks.deleteByProjectId(id); // SQLite foreign keys are not enforced by default
        projects.delete(p);
    }

    public ProjectResponse addTask(Long projectId, String title) {
        Project p = get(projectId);
        if (tasks.countByProjectId(projectId) >= MAX_TASKS) throw new BadRequestException("This project has too many tasks");
        tasks.save(new ProjectTask(projectId, title.trim()));
        return respond(p);
    }

    public ProjectResponse setDone(Long projectId, Long taskId, boolean done) {
        Project p = get(projectId);
        task(projectId, taskId).setDone(done);
        return respond(p);
    }

    public ProjectResponse deleteTask(Long projectId, Long taskId) {
        Project p = get(projectId);
        tasks.delete(task(projectId, taskId));
        return respond(p);
    }

    private Project get(Long id) {
        return projects.findById(id).orElseThrow(() -> new NotFoundException("Project not found"));
    }

    /** The task, only if it belongs to that project. */
    private ProjectTask task(Long projectId, Long taskId) {
        return tasks.findById(taskId).filter(t -> t.getProjectId().equals(projectId))
                .orElseThrow(() -> new NotFoundException("Task not found"));
    }

    private void apply(Project p, ProjectRequest r) {
        if (r.companyId() != null && !companies.existsById(r.companyId())) throw new NotFoundException("Lead not found");
        p.setName(r.name().trim());
        p.setCompanyId(r.companyId());
        p.setDeadline(r.deadline());
        p.setNotes(r.notes() == null || r.notes().isBlank() ? null : r.notes().trim());
    }

    private ProjectResponse respond(Project p) {
        Company lead = p.getCompanyId() == null ? null : companies.findById(p.getCompanyId()).orElse(null);
        Category category = lead == null ? null : categories.findById(lead.getCategoryId()).orElse(null);
        return toResponse(p, lead, category, tasks.findByProjectIdOrderByIdAsc(p.getId()));
    }

    private static ProjectResponse toResponse(Project p, Company lead, Category category, List<ProjectTask> list) {
        return new ProjectResponse(p.getId(), p.getName(), p.getCompanyId(),
                lead == null ? null : lead.getName(),
                category == null ? null : category.getId(),
                category == null ? null : category.getName(),
                category == null ? null : category.getColor(),
                p.getDeadline(),
                p.getDeadline() == null ? null : ChronoUnit.DAYS.between(LocalDate.now(), p.getDeadline()),
                p.getNotes(),
                p.getCreatedAt(),
                list.stream().map(t -> new TaskResponse(t.getId(), t.getTitle(), t.isDone())).toList());
    }
}
