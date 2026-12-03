package com.leadsfinder.crm;

import com.leadsfinder.crm.Dtos.InspirationRequest;
import com.leadsfinder.crm.Dtos.InspirationResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** REST endpoints for the inspiration gallery. Thin: validation here, logic in InspirationService. */
@RestController
@RequestMapping("/api/inspirations")
public class InspirationController {

    private final InspirationService service;

    public InspirationController(InspirationService service) {
        this.service = service;
    }

    @GetMapping
    public List<InspirationResponse> list(@RequestParam Long categoryId) {
        return service.list(categoryId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public InspirationResponse create(@Valid @RequestBody InspirationRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    public InspirationResponse update(@PathVariable Long id, @Valid @RequestBody InspirationRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
