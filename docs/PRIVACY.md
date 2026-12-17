
# Great Books & Great Ideas
## Explore & Understand Series

# Privacy and Local Data Protection

Document version: 1.1\
Initial audit date: 2026-12-10\
Last update: 2026-12-16\
Initial development step: 242.4F.1\
Current development step: 242.4F.2A.7F.4E.21.3\
Initial reference commit: 535bb5d\
Offline reference commit: 1c67bcc\
Branch: security/sveltekit3-migration\
Status: Preliminary privacy audit completed; offline validation completed; further security validation pending

---

## 1. Privacy Philosophy

Great Books & Great Ideas follows a Local First
approach to personal library management.

Personal documents should remain under the control
of their respective users.

The application is designed to separate public
knowledge resources from private user data.

Privacy, transparency, security and user autonomy
are fundamental principles of the project.

---

## 2. Public and Personal Data

### Public application data

- Application source code.
- Universal book catalogue.
- Historical periods.
- Authors and works.
- Bibliographic references.
- Publicly distributable resources.
- Interface translations.

### Personal user data

- Imported documents.
- Personal library contents.
- Original file names.
- Personal volume titles.
- Import dates and file sizes.
- Resource associations.
- Personal reading locations.

Future personal data may also include:

- Bookmarks.
- Reading progress.
- Personal annotations.
- Personal studies.
- User-created projects.

---

## 3. Local Storage Architecture

The personal library currently uses the browser's
IndexedDB storage system.

Database name:

great-books-local-library

Current database version:

2

Object stores:

- volumes
- resource-links

The volumes store contains document contents
and associated metadata.

The resource-links store contains associations
between personal volumes and catalogue resources.

The audited storage module did not contain
explicit network transmission instructions
during the initial privacy audit.

### 3.1 Separation of local storage mechanisms

The application uses two distinct local
storage mechanisms:

- Cache Storage for application files and
  selected public knowledge resources.
- IndexedDB for personal library documents
  and associated metadata.

Personal library data is distinct from the
application's service worker precache.

This architectural separation does not
constitute an independent security boundary
between scripts operating within the same
browser origin.

---

## 4. Document Importation

The current import process includes:

1. User selection of a local file.
2. Reading the file inside the browser.
3. HTML sanitization using DOMPurify.
4. Storage of the sanitized content in IndexedDB.
5. Display of the document in the local reader.

Stored content is sanitized again when reopened.

The current HTML policy uses a restrictive
allowlist of elements and disallows attributes.

The security of HTML parsing and sanitization
requires further dedicated testing.

Document importation, reading and renaming
have now also been validated without an
active Internet connection.

---

## 5. Network Privacy

The personal library is designed to operate
without automatically uploading imported
documents to an external server.

Public resources may require network access.

Examples include:

- Initial application installation.
- Application updates.
- Public resources not included in the cache.
- External bibliographic links.

Selected public resources are now available
offline after successful cache installation.

These include:

- Application interface and catalogue.
- Included interlinear text resources.
- Included Vaticanus manuscript image.
- Strong's dictionary resources.
- Complete STEPBible TBESG dictionary.

External websites may have their own privacy
policies and data collection practices.

Successful offline operation demonstrates
that the tested functions do not require
an active Internet connection.

It does not establish that all application
operations are free from network transmission
when Internet access is available.

---

## 6. Preliminary Privacy Audit

Audit date: 2026-12-10

The following sections preserve the results
of the initial privacy audit.

### 6.1 Source code inspection

The following modules were examined:

- BookReader.svelte
- library-storage.js

No explicit document upload or network
transmission instruction was identified
in these modules.

Additional searches were performed across
the tracked application source files.

The identified explicit fetch instruction
loads the STEPBible dictionary resource.

Public bibliographic links and an application
manuscript image reference were also examined.

### 6.2 Preliminary offline test

Environment:

- iPad
- Safari
- Application already loaded

Successful operations with Wi-Fi disabled:

- Access to the personal library.
- Opening a stored test document.
- Reading the document.
- Renaming the document.

This initial test did not establish full
offline application startup capability.

Subsequent offline validation is documented
in Section 7.

### 6.3 Browser network inspection

Environment:

- Windows computer
- Google Chrome
- Chrome Developer Tools
- Network monitoring enabled
- GitHub Codespaces development environment

A fictitious document was used for testing.

The test document had a Markdown file extension.

The following operations were tested:

1. Document importation.
2. Local storage.
3. Volume renaming.
4. Document reopening and reading.
5. Volume information retrieval.
6. Resource association creation.
7. Resource association removal.
8. Volume deletion.

Observed new network requests:

0

Observed WebSocket connections during
the subsequent reload inspection:

0

These results apply only to the observed
operations and test environment.

They must not be interpreted as a complete
network privacy audit of subsequent builds.

### 6.4 Git repository inspection

The working tree was clean.

No matching test document file names were
identified in the tracked files or accessible
local Git history.

The local branch matched its recorded
remote-tracking branch.

This was a targeted inspection rather than
an exhaustive audit of the remote repository.

---

## 7. Additional Offline Validation

