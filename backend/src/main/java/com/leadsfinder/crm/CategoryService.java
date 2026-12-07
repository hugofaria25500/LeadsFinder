package com.leadsfinder.crm;

import com.leadsfinder.crm.Dtos.CategoryRequest;
import com.leadsfinder.crm.Dtos.CategoryResponse;
import com.leadsfinder.web.BadRequestException;
import com.leadsfinder.web.NotFoundException;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Business logic for categories. */
@Service
@Transactional
public class CategoryService {

    private static final Set<CompanyStatus> OPEN = Stream.of(CompanyStatus.values())
            .filter(CompanyStatus::isOpen).collect(Collectors.toSet());

    private final CategoryRepository categories;
    private final CompanyRepository companies;
    private final CompanyNoteRepository notes;
    private final InspirationRepository inspirations;
    private final ExpenseRepository expenseRepo;
    private final DomainRepository domainRepo;
    private final ProjectRepository projectRepo;

    public CategoryService(CategoryRepository categories, CompanyRepository companies, CompanyNoteRepository notes,
                           InspirationRepository inspirations, ExpenseRepository expenseRepo, DomainRepository domainRepo,
                           ProjectRepository projectRepo) {
        this.inspirations = inspirations;
        this.expenseRepo = expenseRepo;
        this.domainRepo = domainRepo;
        this.projectRepo = projectRepo;
        this.categories = categories;
        this.companies = companies;
        this.notes = notes;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> list() {
        return categories.findAllByOrderByNameAsc().stream().map(this::toResponse).toList();
    }

    public CategoryResponse create(CategoryRequest request) {
        String name = request.name().trim();
        if (categories.existsByNameIgnoreCase(name)) {
            throw new BadRequestException("A category with this name already exists");
        }
        return toResponse(categories.save(new Category(name, request.color())));
    }

    public CategoryResponse update(Long id, CategoryRequest request) {
        Category category = get(id);
        String name = request.name().trim();
        if (!name.equalsIgnoreCase(category.getName()) && categories.existsByNameIgnoreCase(name)) {
            throw new BadRequestException("A category with this name already exists");
        }
        category.setName(name);
        category.setColor(request.color());
        return toResponse(category); // saved automatically at the end of the transaction
    }

    /** Deletes the category together with its companies, their notes and its inspirations. */
    public void delete(Long id) {
        Category category = get(id);
        List<Company> inside = companies.findByCategoryId(id);
        notes.deleteByCompanyIdIn(inside.stream().map(Company::getId).toList());
        inside.forEach(c -> { // keep the costs, domains and projects, just unlink them
            expenseRepo.findByCompanyId(c.getId()).forEach(e -> e.setCompanyId(null));
            domainRepo.findByCompanyId(c.getId()).forEach(d -> d.setCompanyId(null));
            projectRepo.findByCompanyId(c.getId()).forEach(p -> p.setCompanyId(null));
        });
        companies.deleteAll(inside);
        inspirations.deleteByCategoryId(id);
        categories.delete(category);
    }

    @Transactional(readOnly = true)
    public Category get(Long id) {
        return categories.findById(id).orElseThrow(() -> new NotFoundException("Category " + id + " not found"));
    }

    private CategoryResponse toResponse(Category c) {
        return new CategoryResponse(c.getId(), c.getName(), c.getColor(),
                companies.countByCategoryId(c.getId()), companies.countByCategoryIdAndStatusIn(c.getId(), OPEN));
    }
}
