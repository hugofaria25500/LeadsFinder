package com.leadsfinder.crm;

import com.leadsfinder.crm.Dtos.InspirationRequest;
import com.leadsfinder.crm.Dtos.InspirationResponse;
import com.leadsfinder.web.NotFoundException;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Business logic for the inspiration gallery. Filtering by tag/text is done in the UI (a personal gallery is small). */
@Service
@Transactional
public class InspirationService {

    private final InspirationRepository repo;
    private final CategoryRepository categories;

    public InspirationService(InspirationRepository repo, CategoryRepository categories) {
        this.repo = repo;
        this.categories = categories;
    }

    @Transactional(readOnly = true)
    public List<InspirationResponse> list(Long categoryId) {
        return repo.findByCategoryIdOrderByCreatedAtDescIdDesc(categoryId).stream().map(this::toResponse).toList();
    }

    public InspirationResponse create(InspirationRequest r) {
        Inspiration i = Inspiration.create();
        apply(i, r);
        return toResponse(repo.save(i));
    }

    public InspirationResponse update(Long id, InspirationRequest r) {
        Inspiration i = repo.findById(id).orElseThrow(() -> new NotFoundException("Inspiration not found"));
        apply(i, r);
        return toResponse(i);
    }

    public void delete(Long id) {
        if (!repo.existsById(id)) throw new NotFoundException("Inspiration not found");
        repo.deleteById(id);
    }

    private void apply(Inspiration i, InspirationRequest r) {
        if (!categories.existsById(r.categoryId())) throw new NotFoundException("Category not found");
        i.setCategoryId(r.categoryId());
        i.setTitle(r.title().trim());
        i.setUrl(r.url().trim());
        i.setNotes(blankToNull(r.notes()));
        i.setImage(blankToNull(r.image()));
    }

        private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    private InspirationResponse toResponse(Inspiration i) {
        return new InspirationResponse(i.getId(), i.getCategoryId(), i.getTitle(), i.getUrl(),
                i.getNotes(), i.getImage(), i.getCreatedAt());
    }
}
