# Great Books & Great Ideas
## Explore & Understand Series

# Public and Private Build Architecture

Document version: 1.0

Validation date: 2026-12-18

Development step: 242.4F.2A.7F.4E.23

Reference checkpoint: c0402c3

Branch: security/sveltekit3-migration

Status: Build separation and functional validation completed

---

## 1. Architecture

The project maintains a single source code base
with two distinct build profiles.

- Public build.
- Private research build.

The public build must not distribute resources
reserved for the private research environment.

The classification of these resources follows
current project policy and does not constitute
a legal determination of their distribution rights.

## 2. Protected Resource Directories

The following directories are excluded from Git
and protected by the public build guard:

- src/lib/assets/vaticanus/
- static/lexicons/
- data-local/

Git exclusion alone does not prevent inclusion
of local files in a generated application.

## 3. Public Build

Use a clean checkout without the protected
resource directories.

Install dependencies:

    npm ci

Build the application:

    env -u PR2_PRIVATE_BUILD npm run build

The build guard rejects a default production build
when protected directories are present.

## 4. Private Build

From the private research checkout:

    PR2_PRIVATE_BUILD=1 npm run build

This explicitly permits the private build.

The private build output must not be published
as a public application.

The environment variable is a build authorization
switch, not an authentication mechanism.

## 5. Optional Resources

The Vaticanus photograph is imported conditionally.

The TBESG availability constant is generated
during Vite configuration.

When TBESG is not included, the loader reports
its absence without requesting the missing file.

Both resources provide multilingual availability
messages in English, French and Portuguese.

The diplomatic transcription remains available
without the manuscript photograph.

## 6. Isolated Validation Environment

Private checkout:

    /workspaces/InterlinearAdri

Public test worktree:

    /workspaces/InterlinearAdri-public-test

Private test server port: 5173

Public test server port: 5174

Both test server ports use private visibility.

Separate origins preserve isolation between
the two browser environments.

## 7. Validation Results

Validation date: 2026-12-18

| Test | Result |
|------|--------|
| Accidental public build with private directories | Blocked |
| Explicit private build | Passed |
| Isolated public build | Passed |
| Private Vaticanus precache | Present |
| Private TBESG precache | Present |
| Public protected file inspection | No matches |
| Public protected precache inspection | No matches |
| Public application navigation | Passed |
| Public multilingual availability messages | Passed |
| Private Vaticanus display | Passed |
| Private TBESG consultation | Passed |

Observed build directory sizes:

- Private build: approximately 9.6 MiB.
- Public build: approximately 576 KiB.

Public build size reduction: approximately 94%.

## 8. Security Limitations

The build guard is an additional protection
against accidental distribution.

It does not constitute access control or
an exhaustive security audit.

The development server is not protected
by the production build guard.

Private test ports must remain private.

Generated public artifacts must be inspected
before any deployment.

Distribution rights must be reviewed before
additional research resources are published.

The GitHub Pages deployment workflow still
requires dedicated validation and safeguards.

## 9. Development Policy

Maintain a single source code base.

Preserve the separation of public resources,
private research resources and personal library data.

Never publish a private build accidentally.

Preserve local-first personal library storage.

Document all architectural changes and
functional validation results.

---

Great Books & Great Ideas follows human-led design
and AI-assisted development with ChatGPT.

End of document.

## Hosting base paths

The hosting path is independent of the resource profile.

- Default: `/` for local and private Codespaces builds.
- `PR2_GITHUB_PAGES=1`: `/InterlinearAdri/` for GitHub Pages.

Public GitHub Pages build from a clean checkout:

    PR2_PRIVATE_BUILD=0 PR2_GITHUB_PAGES=1 npm run build
    node scripts/verify-public-build.mjs build

Private build at the root:

    PR2_PRIVATE_BUILD=1 PR2_GITHUB_PAGES=0 npm run build

Both hosting configurations were built and tested
successfully on December 18, 2026.

Private build artifacts must never be published.
