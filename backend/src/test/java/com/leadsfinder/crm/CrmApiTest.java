package com.leadsfinder.crm;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

@SpringBootTest(properties = {"LEADS_API_TOKEN=test-token", "LEADS_DB_PATH=target/test-crm.db"})
@AutoConfigureMockMvc
class CrmApiTest {

    @Autowired MockMvc mvc;
    @Autowired CompanyRepository companies;
    @Autowired CompanyNoteRepository notes;
    @Autowired CategoryRepository categories;
    @Autowired InspirationRepository inspirations;
    @Autowired ExpenseRepository expenses;
    @Autowired DomainRepository domains;
    @Autowired ProjectRepository projects;
    @Autowired ProjectTaskRepository projectTasks;

    @BeforeEach
    void clean() {
        projectTasks.deleteAll();
        projects.deleteAll();
        domains.deleteAll();
        expenses.deleteAll();
        inspirations.deleteAll();
        notes.deleteAll();
        companies.deleteAll();
        categories.deleteAll();
    }

    private MockHttpServletRequestBuilder authed(MockHttpServletRequestBuilder b) {
        return b.header("X-Api-Token", "test-token");
    }

    private MockHttpServletRequestBuilder json(MockHttpServletRequestBuilder b, String body) {
        return authed(b).contentType(MediaType.APPLICATION_JSON).content(body);
    }

    /** Extracts the numeric "id" from a JSON response body. */
    private static long idOf(String body) {
        return Long.parseLong(body.replaceAll(".*?\"id\":(\\d+).*", "$1"));
    }