Validation date: 2026-12-16

Development step:

242.4F.2A.7F.4E.20

Additional functional validation was performed
following the dependency migration and
PWA architecture corrections.

### 7.1 Desktop browser validation

Successful offline operation was confirmed
in Google Chrome under Windows.

Both standard and private browsing sessions
were tested.

The private browsing session did not contain
the personal volumes from the standard
browsing session.

This observation was consistent with separate
browser storage environments.

It does not constitute a comprehensive
storage isolation or security audit.

### 7.2 iPad standalone application

The application was installed on the iPad
home screen as a standalone PWA.

Successful startup was confirmed in
airplane mode with Wi-Fi disabled.

Included application and knowledge resources
remained accessible without Internet access.

### 7.3 Offline personal document operations

The following operations were successfully
performed in the installed application
while the iPad remained in airplane mode:

- Importation of a test document.
- Local storage of the imported volume.
- Reading the imported document.
- Renaming the imported volume.

Result:

4/4 passed.

### 7.4 Local data persistence

The standalone application was completely
closed and subsequently relaunched while
the iPad remained in airplane mode.

The following results were confirmed:

- The imported volume remained present.
- The modified volume title was preserved.
- The stored document content remained readable.

These results demonstrate local persistence
across application closure and reopening
in the tested environment.

They do not guarantee permanent storage
or recovery following application removal,
storage clearing or device failure.

### 7.5 Privacy implications

The tested personal library operations
can be performed without an active
Internet connection.

This supports the Local First architecture
and the user autonomy objectives of the
project.

Additional online network inspection
and dedicated security testing remain
necessary.

Detailed offline architecture, technical
corrections and functional validation
results are documented in:

docs/OFFLINE.md

---

## 8. Current Limitations

Local storage does not automatically guarantee
complete privacy or security.

The following limitations remain:

- Application-level encryption is not implemented.
- Browser storage may be cleared or lost.
- Storage is isolated by browser origin.
- Other scripts running within the same origin
  may potentially access local data.
- Browser extensions may introduce additional risks.
- External dependencies require security review.
- Complete HTML security testing remains pending.
- Initial online application installation and
  successful cache preparation are required.
- Long-term offline availability requires
  additional testing.
- Service worker update behaviour requires
  further dedicated validation.
- Independent library backup and restoration
  remain to be developed.
- Network inspection is not an exhaustive
  guarantee against all possible data transmission.
- The initial network audit must not be
  assumed to cover all subsequent code
  and dependency changes.

Real confidential documents should not yet be
used for development testing.

---

## 9. Future Privacy Requirements

Future development should preserve the following
principles:

- Local processing whenever practical.
- Data minimization.
- No automatic upload of personal documents.
- Explicit user authorization for optional sharing.
- Explicit user authorization for synchronization.
- Transparent data handling.
- Secure importation and exportation.
- Independent backup and restoration.
- Clear documentation of security limitations.
- Regular security and dependency reviews.

Any future AI-assisted feature involving personal
documents must clearly explain which data would
be shared, with whom and for what purpose.

Personal documents must not be automatically
transmitted to an AI service.

Offline functionality must remain compatible
with the Local First philosophy of the project.

---

## 10. Development Roadmap

Original development roadmap:

- 242.4F.1: Preliminary privacy audit.
- 242.4F.2: Imported content security.
- 242.4F.3: Offline operation.
- 242.4F.4: Data protection, backup and restoration.
- 242.4F.5: Validation and version control.
- 242.4G: General library validation.

Progress as of 2026-12-16:

- Preliminary privacy audit completed.
- Dependency security remediation initiated.
- Experimental dependency migration performed.
- Offline application startup validated.
- Offline personal library operations validated.
- Local data persistence validated.
- Offline architecture documentation created.

Remaining work includes:

- Final dependency audit.
- Dedicated HTML security testing.
- Additional network privacy validation.
- Independent library backup and restoration.
- General functional validation.

---

## 11. Related Documentation

- docs/OFFLINE.md
- docs/SECURITY.md

Privacy, security and offline functionality
are complementary but distinct aspects of
the application architecture.

Successful offline operation does not replace
dedicated privacy and security audits.

---

## 12. Document Revision History

### Version 1.0 - 2026-12-10

- Initial privacy architecture documentation.
- Preliminary source code inspection.
- Preliminary offline testing.
- Browser network inspection.
- Targeted Git repository inspection.
- Documentation of known limitations.

### Version 1.1 - 2026-12-16

- Preservation of initial audit results.
- Documentation of local storage separation.
- Updated offline functionality description.
- Standalone iPad offline validation.
- Offline personal document importation.
- Local data persistence validation.
- Updated limitations and development roadmap.
- Reference to dedicated offline documentation.

---

## 13. Transparency and Collaboration

Great Books & Great Ideas is part of the
Explore & Understand Series.

The project is developed through human-led
design and AI-assisted development with ChatGPT.

Architectural decisions, test results,
limitations and future improvements should
remain documented and transparent.

This document is a living technical document.

It does not constitute a formal security
certification or a complete legal privacy policy.

It must be updated as the application evolves.

---

End of document.
