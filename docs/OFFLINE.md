
# Great Books & Great Ideas
## Explore & Understand Series

# Offline Operation and PWA Architecture

Document version: 1.0\
Validation date: 2026-12-16\
Development step: 242.4F.2A.7F.4E.21\
Branch: security/sveltekit3-migration\
Status: Offline functional validation completed

---

## 1. Offline Philosophy

Great Books & Great Ideas follows a Local First
approach to knowledge exploration, reading and
personal library management.

The application aims to remain functional without
requiring a permanent Internet connection.

User autonomy, privacy, accessibility and
long-term availability are fundamental
principles of the project.

---

## 2. Progressive Web Application

The application uses Progressive Web Application
(PWA) technology.

The architecture includes:

- Static application build.
- Web application manifest.
- Service worker.
- Workbox precaching.
- Browser Cache Storage.
- IndexedDB for personal library data.

The application can be installed on compatible
devices and launched independently of the
standard browser interface.

An initial online loading and successful cache
installation are required.

---

## 3. Technical Migration

The offline architecture was reviewed during
the migration to:

- SvelteKit 3.
- Vite 8.
- Updated PWA tooling.
- Updated static adapter.

The migration was performed on an independent
Git branch:

security/sveltekit3-migration

The stable development branch was preserved
during experimental development.

---

## 4. Offline Resource Architecture

Two distinct local storage mechanisms are used.

### 4.1 Application resources

The service worker manages cached application
files and selected public knowledge resources.

These include:

- Application HTML files.
- JavaScript files.
- CSS files.
- Application icons.
- Web application manifest.
- Included catalogue data.
- Included interface translations.
- Selected manuscript images.
- Included Greek dictionary resources.

### 4.2 Personal library data

Personal documents and their associated
metadata are stored in IndexedDB.

Database name:

great-books-local-library

Database version:

2

Object stores:

- volumes
- resource-links

Personal library data is distinct from the
application's service worker precache.

---

## 5. Technical Problems and Corrections

### 5.1 Production server compatibility

The initial production preview environment
returned an HTTP 404 response for index.html.

This prevented successful service worker
precache installation.

A static HTTP server was used to serve the
production build directory.

Command:

python3 -m http.server 5173 --bind 0.0.0.0 --directory build

Both the root URL and index.html were then
accessible.

This server was used for development validation
and is not a production hosting recommendation.

### 5.2 Missing offline knowledge resources

Initial offline tests identified two missing
resources:

- Vaticanus manuscript image.
- Complete STEPBible TBESG dictionary.

The resources were present in the production
build but were not successfully precached.

The PWA configuration was updated to include
the relevant manuscript and dictionary files.

### 5.3 Maximum precache file size

The default precache file size limit was
insufficient for the larger knowledge resources.

Approximate resource sizes:

- Vaticanus manuscript image: 2.57 MiB.
- Complete TBESG dictionary: 6.36 MiB.

The maximum precache file size was increased
to 10 MiB.

The configuration was placed at the appropriate
PWA plugin configuration level.

The generated service worker was inspected
to confirm inclusion of both resources.

### 5.4 Web application manifest

The generated web application manifest existed
but was not referenced in the application HTML.

The following manifest reference was added
to src/app.html:

<link rel="manifest" href="/manifest.webmanifest" />

Manifest detection was subsequently confirmed
using Chrome Developer Tools.

---

## 6. Production Build Validation

Command:

npm run build

Result:

Successful.

The generated static application was served
from the build directory.

Service worker installation and activation
were confirmed in Chrome Developer Tools.

Offline navigation and resource loading were
successfully tested.

---

## 7. Windows Validation

Environment:

- Windows computer.
- Google Chrome.
- Chrome Developer Tools.
- GitHub Codespaces.
- Static production build.

### 7.1 Standard browsing session

Successful checks included:

- Offline application navigation.
- Interlinear text access.
- Vaticanus manuscript image access.
- Strong's dictionary access.
- Complete TBESG dictionary access.
- Personal library access.

Offline operation was also confirmed without
the Update on reload option enabled.

### 7.2 Private browsing session

A fresh Chrome private browsing session
was used for additional validation.

Successful checks included:

- Automatic service worker activation.
- Offline application navigation.
- Manuscript image access.
- Dictionary access.
- Local library storage tests.

Local Library Storage Test:

4/4 passed.

The private browsing session did not contain
the personal volumes from the standard
browsing session.

This was consistent with separate browser
storage environments.

