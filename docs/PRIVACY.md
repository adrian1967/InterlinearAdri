
# Great Books & Great Ideas
## Explore & Understand Series

# Privacy and Local Data Protection

Document version: 1.0  
Initial audit date: 2026-12-10  
Development step: 242.4F.1  
Reference commit: 535bb5d  
Branch: develop-v0.2  
Status: Preliminary privacy audit completed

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

The audited storage module does not contain
explicit network transmission instructions.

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

---

## 5. Network Privacy

The personal library is designed to operate
without automatically uploading imported
documents to an external server.

Public resources may require network access.

Examples include:

- Application files.
- Public dictionaries.
- Public manuscript resources.
- External bibliographic links.

External websites may have their own privacy
policies and data collection practices.

---

## 6. Preliminary Privacy Audit

Audit date: 2026-12-10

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

This test does not establish full offline
application startup capability.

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

## 7. Current Limitations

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
- Full offline application startup is not implemented.
- Independent library backup and restoration
  remain to be developed.
- Network inspection is not an exhaustive
  guarantee against all possible data transmission.

Real confidential documents should not yet be
used for development testing.

---

## 8. Future Privacy Requirements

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

---

## 9. Development Roadmap

- 242.4F.1: Preliminary privacy audit.
- 242.4F.2: Imported content security.
- 242.4F.3: Offline operation.
- 242.4F.4: Data protection, backup and restoration.
- 242.4F.5: Validation and version control.
- 242.4G: General library validation.

---

## 10. Transparency and Collaboration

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
