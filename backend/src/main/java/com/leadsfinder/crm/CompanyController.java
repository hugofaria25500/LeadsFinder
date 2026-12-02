package com.leadsfinder.crm;

import com.leadsfinder.crm.Dtos.CompanyRequest;
import com.leadsfinder.crm.Dtos.CompanyResponse;
import com.leadsfinder.crm.Dtos.NoteRequest;
import com.leadsfinder.crm.Dtos.NoteResponse;
import com.leadsfinder.crm.Dtos.StatusRequest;
import com.leadsfinder.web.PageResponse;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** REST endpoints for companies and their notes. */
@RestController
@RequestMapping("/api/companies")
public class CompanyController {

    private final CompanyService service;

    public CompanyController(CompanyService service) {
        this.service = service;
    }

    @GetMapping
    public PageResponse<CompanyResponse> list(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) CompanyStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "false") boolean dueOnly,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @RequestParam(defaultValue = "updatedAt") String sort,
            @RequestParam(defaultValue = "true") boolean desc) {
        return PageResponse.of(service.search(categoryId, q, status, from, to, dueOnly, page, size, sort, desc), CompanyResponse::from);
    }

    @GetMapping("/{id}")
    public CompanyResponse get(@PathVariable Long id) {
        return CompanyResponse.from(service.get(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CompanyResponse create(@Valid @RequestBody CompanyRequest request) {
        return CompanyResponse.from(service.create(request));
    }

    @PutMapping("/{id}")
    public CompanyResponse update(@PathVariable Long id, @Valid @RequestBody CompanyRequest request) {
        return CompanyResponse.from(service.update(id, request));
    }

    @PatchMapping("/{id}/status")
    public CompanyResponse changeStatus(@PathVariable Long id, @Valid @RequestBody StatusRequest request) {
        return CompanyResponse.from(service.changeStatus(id, request.status()));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }

    @GetMapping("/{id}/notes")
    public List<NoteResponse> notes(@PathVariable Long id) {
        return service.notesOf(id).stream().map(NoteResponse::from).toList();
    }

    @PostMapping("/{id}/notes")
    @ResponseStatus(HttpStatus.CREATED)
    public NoteResponse addNote(@PathVariable Long id, @Valid @RequestBody NoteRequest request) {
        return NoteResponse.from(service.addNote(id, request.content()));
    }

    @DeleteMapping("/{id}/notes")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void clearNotes(@PathVariable Long id) {
        service.clearNotes(id);
    }

    @DeleteMapping("/{id}/notes/{noteId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteNote(@PathVariable Long id, @PathVariable Long noteId) {
        service.deleteNote(id, noteId);
    }
}