---

## 8. iPad Validation

Validation date:

2026-12-16

Environment:

- Apple iPad.
- Safari.
- Installed standalone PWA.
- Airplane mode.
- Wi-Fi disabled during offline tests.

### 8.1 Safari validation

The application was successfully tested
without an active Internet connection.

Included manuscript and dictionary resources
remained accessible.

### 8.2 Standalone PWA installation

The application was added to the iPad
home screen.

Successful standalone startup was confirmed
without the standard Safari address bar.

### 8.3 Standalone offline startup

The installed application was closed and
subsequently launched in airplane mode.

Successful checks included:

- Application startup.
- Application interface.
- Great Books catalogue.
- Interlinear reading.
- Vaticanus manuscript access.
- Strong's dictionary access.
- Complete TBESG dictionary access.
- Personal library access.

### 8.4 Offline personal library importation

A test document was imported while the
device remained in airplane mode.

Confirmed results:

- Document importation: passed.
- Volume storage: passed.
- Document reading: passed.
- Volume renaming: passed.

Total:

4/4 passed.

### 8.5 Offline data persistence

The standalone application was completely
closed using the iPad application switcher.

The application was subsequently relaunched
while remaining in airplane mode.

Confirmed results:

- Previously imported volume remained present.
- Modified volume title was preserved.
- Stored document content remained readable.

Local personal library persistence was
successfully demonstrated in the tested
environment.

---

## 9. Validation Summary

| Environment or operation | Result |
|--------------------------|--------|
| Production build | Passed |
| Service worker activation | Passed |
| Chrome standard offline session | Passed |
| Chrome private offline session | Passed |
| Safari offline operation | Passed |
| iPad standalone installation | Passed |
| iPad standalone offline startup | Passed |
| Vaticanus image offline access | Passed |
| Strong's dictionary offline access | Passed |
| TBESG dictionary offline access | Passed |
| Offline document importation | Passed |
| Offline document reading | Passed |
| Offline volume renaming | Passed |
| Offline data persistence | Passed |

The results apply to the tested application
build, devices, resources and environments.

They do not constitute exhaustive validation
of every application feature.

---

## 10. Current Limitations

Offline operation does not automatically
guarantee permanent data availability,
complete privacy or application security.

Current limitations include:

- Initial online installation is required.
- Only included and successfully cached
  public resources are available offline.
- External websites may require Internet access.
- Browser storage is isolated by origin.
- Storage may differ between browser sessions
  and standalone application environments.
- Browser or operating system storage policies
  may affect long-term data availability.
- Application removal or storage clearing
  may result in personal data loss.
- Application-level encryption is not implemented.
- Independent library backup and restoration
  remain to be developed.
- Long-term offline availability requires
  additional testing.
- Service worker update behaviour requires
  further dedicated validation.
- Dedicated HTML security testing remains pending.

Real confidential documents should not yet
be used for development testing.

---

## 11. Future Development

Future offline development should include:

- Independent personal library backup.
- Personal library restoration.
- Portable import and export formats.
- Storage usage monitoring.
- Optional offline resource packages.
- User-controlled resource downloads.
- Service worker update validation.
- Long-term offline availability testing.
- Additional device and browser validation.
- Improved application manifest metadata.
- Improved application installation experience.
- Clear documentation of storage limitations.

Future developments must preserve the
Local First philosophy of the project.

Personal documents must not be automatically
uploaded to external services.

---

## 12. Related Documentation

- docs/PRIVACY.md
- docs/SECURITY.md

Privacy, security and offline functionality
are complementary but distinct aspects of
the application architecture.

Successful offline operation does not replace
dedicated privacy and security audits.

---

## 13. Development Checkpoints

9804dde

Extend PWA precaching to Vaticanus manuscript
and TBESG lexicon, validate offline functionality
in Chrome.

1c67bcc

Restore PWA manifest link and validate
offline functionality.

Development step 242.4F.2A.7F.4E.20

Complete iPad standalone offline functional
validation, including personal library
importation and persistence.

---

## 14. Transparency and Collaboration

Great Books & Great Ideas is part of the
Explore & Understand Series.

The project follows human-led design and
AI-assisted development with ChatGPT.

Architectural decisions, technical problems,
corrective measures, observed test results
and remaining limitations are documented
to ensure transparency and maintainability.

This document is a living technical document.

It does not constitute a formal security
certification or a guarantee of permanent
offline data availability.

It must be updated as the application evolves.

---

End of document.
