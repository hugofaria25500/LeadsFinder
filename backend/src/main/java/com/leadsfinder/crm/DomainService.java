package com.leadsfinder.crm;

import com.leadsfinder.crm.Dtos.DomainRequest;
import com.leadsfinder.crm.Dtos.DomainResponse;
import com.leadsfinder.web.BadRequestException;
import com.leadsfinder.web.NotFoundException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Business logic for the client domains and their renewal dates. */
@Service
@Transactional
public class DomainService {

    // "clinicasol.pt", "sub.example.co.uk": letters, digits and dashes in labels separated by dots (lower case).
    private static final Pattern HOST = Pattern.compile("^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$");
    private static final LocalDate EARLIEST = LocalDate.of(2000, 1, 1);

    private final DomainRepository domains;
    private final CompanyRepository companies;

    public DomainService(DomainRepository domains, CompanyRepository companies) {
        this.domains = domains;
        this.companies = companies;
    }

    @Transactional(readOnly = true)
    public List<DomainResponse> list() {
        Map<Long, String> names = companies.findAll().stream().collect(Collectors.toMap(Company::getId, Company::getName));
        return domains.findAllByOrderByExpiresOnAscIdAsc().stream().map(d -> toResponse(d, names)).toList();
    }

    public DomainResponse create(DomainRequest r) {
        Domain d = Domain.create();
        apply(d, r, true);
        return respond(domains.save(d));
    }

    public DomainResponse update(Long id, DomainRequest r) {
        Domain d = get(id);
        apply(d, r, !normalise(r.name()).equals(d.getName())); // only check for duplicates when the name changes
        return respond(d);
    }

    /** One more paid year: the expiry moves forward by 12 months. */
    public DomainResponse renew(Long id) {
        Domain d = get(id);
        d.setExpiresOn(d.getExpiresOn().plusYears(1));
        return respond(d);
    }

    public void delete(Long id) {
        domains.delete(get(id));
    }

    private Domain get(Long id) {
        return domains.findById(id).orElseThrow(() -> new NotFoundException("Domain not found"));
    }

    /** "  WWW.ClinicaSol.pt " -> "clinicasol.pt". */
    static String normalise(String raw) {
        String n = raw.trim().toLowerCase();
        return n.startsWith("www.") ? n.substring(4) : n;
    }

    private void apply(Domain d, DomainRequest r, boolean checkDuplicate) {
        String name = normalise(r.name());
        if (name.length() > 253 || !HOST.matcher(name).matches()) throw new BadRequestException("That is not a valid domain name");
        if (checkDuplicate && domains.existsByName(name)) throw new BadRequestException("This domain is already registered");
        if (r.registeredOn().isBefore(EARLIEST)) throw new BadRequestException("The registration date is too far in the past");
        if (!r.expiresOn().isAfter(r.registeredOn())) throw new BadRequestException("The expiry must be after the registration");
        if (r.companyId() != null && !companies.existsById(r.companyId())) throw new NotFoundException("Lead not found");
        d.setName(name);
        d.setCompanyId(r.companyId());
        d.setRegistrar(r.registrar() == null || r.registrar().isBlank() ? null : r.registrar().trim());
        d.setRegisteredOn(r.registeredOn());
        d.setExpiresOn(r.expiresOn());
        d.setAnnualCents(r.annualCost() == null ? null : r.annualCost().movePointRight(2).longValueExact());
    }

    private DomainResponse respond(Domain d) {
        String lead = d.getCompanyId() == null ? null : companies.findById(d.getCompanyId()).map(Company::getName).orElse(null);
        return toResponse(d, lead == null ? Map.of() : Map.of(d.getCompanyId(), lead));
    }

    private static DomainResponse toResponse(Domain d, Map<Long, String> leadNames) {
        return new DomainResponse(d.getId(), d.getName(), d.getCompanyId(),
                d.getCompanyId() == null ? null : leadNames.get(d.getCompanyId()), d.getRegistrar(),
                d.getRegisteredOn(), d.getExpiresOn(), Company.euros(d.getAnnualCents()),
                ChronoUnit.DAYS.between(LocalDate.now(), d.getExpiresOn()));
    }
}
