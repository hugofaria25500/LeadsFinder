-- Website projects for clients, each with a checklist of what is done and what is left.
CREATE TABLE projects (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    company_id INTEGER,                      -- the client (a lead); NULL only after that lead was deleted
    deadline   TEXT,                         -- yyyy-mm-dd, optional
    notes      TEXT,
    created_at TEXT    NOT NULL
);
CREATE INDEX idx_projects_company ON projects(company_id);

CREATE TABLE project_tasks (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL,
    title      TEXT    NOT NULL,
    done       INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX idx_project_tasks_project ON project_tasks(project_id);
