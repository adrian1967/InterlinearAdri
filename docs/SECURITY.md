
# Great Books & Great Ideas
## Explore & Understand Series

# Security and Dependency Management

Document version: 1.1
Last update: 2026-12-17
Development step: 242.4F.2A.7F.4E.22.7
Branch: security/sveltekit3-migration
Reference checkpoint: 96f324f
Status: Dependency remediation and functional validation completed

---

## Current Security Review - 2026-12-17

### 1. Dependency Audit Progress

| Severity | Initial | First correction | Migration | Without Capacitor |
|----------|---------|------------------|-----------|-------------------|
| Critical | 3       | 0                | 0         | 0                 |
| High     | 17      | 2                | 1         | 0                 |
| Moderate | 8       | 4                | 3         | 0                 |
| Low      | 2       | 3                | 0         | 0                 |
| Total    | 30      | 9                | 4         | 0                 |

Final npm audit result:

found 0 vulnerabilities

This result does not constitute a guarantee
of complete application security.

### 2. Dependency Migration

The experimental migration introduced:

- SvelteKit 3.
- Vite 8.
- Updated static adapter.
- Updated PWA tooling.
- Revised application import structure.
- Improved offline resource precaching.
- Restored web application manifest reference.

The migration was performed on an independent
Git branch to preserve the stable development
environment.

### 3. PWA-First Architecture

The remaining four npm audit findings were
associated with the Capacitor CLI dependency
tree.

The following dependencies were removed:

- @capacitor/android
- @capacitor/core
- @capacitor/cli

Command:

npm uninstall --ignore-scripts @capacitor/android @capacitor/core @capacitor/cli

Observed result:

- 94 packages removed.
- 102 packages audited.
- Zero vulnerabilities reported.

Only package.json and package-lock.json
were modified during dependency removal.

The android directory and capacitor.config.json
were preserved.

Native Android compilation is temporarily
suspended until compatible native dependencies
are restored.

The native dependency vulnerabilities have
not been independently remediated.

The current development priority is the
standalone Progressive Web Application.

### 4. Production Build Validation

Command:

npm run build

Result:

Build exit code: 0

Static production build successfully generated.

Confirmed generated resources:

- Service worker.
- Web application manifest.
- Manifest reference in application HTML.
- Vaticanus manuscript image precache entry.
- STEPBible TBESG dictionary precache entry.

### 5. Functional Regression Validation

Seven functional checks were performed in
a new Safari private browsing session on iPad.

All seven checks passed, including offline
navigation and included knowledge resources.

Additional validation of the installed
standalone PWA confirmed:

- Startup in airplane mode.
- Access to the personal library.
- Persistence of a previously imported volume.
- Preservation of the volume title.
- Preservation of the document content.

No functional regression was observed in
the tested operations.

Service worker update behaviour and long-term
storage retention require additional testing.

### 6. Confidentiality and Resource Distribution

Personal library documents remain distinct
from application precached resources.

Private development resources must not be
included in publicly distributed builds
without appropriate authorization.

Git ignore rules alone do not prevent
local assets from entering production builds.

Development ports containing restricted
resources must remain private.

A distribution review is required before
public deployment.

### 7. Remaining Security and Development Work

- Dedicated HTML sanitization security tests.
- Additional network privacy inspection.
- Independent library backup and restoration.
- Service worker update validation.
- Long-term offline availability testing.
- Accessibility improvements.
- Application-level encryption assessment.
- Future native Android dependency review.
- Regular dependency audits.
- Public distribution and resource rights review.

### 8. Related Documentation

- docs/PRIVACY.md
- docs/OFFLINE.md

---

# Historical Security Audit - 2026-12-10

The original audit is preserved below for
historical reference and traceability.

Version numbers, pending actions and audit
results in this historical section describe
the state of the project on 2026-12-10.

Document version: 1.0
Audit date: 2026-12-10
Development step: 242.4F.2A
Branch: develop-v0.2
Previous stable commit: 2062177
Status: Partial remediation completed

---

## 1. Security Philosophy

The project aims to maintain a secure, reliable,
transparent and sustainable application.

Security improvements must be evaluated alongside
functional stability and long-term maintainability.

Dependency updates must be tested before being
integrated into the stable development branch.

---

## 2. Initial Dependency Audit

Command:

npm audit

Initial results:

- Critical: 3
- High: 17
- Moderate: 8
- Low: 2
- Total: 30

The presence of vulnerable dependencies does not
by itself demonstrate exploitation or data leakage.

---

## 3. Corrective Updates

The initial corrective update was performed using:

npm audit fix --ignore-scripts

No forced dependency migration was performed.

The package-lock.json file was modified.
The package.json file remained unchanged.

### HTML sanitization engine

DOMPurify:

