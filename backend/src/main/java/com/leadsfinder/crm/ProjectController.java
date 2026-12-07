package com.leadsfinder.crm;

import com.leadsfinder.crm.Dtos.ProjectRequest;
import com.leadsfinder.crm.Dtos.ProjectResponse;
import com.leadsfinder.crm.Dtos.TaskDoneRequest;
import com.leadsfinder.crm.Dtos.TaskRequest;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** REST endpoints for client projects. Thin: validation here, logic in ProjectService. */
@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectService service;

    public ProjectController(ProjectService service) {
        this.service = service;
    }

    @GetMapping
    public List<ProjectResponse> list() {
        return service.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectResponse create(@Valid @RequestBody ProjectRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    public ProjectResponse update(@PathVariable Long id, @Valid @RequestBody ProjectRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }

    @PostMapping("/{id}/tasks")
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectResponse addTask(@PathVariable Long id, @Valid @RequestBody TaskRequest request) {
        return service.addTask(id, request.title());
    }

    /** Ticks or unticks a task. */
    @PatchMapping("/{id}/tasks/{taskId}")
    public ProjectResponse setDone(@PathVariable Long id, @PathVariable Long taskId, @Valid @RequestBody TaskDoneRequest request) {
        return service.setDone(id, taskId, request.done());
    }

    @DeleteMapping("/{id}/tasks/{taskId}")
    public ProjectResponse deleteTask(@PathVariable Long id, @PathVariable Long taskId) {
        return service.deleteTask(id, taskId);
    }
}
