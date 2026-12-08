
// Great Books & Great Ideas
// Universal resource catalogue
// Independent of publishers and collections

// --------------------------------
// RESOURCE TYPES
// --------------------------------

export const RESOURCE_TYPES = {
  MANUSCRIPT: 'manuscript',
  FACSIMILE: 'facsimile',
  DIPLOMATIC_TRANSCRIPTION: 'diplomatic-transcription',
  ORIGINAL_TEXT: 'original-text',
  CRITICAL_EDITION: 'critical-edition',
  CRITICAL_APPARATUS: 'critical-apparatus',
  INTERLINEAR: 'interlinear',
  TRANSLATION: 'translation',
  COMMENTARY: 'commentary',
  LEXICON: 'lexicon',
  STUDY: 'study',
  BIBLIOGRAPHY: 'bibliography'
};




// --------------------------------
// RIGHTS STATUS
// --------------------------------

export const RIGHTS_STATUS = {
  PUBLIC_DOMAIN: 'public-domain',
  OPEN_LICENSE: 'open-license',
  RESTRICTED: 'restricted',
  UNVERIFIED: 'unverified'
};

// --------------------------------
// RESOURCE CATALOGUE
// --------------------------------

export const resources = [];

// --------------------------------
// RESOURCE ACCESS FUNCTIONS
// --------------------------------

export function getResourcesByWork(workId) {
  return resources.filter(
    resource => resource.workId === workId
  );
}

export function getResourceById(resourceId) {
  return resources.find(
    resource => resource.id === resourceId
  );
}



// --------------------------------
// RESOURCE ACCESS TYPES
// --------------------------------

export const ACCESS_TYPES = {
  NOT_AVAILABLE: 'not-available',
  BUILT_IN: 'built-in',
  LOCAL_FILE: 'local-file',
  EXTERNAL_LINK: 'external-link'
};

// --------------------------------
// UNIVERSAL RESOURCE MODEL
// --------------------------------

export function createResourceTemplate() {
  return {
    id: '',
    workId: '',
    type: null,

    titles: {},
    language: null,

    contributors: [],
    edition: null,
    collectionId: null,

    sourceResourceIds: [],

    provenance: {
      institution: null,
      reference: null,
      url: null
    },

    rights: {
      status: RIGHTS_STATUS.UNVERIFIED,
      copyrightHolder: null,
      license: null,
      licenseUrl: null,
      territory: null,
      verifiedDate: null,
      evidenceUrl: null,
      notes: null
    },

    access: {
      type: ACCESS_TYPES.NOT_AVAILABLE,
      location: null
    }
  };
}
