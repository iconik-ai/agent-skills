# Code-backed diagrams

A diagram of a real codebase is a set of claims. Every key box and every arrow that matters must point at the code that proves it, at a fixed commit, and the checker verifies the pointers.

## 1. Pin the repository

```
node scripts/check.mjs --repo-info path/to/repo
```

It prints `{ "commit", "remote", "dirty" }`: the full commit hash (the checker refuses `HEAD`, branch and tag names, which move), the `origin` URL with any user name, password, token or query string removed, and whether the working tree has uncommitted changes. Put that object in the spec as `repo`. If `dirty` is true, cite only what is in the commit, say in the reply that the tree had uncommitted changes, and do not cite lines that exist only in the edited files. A folder that is not a git repository cannot be pinned; draw it anyway only if the user agrees, and say no sources could be checked.

## 2. Read the connected slice, not the whole repository

Start from what the question names and follow the code:

1. **Entry points**: the route table, CLI command, message consumer or scheduled job where the behaviour begins.
2. **Configuration and registration**: settings files, dependency wiring, plugin or handler registration, environment flags. These decide which implementation actually runs.
3. **Trace each call onward**: open the function the entry point calls, then what that calls, until you reach the real input, output or side effect (a write to a database, a file put to storage, a message published, an HTTP call out).

Stop when the question is answered. Do not grep the whole tree for convenient names; a file called `storage.js` that nothing imports is not part of the flow.

## 3. Separate the three roles

For each operation, find:
- **who asks for it** (the handler that calls `enqueue(...)`),
- **what runs it** (the worker that consumes the job),
- **what stores the result** (the call site that writes the bucket or table).

A module that "manages orders" does not prove it writes the database; the line with the insert does. When the asker and the doer differ, draw both and label the arrow between them with how the request travels (a queue, an HTTP call, a function call) and whether the caller waits.

## 4. Draw only what the code proves

These are four different things and must not be drawn as one:
- a **stub or fake** used in tests,
- an **adapter passed in at start-up** (which one depends on configuration),
- a **provider named in settings** (a value in a config file, not proof it is reached),
- a **live outside service** the code actually calls.

Draw the outside service only when the running path reaches it; otherwise draw the adapter and put the condition on the arrow. Optional paths carry their enabling condition with `when`, for example `"when": "VIRUS_SCAN=on"`; the arrow reads "scan file, only if VIRUS_SCAN=on" and uses the `optional` style when the default is off.

If the code does not show who owns something (which team runs a service, which cloud hosts a bucket), ask, or leave it out and say so. Never fill the gap with a plausible guess.

## 5. Cite

Each key node and each meaningful arrow gets `sources`: repository-relative paths with line ranges.

```json
{ "id": "worker", "label": "Scan worker", "note": "Consumes upload jobs one at a time.",
  "sources": [ { "path": "src/worker/index.js", "lines": "12-38" } ] }
{ "from": "api", "to": "jobs", "label": "enqueue scan job", "style": "async",
  "sources": [ { "path": "src/routes/upload.js", "lines": "41-47" } ] }
```

Cite the smallest range that shows the claim (the call, the write, the registration), not the whole file. Then run:

```
node scripts/check.mjs spec.json out.html --repo path/to/repo
```

It blocks when the commit is missing from the repository, a cited path does not exist at that commit, a line range falls outside the file at that commit, or the remote still carries credentials. It notes nodes without sources and paths without line ranges.

## 6. How sources show up

In the HTML, hovering or tabbing to a node shows its note and its sources. When the remote is on a known public forge (the hostnames are listed in `sourceUrl` in `scripts/lib/layout.mjs`), each source is a link to the file at that exact commit with the lines highlighted; otherwise it is plain text. The page footer names the commit and states when the tree was dirty.

## 7. In the reply

Name the commit (short hash) the diagram describes, say whether the tree had uncommitted changes, and list anything you could not prove from code (for example "the storage bucket's retention is set outside this repository, so it is not shown").