    private long newCategory(String name) throws Exception {
        String body = mvc.perform(json(post("/api/categories"), "{\"name\":\"" + name + "\",\"color\":\"indigo\"}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return idOf(body);
    }

    private long newCompany(long categoryId, String extraJson) throws Exception {
        String body = mvc.perform(json(post("/api/companies"), "{\"categoryId\":" + categoryId + ",\"phone\":\"912345678\",\"leadDate\":\"2026-01-15\"," + extraJson + "}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return idOf(body);
    }

    // ---------- categories ----------

    @Test
    void categoriesCanBeCreatedRenamedAndListedWithCounts() throws Exception {
        long id = newCategory("Dental clinics");
        newCompany(id, "\"name\":\"Clinica Sol\"");
        newCompany(id, "\"name\":\"Clinica Lua\",\"status\":\"WON\"");

        mvc.perform(authed(get("/api/categories")))
                .andExpect(jsonPath("$[0].name").value("Dental clinics"))
                .andExpect(jsonPath("$[0].companyCount").value(2))
                .andExpect(jsonPath("$[0].openCount").value(1)); // the won one is not open

        mvc.perform(json(put("/api/categories/" + id), "{\"name\":\"Dentists\",\"color\":\"rose\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Dentists"));
    }

    @Test
    void duplicateAndInvalidCategoriesAreRejected() throws Exception {
        newCategory("Clinics");
        mvc.perform(json(post("/api/categories"), "{\"name\":\"clinics\",\"color\":\"blue\"}")).andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/categories"), "{\"name\":\"\",\"color\":\"blue\"}")).andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/categories"), "{\"name\":\"X\",\"color\":\"<script>\"}")).andExpect(status().isBadRequest());
    }

    @Test
    void deletingACategoryDeletesItsCompaniesAndNotes() throws Exception {
        long cat = newCategory("Temp");
        long company = newCompany(cat, "\"name\":\"A\"");
        mvc.perform(json(post("/api/companies/" + company + "/notes"), "{\"content\":\"hello\"}")).andExpect(status().isCreated());

        mvc.perform(authed(delete("/api/categories/" + cat))).andExpect(status().isNoContent());

        org.junit.jupiter.api.Assertions.assertEquals(0, companies.count());
        org.junit.jupiter.api.Assertions.assertEquals(0, notes.count());
    }

    // ---------- companies ----------

    @Test
    void companyCrudAndValidation() throws Exception {
        long cat = newCategory("Clinics");
        long id = newCompany(cat, "\"name\":\"  Clinica Sol \",\"notes\":\"New website\",\"location\":\"Porto\",\"potential\":8,\"website\":\"https://sol.pt\"");

        mvc.perform(authed(get("/api/companies/" + id)))
                .andExpect(jsonPath("$.name").value("Clinica Sol")) // trimmed
                .andExpect(jsonPath("$.status").value("NEW"))
                .andExpect(jsonPath("$.notes").value("New website"))
                .andExpect(jsonPath("$.location").value("Porto"))
                .andExpect(jsonPath("$.potential").value(8))
                .andExpect(jsonPath("$.leadDate").value("2026-01-15"));

        mvc.perform(json(put("/api/companies/" + id), "{\"categoryId\":" + cat + ",\"name\":\"Clinica Lua\",\"email\":\"a@b.pt\",\"leadDate\":\"2026-02-01\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Clinica Lua"));

        // invalid input: potential above 10, javascript: website, no phone/email, no date, unknown category
        mvc.perform(json(post("/api/companies"), "{\"categoryId\":" + cat + ",\"name\":\"\"}")).andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/companies"), "{\"categoryId\":" + cat + ",\"name\":\"X\",\"phone\":\"9\",\"leadDate\":\"2026-01-01\",\"potential\":11}"))
                .andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/companies"), "{\"categoryId\":" + cat + ",\"name\":\"X\",\"phone\":\"9\",\"leadDate\":\"2026-01-01\",\"website\":\"javascript:alert(1)\"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/companies"), "{\"categoryId\":" + cat + ",\"name\":\"X\",\"leadDate\":\"2026-01-01\"}")).andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/companies"), "{\"categoryId\":" + cat + ",\"name\":\"X\",\"phone\":\"9\"}")).andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/companies"), "{\"categoryId\":99999,\"name\":\"X\",\"phone\":\"9\",\"leadDate\":\"2026-01-01\"}")).andExpect(status().isNotFound());

        mvc.perform(authed(delete("/api/companies/" + id))).andExpect(status().isNoContent());
        mvc.perform(authed(get("/api/companies/" + id))).andExpect(status().isNotFound());
    }

    @Test
    void listFiltersByCategoryTextAndStatusAndTreatsPercentLiterally() throws Exception {
        long a = newCategory("A");
        long b = newCategory("B");
        newCompany(a, "\"name\":\"Alpha\",\"contactName\":\"Maria\"");
        newCompany(a, "\"name\":\"Beta\",\"status\":\"WON\"");
        newCompany(b, "\"name\":\"Gamma\"");

        mvc.perform(authed(get("/api/companies?categoryId=" + a))).andExpect(jsonPath("$.total").value(2));
        mvc.perform(authed(get("/api/companies?categoryId=" + a + "&q=mari"))).andExpect(jsonPath("$.total").value(1));
        mvc.perform(authed(get("/api/companies?status=WON"))).andExpect(jsonPath("$.items[0].name").value("Beta"));
        mvc.perform(authed(get("/api/companies?q=%25"))).andExpect(jsonPath("$.total").value(0)); // "%" is not a wildcard
        mvc.perform(authed(get("/api/companies?sort=password"))).andExpect(status().isOk());      // unknown sort falls back
    }

    @Test
    void listFiltersByLeadDateRangeAndDueOnly() throws Exception {
        long cat = newCategory("D");
        newCompany(cat, "\"name\":\"Old\",\"leadDate\":\"2026-01-01\",\"nextFollowUp\":\"2020-01-01\"");
        newCompany(cat, "\"name\":\"New\",\"leadDate\":\"2026-03-01\"");
        newCompany(cat, "\"name\":\"Done\",\"leadDate\":\"2026-03-02\",\"status\":\"LOST\",\"nextFollowUp\":\"2020-01-01\"");

        mvc.perform(authed(get("/api/companies?from=2026-02-01"))).andExpect(jsonPath("$.total").value(2));
        mvc.perform(authed(get("/api/companies?to=2026-02-01"))).andExpect(jsonPath("$.total").value(1));
        mvc.perform(authed(get("/api/companies?dueOnly=true"))).andExpect(jsonPath("$.total").value(1)); // lost is excluded
        mvc.perform(authed(get("/api/companies?q=912345"))).andExpect(jsonPath("$.total").value(3));        // phone is searchable
    }

    @Test
    void nextActionIsSavedAndRejectedWhenUnknown() throws Exception {
        long cat = newCategory("N");
        long id = newCompany(cat, "\"name\":\"A\",\"nextAction\":\"CALL\"");
        mvc.perform(authed(get("/api/companies/" + id))).andExpect(jsonPath("$.nextAction").value("CALL"));
        // saving again without it clears it
        mvc.perform(json(put("/api/companies/" + id), "{\"categoryId\":" + cat + ",\"name\":\"A\",\"phone\":\"9\",\"leadDate\":\"2026-01-15\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.nextAction").doesNotExist());
        mvc.perform(json(post("/api/companies"), "{\"categoryId\":" + cat + ",\"name\":\"X\",\"phone\":\"9\",\"leadDate\":\"2026-01-15\",\"nextAction\":\"DANCE\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void defaultOrderIsLeadDateThenLocationAndEditingDoesNotMoveALead() throws Exception {
        long cat = newCategory("O");
        newCompany(cat, "\"name\":\"Old\",\"leadDate\":\"2026-01-01\",\"location\":\"Aveiro\"");
        newCompany(cat, "\"name\":\"NewPorto\",\"leadDate\":\"2026-02-01\",\"location\":\"porto\"");
        long braga = newCompany(cat, "\"name\":\"NewBraga\",\"leadDate\":\"2026-02-01\",\"location\":\"Braga\"");
        String before = names(mvc.perform(authed(get("/api/companies?categoryId=" + cat))).andReturn().getResponse().getContentAsString());
        org.junit.jupiter.api.Assertions.assertEquals("NewBraga,NewPorto,Old", before); // newest day first, then location A-Z

        // editing a lead changes updatedAt but must not change the order
        mvc.perform(json(put("/api/companies/" + braga), "{\"categoryId\":" + cat + ",\"name\":\"NewBraga\",\"phone\":\"9\",\"leadDate\":\"2026-02-01\",\"location\":\"Braga\",\"notes\":\"edited\"}"))
                .andExpect(status().isOk());
        String after = names(mvc.perform(authed(get("/api/companies?categoryId=" + cat))).andReturn().getResponse().getContentAsString());
        org.junit.jupiter.api.Assertions.assertEquals(before, after);
    }

    private static String names(String json) {
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("\"name\":\"([^\"]+)\"").matcher(json);
        java.util.List<String> out = new java.util.ArrayList<>();
        while (m.find()) out.add(m.group(1));
        return String.join(",", out);
    }

    @Test
    void paginationIsStableWhenSortValuesTie() throws Exception {
        long cat = newCategory("C");
        for (int i = 0; i < 5; i++) newCompany(cat, "\"name\":\"Same\"");
        // all five tie on "name": pages of 2 must still show five DIFFERENT rows
        java.util.Set<Long> seen = new java.util.HashSet<>();
        for (int page = 0; page < 3; page++) {
            String body = mvc.perform(authed(get("/api/companies?sort=name&size=2&page=" + page)))
                    .andReturn().getResponse().getContentAsString();
            java.util.regex.Matcher m = java.util.regex.Pattern.compile("\"id\":(\\d+)").matcher(body);
            while (m.find()) seen.add(Long.parseLong(m.group(1)));
        }
        org.junit.jupiter.api.Assertions.assertEquals(5, seen.size());
    }

    // ---------- status, notes, dashboard ----------

    @Test
    void statusChangesAddAutomaticTimelineEntries() throws Exception {
        long id = newCompany(newCategory("C"), "\"name\":\"A\"");

        mvc.perform(json(patch("/api/companies/" + id + "/status"), "{\"status\":\"DECISION_MAKER\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("DECISION_MAKER"));
        mvc.perform(json(patch("/api/companies/" + id + "/status"), "{\"status\":\"DECISION_MAKER\"}")); // same again: no new entry

        mvc.perform(authed(get("/api/companies/" + id + "/notes")))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].automatic").value(true))
                .andExpect(jsonPath("$[0].content").value("Status: NEW → DECISION_MAKER"));
    }

    @Test
    void notesCanBeAddedAndDeleted() throws Exception {
        long id = newCompany(newCategory("C"), "\"name\":\"A\"");
        String note = mvc.perform(json(post("/api/companies/" + id + "/notes"), "{\"content\":\"Call on Monday\"}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        mvc.perform(json(post("/api/companies/" + id + "/notes"), "{\"content\":\"   \"}")).andExpect(status().isBadRequest());

        mvc.perform(authed(get("/api/companies/" + id + "/notes"))).andExpect(jsonPath("$[0].content").value("Call on Monday"));
        mvc.perform(authed(delete("/api/companies/" + id + "/notes/" + idOf(note)))).andExpect(status().isNoContent());
        mvc.perform(authed(get("/api/companies/" + id + "/notes"))).andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void statsAndSalesSummariseTheLeads() throws Exception {
        long cat = newCategory("Clinics");
        long won = newCompany(cat, "\"name\":\"Won one\",\"potential\":8,\"website\":\"https://a.com\"");
        long lost = newCompany(cat, "\"name\":\"Lost one\",\"potential\":2");
        newCompany(cat, "\"name\":\"Open one\"");
        mvc.perform(json(patch("/api/companies/" + won + "/status"), "{\"status\":\"WON\"}")).andExpect(status().isOk());
        mvc.perform(json(patch("/api/companies/" + lost + "/status"), "{\"status\":\"LOST\"}")).andExpect(status().isOk());

        mvc.perform(authed(get("/api/stats"))).andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(3)).andExpect(jsonPath("$.open").value(1))
                .andExpect(jsonPath("$.won").value(1)).andExpect(jsonPath("$.lost").value(1))
                .andExpect(jsonPath("$.conversionRate").value(50.0))
                .andExpect(jsonPath("$.averagePotential").value(5.0)).andExpect(jsonPath("$.rated").value(2))
                .andExpect(jsonPath("$.withWebsite").value(1))
                .andExpect(jsonPath("$.byCategory[0].won").value(1))
                .andExpect(jsonPath("$.perMonth.length()").value(6))
                .andExpect(jsonPath("$.perMonth[5].won").value(1))
                .andExpect(jsonPath("$.potentialCounts[8]").value(1));

        mvc.perform(authed(get("/api/sales"))).andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].name").value("Won one")).andExpect(jsonPath("$[0].categoryName").value("Clinics"));
        mvc.perform(get("/api/stats")).andExpect(status().isUnauthorized());
    }

    @Test
    void aSaleValueIsKeptOnlyWhileTheLeadIsWon() throws Exception {
        long cat = newCategory("Clinics");
        long id = newCompany(cat, "\"name\":\"Sold\",\"status\":\"WON\",\"saleValue\":1500.50");
        mvc.perform(authed(get("/api/companies/" + id))).andExpect(jsonPath("$.saleValue").value(1500.5));
        mvc.perform(authed(get("/api/sales"))).andExpect(jsonPath("$[0].saleValue").value(1500.5));

        // not won: the value is ignored
        long open = newCompany(cat, "\"name\":\"Open\",\"saleValue\":99");
        mvc.perform(authed(get("/api/companies/" + open))).andExpect(jsonPath("$.saleValue").doesNotExist());

        // moving a won lead back to another status forgets the value
        mvc.perform(json(patch("/api/companies/" + id + "/status"), "{\"status\":\"LOST\"}")).andExpect(status().isOk());
        mvc.perform(authed(get("/api/companies/" + id))).andExpect(jsonPath("$.saleValue").doesNotExist());

        // invalid values are rejected
        mvc.perform(json(post("/api/companies"), "{\"categoryId\":" + cat + ",\"name\":\"X\",\"phone\":\"9\",\"leadDate\":\"2026-01-01\",\"status\":\"WON\",\"saleValue\":-5}"))
                .andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/companies"), "{\"categoryId\":" + cat + ",\"name\":\"X\",\"phone\":\"9\",\"leadDate\":\"2026-01-01\",\"status\":\"WON\",\"saleValue\":1.234}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void expensesFeedTheFinanceNumbersAndTheCostOfASale() throws Exception {
        long cat = newCategory("Clinics");
        long sold = newCompany(cat, "\"name\":\"Sold\",\"status\":\"WON\",\"saleValue\":1000");
        String thisMonth = java.time.LocalDate.now().withDayOfMonth(1).toString();

        // a one-off domain tied to the sale, and a running monthly subscription that is not tied to anything
        mvc.perform(json(post("/api/expenses"), "{\"name\":\"Domain\",\"amount\":15.5,\"startDate\":\"" + thisMonth + "\",\"recurrence\":\"ONCE\",\"companyId\":" + sold + "}"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.companyName").value("Sold")).andExpect(jsonPath("$.spent").value(15.5));
        mvc.perform(json(post("/api/expenses"), "{\"name\":\"Hosting\",\"amount\":20,\"startDate\":\"" + thisMonth + "\",\"recurrence\":\"MONTHLY\"}"))
                .andExpect(status().isCreated());

        mvc.perform(authed(get("/api/finance"))).andExpect(status().isOk())
                .andExpect(jsonPath("$.revenue").value(1000.0)).andExpect(jsonPath("$.costs").value(35.5))
                .andExpect(jsonPath("$.profit").value(964.5)).andExpect(jsonPath("$.monthlyCost").value(20.0))
                .andExpect(jsonPath("$.perMonth[5].costs").value(35.5)).andExpect(jsonPath("$.perMonth[5].revenue").value(1000.0));
        mvc.perform(authed(get("/api/sales"))).andExpect(jsonPath("$[0].costs").value(15.5));

        // deleting the lead keeps the cost but unlinks it
        mvc.perform(authed(delete("/api/companies/" + sold))).andExpect(status().isNoContent());
        mvc.perform(authed(get("/api/expenses"))).andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[?(@.name=='Domain')].companyId[0]").doesNotExist());
    }

    @Test
    void domainsAreStoredNormalisedRenewedAndCountedAsCosts() throws Exception {
        long cat = newCategory("Clinics");
        long client = newCompany(cat, "\"name\":\"Client\",\"status\":\"WON\",\"saleValue\":1000");
        String today = java.time.LocalDate.now().toString();
        String nextYear = java.time.LocalDate.now().plusYears(1).toString();

        String body = "{\"name\":\" WWW.ClinicaSol.PT \",\"companyId\":" + client + ",\"registrar\":\"Registo\",\"registeredOn\":\"" + today
                + "\",\"expiresOn\":\"" + nextYear + "\",\"annualCost\":14.5}";
        String created = mvc.perform(json(post("/api/domains"), body)).andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("clinicasol.pt")).andExpect(jsonPath("$.companyName").value("Client"))
                .andExpect(jsonPath("$.daysLeft").value(org.hamcrest.Matchers.greaterThanOrEqualTo(364)))
                .andReturn().getResponse().getContentAsString();
        long id = idOf(created);

        // the yearly cost shows in the finance numbers and in the client's sale
        mvc.perform(authed(get("/api/finance"))).andExpect(jsonPath("$.costs").value(14.5));
        mvc.perform(authed(get("/api/sales"))).andExpect(jsonPath("$[0].costs").value(14.5));

        // same name again is refused (even in other letters); a renewal moves the expiry one year
        mvc.perform(json(post("/api/domains"), body.replace("ClinicaSol", "clinicasol"))).andExpect(status().isBadRequest());
        mvc.perform(authed(post("/api/domains/" + id + "/renew"))).andExpect(status().isOk())
                .andExpect(jsonPath("$.expiresOn").value(java.time.LocalDate.now().plusYears(2).toString()));

        mvc.perform(authed(get("/api/domains"))).andExpect(jsonPath("$.length()").value(1));
        mvc.perform(authed(delete("/api/domains/" + id))).andExpect(status().isNoContent());
        mvc.perform(authed(delete("/api/domains/" + id))).andExpect(status().isNotFound());
    }

    @Test
    void domainsAreValidatedAndSurviveTheirClient() throws Exception {
        String dates = "\"registeredOn\":\"2026-01-01\",\"expiresOn\":\"2027-01-01\"";
        mvc.perform(json(post("/api/domains"), "{\"name\":\"not a domain\"," + dates + "}")).andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/domains"), "{\"name\":\"nodot\"," + dates + "}")).andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/domains"), "{\"name\":\"a.pt\",\"registeredOn\":\"2026-01-01\",\"expiresOn\":\"2026-01-01\"}")).andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/domains"), "{\"name\":\"a.pt\"," + dates + ",\"annualCost\":-1}")).andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/domains"), "{\"name\":\"a.pt\"," + dates + ",\"companyId\":99999}")).andExpect(status().isNotFound());
        mvc.perform(post("/api/domains").contentType(MediaType.APPLICATION_JSON).content("{}")).andExpect(status().isUnauthorized());

        long cat = newCategory("Clinics");
        long client = newCompany(cat, "\"name\":\"Client\"");
        mvc.perform(json(post("/api/domains"), "{\"name\":\"keep.pt\"," + dates + ",\"companyId\":" + client + "}")).andExpect(status().isCreated());
        mvc.perform(authed(delete("/api/companies/" + client))).andExpect(status().isNoContent());
        mvc.perform(authed(get("/api/domains"))).andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].companyId").doesNotExist());
    }

    @Test
    void expensesAreValidated() throws Exception {
        String ok = "\"name\":\"X\",\"startDate\":\"2026-01-01\",\"recurrence\":\"MONTHLY\"";
        mvc.perform(json(post("/api/expenses"), "{" + ok + ",\"amount\":0}")).andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/expenses"), "{" + ok + ",\"amount\":1.234}")).andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/expenses"), "{\"name\":\"\",\"amount\":5,\"startDate\":\"2026-01-01\",\"recurrence\":\"ONCE\"}")).andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/expenses"), "{" + ok + ",\"amount\":5,\"endDate\":\"2025-12-31\"}")).andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/expenses"), "{" + ok + ",\"amount\":5,\"companyId\":99999}")).andExpect(status().isNotFound());
        mvc.perform(json(post("/api/expenses"), "{\"name\":\"Old\",\"amount\":5,\"startDate\":\"1900-01-01\",\"recurrence\":\"ONCE\"}")).andExpect(status().isBadRequest());
        mvc.perform(post("/api/expenses").contentType(MediaType.APPLICATION_JSON).content("{}")).andExpect(status().isUnauthorized());

        // edit and delete
        String body = mvc.perform(json(post("/api/expenses"), "{" + ok + ",\"amount\":5}")).andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long id = idOf(body);
        mvc.perform(json(put("/api/expenses/" + id), "{\"name\":\"Renamed\",\"amount\":7,\"startDate\":\"2026-01-01\",\"recurrence\":\"ONCE\",\"endDate\":\"2026-05-01\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Renamed")).andExpect(jsonPath("$.endDate").doesNotExist());
        mvc.perform(authed(delete("/api/expenses/" + id))).andExpect(status().isNoContent());
        mvc.perform(authed(delete("/api/expenses/" + id))).andExpect(status().isNotFound());
    }

    @Test
    void statsOfAnEmptyDatabaseHaveNoRatios() throws Exception {
        mvc.perform(authed(get("/api/stats"))).andExpect(jsonPath("$.total").value(0))
                .andExpect(jsonPath("$.conversionRate").doesNotExist()).andExpect(jsonPath("$.averagePotential").doesNotExist());
    }

    @Test
    void inspirationsCanBeSavedListedEditedAndDeleted() throws Exception {
        long cat = newCategory("Sites");
        String body = "{\"categoryId\":" + cat + ",\"title\":\"Nice site\",\"url\":\"https://example.com\","
                + "\"image\":\"data:image/png;base64,iVBORw0KGgo=\"}";
        String created = mvc.perform(json(post("/api/inspirations"), body)).andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long id = idOf(created);

        mvc.perform(authed(get("/api/inspirations?categoryId=" + cat))).andExpect(jsonPath("$.length()").value(1));
        mvc.perform(authed(get("/api/inspirations?categoryId=" + (cat + 1000)))).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(json(put("/api/inspirations/" + id), "{\"categoryId\":" + cat + ",\"title\":\"Renamed\",\"url\":\"http://example.org\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.title").value("Renamed"));
        mvc.perform(authed(delete("/api/inspirations/" + id))).andExpect(status().isNoContent());
        mvc.perform(authed(delete("/api/inspirations/" + id))).andExpect(status().isNotFound());
    }

    @Test
    void inspirationsBelongToACategoryAndGoWithIt() throws Exception {
        long cat = newCategory("Sites");
        mvc.perform(json(post("/api/inspirations"), "{\"categoryId\":" + cat + ",\"title\":\"a\",\"url\":\"https://a.com\"}")).andExpect(status().isCreated());
        mvc.perform(json(post("/api/inspirations"), "{\"categoryId\":99999,\"title\":\"a\",\"url\":\"https://a.com\"}")).andExpect(status().isNotFound());
        mvc.perform(json(post("/api/inspirations"), "{\"title\":\"a\",\"url\":\"https://a.com\"}")).andExpect(status().isBadRequest());

        mvc.perform(authed(delete("/api/categories/" + cat))).andExpect(status().isNoContent());
        org.junit.jupiter.api.Assertions.assertEquals(0, inspirations.count());
    }

    @Test
    void inspirationsRejectUnsafeLinksAndImages() throws Exception {
        long cat = newCategory("Sites");
        mvc.perform(json(post("/api/inspirations"), "{\"categoryId\":" + cat + ",\"title\":\"x\",\"url\":\"javascript:alert(1)\"}")).andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/inspirations"), "{\"categoryId\":" + cat + ",\"title\":\"\",\"url\":\"https://a.com\"}")).andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/inspirations"), "{\"categoryId\":" + cat + ",\"title\":\"x\",\"url\":\"https://a.com\",\"image\":\"data:image/svg+xml;base64,AAAA\"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/api/inspirations").contentType(MediaType.APPLICATION_JSON).content("{}")).andExpect(status().isUnauthorized());
    }

    @Test
    void clearingTheHistoryRemovesAllEntriesButKeepsTheLead() throws Exception {
        long id = newCompany(newCategory("C"), "\"name\":\"A\"");
        mvc.perform(json(post("/api/companies/" + id + "/notes"), "{\"content\":\"Called\"}")).andExpect(status().isCreated());
        mvc.perform(json(patch("/api/companies/" + id + "/status"), "{\"status\":\"DECISION_MAKER\"}")); // adds an automatic line

        mvc.perform(authed(delete("/api/companies/" + id + "/notes"))).andExpect(status().isNoContent());

        mvc.perform(authed(get("/api/companies/" + id + "/notes"))).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(authed(get("/api/companies/" + id))).andExpect(status().isOk());
        mvc.perform(authed(delete("/api/companies/99999/notes"))).andExpect(status().isNotFound());
    }

    @Test
    void dashboardCountsAndListsOverdueFollowUps() throws Exception {
        long cat = newCategory("Clinics");
        newCompany(cat, "\"name\":\"Open\",\"nextFollowUp\":\"2020-01-01\"");
        newCompany(cat, "\"name\":\"Won\",\"status\":\"WON\",\"nextFollowUp\":\"2020-01-01\"");
        newCompany(cat, "\"name\":\"Future\",\"nextFollowUp\":\"2999-01-01\"");

        mvc.perform(authed(get("/api/dashboard")))
                .andExpect(jsonPath("$.totalCompanies").value(3))
                .andExpect(jsonPath("$.openCompanies").value(2))
                .andExpect(jsonPath("$.byStatus.WON").value(1))
                .andExpect(jsonPath("$.followUpsDue.length()").value(1))      // won and future are excluded
                .andExpect(jsonPath("$.followUpsDue[0].name").value("Open"))
                .andExpect(jsonPath("$.followUpsDue[0].categoryName").value("Clinics"));
    }

    // ---------- projects ----------

    @Test
    void aProjectKeepsAChecklistForItsClient() throws Exception {
        long lead = newCompany(newCategory("Clinics"), "\"name\":\"Sol\"");
        String body = mvc.perform(json(post("/api/projects"), "{\"name\":\"Site\",\"companyId\":" + lead + ",\"steps\":[\"Briefing\",\"Design\"]}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.companyName").value("Sol"))
                .andExpect(jsonPath("$.categoryName").value("Clinics"))
                .andExpect(jsonPath("$.tasks.length()").value(2))
                .andReturn().getResponse().getContentAsString();
        long id = idOf(body);
        long task = projectTasks.findByProjectIdOrderByIdAsc(id).getFirst().getId();

        mvc.perform(json(patch("/api/projects/" + id + "/tasks/" + task), "{\"done\":true}"))
                .andExpect(jsonPath("$.tasks[0].done").value(true));
        mvc.perform(json(post("/api/projects/" + id + "/tasks"), "{\"title\":\" Photos \"}"))
                .andExpect(jsonPath("$.tasks[2].title").value("Photos"));
        mvc.perform(authed(delete("/api/projects/" + id + "/tasks/" + task)))
                .andExpect(jsonPath("$.tasks.length()").value(2));

        // Deleting the client keeps the project, without a client, and it can still be edited.
        mvc.perform(authed(delete("/api/companies/" + lead))).andExpect(status().isNoContent());
        mvc.perform(authed(get("/api/projects"))).andExpect(jsonPath("$[0].companyId").doesNotExist());
        mvc.perform(json(put("/api/projects/" + id), "{\"name\":\"Old site\",\"deadline\":\"2030-01-01\"}"))
                .andExpect(jsonPath("$.name").value("Old site"));

        mvc.perform(authed(delete("/api/projects/" + id))).andExpect(status().isNoContent());
        org.junit.jupiter.api.Assertions.assertEquals(0, projectTasks.count());
    }

    @Test
    void invalidProjectsAndTasksAreRejected() throws Exception {
        long category = newCategory("C");
        long lead = newCompany(category, "\"name\":\"A\"");
        mvc.perform(json(post("/api/projects"), "{\"name\":\"No client\"}")).andExpect(status().isBadRequest());
        mvc.perform(json(post("/api/projects"), "{\"name\":\"X\",\"companyId\":99999}")).andExpect(status().isNotFound());
        mvc.perform(json(post("/api/projects"), "{\"name\":\"X\",\"companyId\":" + lead + ",\"steps\":[\" \"]}"))
                .andExpect(status().isBadRequest());

        long one = idOf(mvc.perform(json(post("/api/projects"), "{\"name\":\"One\",\"companyId\":" + lead + ",\"steps\":[\"a\"]}"))
                .andReturn().getResponse().getContentAsString());
        long two = idOf(mvc.perform(json(post("/api/projects"), "{\"name\":\"Two\",\"companyId\":" + lead + "}"))
                .andReturn().getResponse().getContentAsString());
        long taskOfOne = projectTasks.findByProjectIdOrderByIdAsc(one).getFirst().getId();
        mvc.perform(json(patch("/api/projects/" + two + "/tasks/" + taskOfOne), "{\"done\":true}")).andExpect(status().isNotFound());
        mvc.perform(json(patch("/api/projects/" + one + "/tasks/" + taskOfOne), "{}")).andExpect(status().isBadRequest());

        // Deleting the whole category keeps the projects too.
        mvc.perform(authed(delete("/api/categories/" + category))).andExpect(status().isNoContent());
        mvc.perform(authed(get("/api/projects"))).andExpect(jsonPath("$.length()").value(2));
        mvc.perform(get("/api/projects")).andExpect(status().isUnauthorized());
    }

    @Test
    void everythingNeedsTheToken() throws Exception {
        mvc.perform(get("/api/categories")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/companies")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/dashboard")).andExpect(status().isUnauthorized());
    }
}
