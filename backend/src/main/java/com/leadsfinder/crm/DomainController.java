package com.leadsfinder.crm;

import com.leadsfinder.crm.Dtos.DomainRequest;
import com.leadsfinder.crm.Dtos.DomainResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** REST endpoints for client domains. Thin: validation here, logic in DomainService. */
@RestController
@RequestMapping("/api/domains")
public class DomainController {

    private final DomainService service;

    public DomainController(DomainService service) {
        this.service = service;
    }

    @GetMapping
    public List<DomainResponse> list() {
        return service.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DomainResponse create(@Valid @RequestBody DomainRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    public DomainResponse update(@PathVariable Long id, @Valid @RequestBody DomainRequest request) {
        return service.update(id, request);
    }

    /** "Renovar": one more paid year. */
    @PostMapping("/{id}/renew")
    public DomainResponse renew(@PathVariable Long id) {
        return service.renew(id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