- Previous version: 3.4.17
- Updated version: 3.5.1

Other related dependencies:

- isomorphic-dompurify: 4.7.0
- jsdom: 31.0.0

DOMPurify was updated beyond the affected version
range identified in the initial audit.

Dedicated HTML security tests remain necessary.

---

## 4. Audit Results After Correction

| Severity | Before | After |
|----------|--------|-------|
| Critical | 3      | 0     |
| High     | 17     | 2     |
| Moderate | 8      | 4     |
| Low      | 2      | 3     |
| Total    | 30     | 9     |

Reduction in reported vulnerabilities: 70%.

No critical vulnerabilities remained in the
subsequent npm audit report.

This result does not constitute a guarantee
of complete application security.

---

## 5. Remaining Vulnerabilities

### High severity

- @sveltejs/kit
- tar

### Moderate severity

- glob
- minimatch
- vite-plugin-pwa
- workbox-build

### Low severity

- @sveltejs/adapter-auto
- @sveltejs/adapter-static
- cookie

These dependencies require further evaluation.

---

## 6. Capacitor and tar

Current installed versions:

- @capacitor/android: 8.6.3
- @capacitor/core: 8.6.3
- @capacitor/cli: 8.3.1
- tar: 7.5.24

The following Capacitor CLI versions were examined:

- 8.3.1
- 8.6.3
- 9.1.1

All three require tar within the following range:

^7.5.3

The latest available tar version reported
during the investigation was 8.1.7.

A major Capacitor migration would not necessarily
resolve the remaining tar vulnerability.

Decision:

Do not force an incompatible tar version.

Temporarily defer the correction while monitoring
compatible security updates.

Avoid processing untrusted archives with affected
development tools.

---

## 7. SvelteKit Migration

Current installed SvelteKit version:

2.70.4

Proposed migration target:

3.5.2

The migration requires coordinated dependency
updates, including:

- SvelteKit 3
- Vite 8
- Svelte 5.57.1 or compatible later version
- Svelte Vite plugin 7
- Adapter-static 4
- Adapter-auto 10

Additional peer dependencies and migration
requirements must be evaluated.

Current Node.js version:

24.21.0

Decision:

Perform the experimental migration on an
independent Git branch.

Preserve a stable restoration point before
attempting major dependency changes.

---

## 8. PWA and Workbox

Current installed versions:

- vite-plugin-pwa: 1.3.0
- workbox-build: 7.4.1

The proposed vite-plugin-pwa 2.0.0 declares
compatibility with Vite 8.

However, it still requires Workbox Build
within the ^7.4.1 version range.

Migration alone does not guarantee remediation
of the remaining transitive vulnerabilities.

Do not apply the proposed forced downgrade
without evaluating its consequences.

---

## 9. Functional Validation

### Production build

Command:

npm run build

Result: Successful.

The static adapter generated the build directory.

### Development server

Vite version: 7.3.8
Port: 5173

Result: Successfully restarted.

### Confirmed functional checks

- Application startup.
- English, French and Portuguese interfaces.
- Plato catalogue navigation.
- New Testament navigation.

### Automated library tests

Local Library Storage Test:

4/4 passed.

Local Resource Links Test:

10/10 passed.

### Pending verification

- Full manuscript navigation.
- Greek dictionary regression test.
- Dedicated HTML security tests.
- Complete offline operation.
- Independent library backup and restoration.

---

## 10. Additional Technical Observations

The development server reported accessibility
warnings in src/routes/+page.svelte around
lines 1875 and 1966.

These concern pointer event handlers and
missing appropriate ARIA semantics.

A development-time HTTP 404 was also observed
for a SvelteKit virtual environment resource.

The build reported that SvelteKit overrides
the Vite base configuration.

These observations require further investigation.

They did not prevent the confirmed functional
and automated library tests from succeeding.

---

## 11. Development Policy

Future security maintenance should follow
these principles:

- Audit dependencies regularly.
- Prefer compatible security corrections.
- Avoid uncontrolled forced upgrades.
- Review major-version migration requirements.
- Preserve stable Git restoration points.
- Use independent branches for major migrations.
- Perform build and regression tests.
- Document unresolved vulnerabilities.
- Continue testing with fictitious documents
  until the security review is completed.

---

## 12. Next Development Steps

- Experimental dependency migration.
- Centralized HTML security module.
- Automated HTML security tests.
- Network leakage prevention tests.
- Offline application operation.
- Personal library backup and restoration.
- Final security validation.

---

## 13. Transparency

Great Books & Great Ideas is part of the
Explore & Understand Series.

The project follows human-led design and
AI-assisted development with ChatGPT.

This document records observed results,
technical decisions and known limitations.

It is a living technical document and does
not constitute a formal security certification.

---

End of document.
