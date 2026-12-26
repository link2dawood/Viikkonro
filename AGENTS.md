# Shared task instructions for the three calendar websites

These are project-wide instructions. Read this file, `CLAUDE.md`, the related-site section of `README.md`, and `config.env` before defining or carrying out a task.

## Projects and languages

| Project | WSL path | Website language |
| --- | --- | --- |
| Weeknr.date | `/home/link2dawood/projects/weeknr-date` | Dutch only (`nl`) |
| NumeroSemanas | `/home/link2dawood/projects/numero-semanas` | Spanish only (`es`) |
| Viikkonro | `/home/link2dawood/projects/Viikkonro` | Finnish only (`fi`) |

Windows paths and website URLs are recorded in `config.env` and `README.md`. Keep task definitions tied to the correct project and language. Website text, metadata, structured data, generated documents, and AI-facing content must use that site's language. Localize calendar facts, holidays, branding, and URLs for the intended audience.

## Required check for pending work across projects

1. For every task, inspect the equivalent feature and relevant files in all three projects before deciding the work is complete. Read each project's own instructions and compare actual implementation, tests, documentation, and task records; a missing log entry alone does not prove work is pending.
2. Record each project's starting status as `pending`, `completed`, `not_applicable`, or `blocked`, with the checked file paths and evidence. Use `not_checked` if inspection is impossible; never present an unchecked project as complete. Explain any `not_applicable` or blocked result.
3. Carry out the task in every project where it is applicable and pending. If all three projects are pending, complete it in all three in the same task. This is the user's standing authorization for equivalent work across these three sites; do not ask again simply because the change spans repositories. An explicit instruction limiting a particular task to one site takes precedence. This does not override a project's own rules on phases, commits, pushes or merges.
4. Within each affected project, update every relevant implementation, test, documentation, and generated-source file required by the task. Use that project's architecture and language rather than copying files blindly. Preserve completed work and unrelated local changes. Follow the existing release and deployment workflow.
5. Validate each changed project with checks appropriate to its changes. Record inaccessible projects or failed checks as blockers and finish the remaining applicable work. Do not claim the overall task is complete while applicable pending work remains without clearly reporting it.
6. For every task, append matching task records in `README.md` and `config.env` in each changed project. Include task ID, date, project, language, scope, status, validation, and outcome, and preserve task history. Keep this policy synchronized in all three copies of `AGENTS.md`; `CLAUDE.md` must point to it.

## Required task report

Every final task report must include all three projects with their language, starting status, final status, checked or changed file paths, validation results, and any remaining work or blockers. Report completed work, already completed equivalents, and inapplicable work accurately.

| Project | Language | Starting status | Final status | Files checked / changed | Validation | Remaining work / blocker |
| --- | --- | --- | --- | --- | --- | --- |
| Weeknr.date | Dutch | pending / completed / not_applicable / blocked / not_checked | actual result | actual paths | actual checks | explanation or none |
| NumeroSemanas | Spanish | pending / completed / not_applicable / blocked / not_checked | actual result | actual paths | actual checks | explanation or none |
| Viikkonro | Finnish | pending / completed / not_applicable / blocked / not_checked | actual result | actual paths | actual checks | explanation or none |

The report for establishing this rule is stored at `/home/link2dawood/projects/Viikkonro/docs/CROSS_PROJECT_TASK_REPORT.md`.
