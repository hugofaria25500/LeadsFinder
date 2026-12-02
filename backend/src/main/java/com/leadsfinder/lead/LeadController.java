package com.leadsfinder.lead;

import com.leadsfinder.analyzer.AnalysisService;
import com.leadsfinder.web.PageResponse;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** REST endpoints for leads. Thin on purpose: validation here, logic in LeadService. */
@RestController
@RequestMapping("/api/leads")
public class LeadController {

    private final LeadService service;
    private final AnalysisService analysis;

    public LeadController(LeadService service, AnalysisService analysis) {
        this.service = service;
        this.analysis = analysis;
    }

    @GetMapping
    public PageResponse<LeadResponse> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) LeadStatus status,
            @RequestParam(required = false) Integer minScore,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sort,
            @RequestParam(defaultValue = "true") boolean desc) {
        return PageResponse.of(service.search(q, status, minScore, page, size, sort, desc), LeadResponse::from);
    }

    /** Every lead that has coordinates (capped at 2000) for the map screen. */
    @GetMapping("/map")
    public List<MapPoint> map() {
        return service.mapPoints().stream().map(MapPoint::from).toList();
    }

    @GetMapping("/{id}")
    public LeadResponse get(@PathVariable Long id) {
        return LeadResponse.from(service.get(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LeadResponse create(@Valid @RequestBody LeadRequest request) {
        return LeadResponse.from(service.create(request));
    }

    @PutMapping("/{id}")
    public LeadResponse update(@PathVariable Long id, @Valid @RequestBody LeadRequest request) {
        return LeadResponse.from(service.update(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }

    /** Kanban: change only the pipeline stage. */
    @PatchMapping("/{id}/status")
    public LeadResponse changeStatus(@PathVariable Long id, @Valid @RequestBody StatusRequest request) {
        return LeadResponse.from(service.changeStatus(id, request.status()));
    }

    /** Downloads and scores the lead's website. */
    @PostMapping("/{id}/analyze")
    public LeadResponse analyze(@PathVariable Long id) {
        return LeadResponse.from(analysis.analyze(id));
    }

    /** Analyzes leads whose website was never checked (max 30 per call). */
    @PostMapping("/analyze-pending")
    public Map<String, Integer> analyzePending(@RequestParam(defaultValue = "20") int limit) {
        return Map.of("analyzed", analysis.analyzePending(limit));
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

    @DeleteMapping("/{id}/notes/{noteId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteNote(@PathVariable Long id, @PathVariable Long noteId) {
        service.deleteNote(id, noteId);
    }

    @GetMapping("/{id}/history")
    public List<StatusChangeResponse> history(@PathVariable Long id) {
        return service.historyOf(id).stream().map(StatusChangeResponse::from).toList();
    }
}
