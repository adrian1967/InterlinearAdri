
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


export const ACCESS_TYPES = {
  NOT_AVAILABLE: 'not-available',
  BUILT_IN: 'built-in',
  LOCAL_FILE: 'local-file',
  EXTERNAL_LINK: 'external-link'
};

export const resources = [

  // Plato - Republic - Greek edition

  {
    ...createResourceTemplate(),

    id: 'plato.republic.burnet',
    workId: 'plato.republic',
    type: RESOURCE_TYPES.CRITICAL_EDITION,

    titles: {
      en: 'Greek edition - John Burnet',
      fr: 'Édition grecque - John Burnet',
      pt: 'Edição grega - John Burnet'
    },

    language: 'grc',
    contributors: ['John Burnet'],
    edition: 'Platonis Opera, vol. IV, Oxford, Clarendon Press, 1905',
    provenance: {
      institution: 'Perseus Digital Library, Tufts University',
      reference: 'urn:cts:greekLit:tlg0059.tlg030.perseus-grc2',
      url: 'https://github.com/PerseusDL/canonical-greekLit/blob/master/data/tlg0059/tlg030/tlg0059.tlg030.perseus-grc2.xml'
    },
    rights: {
      ...createResourceTemplate().rights,
      status: RIGHTS_STATUS.OPEN_LICENSE,
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      verifiedDate: '2026-12-29',
      evidenceUrl: 'https://github.com/PerseusDL/canonical-greekLit/blob/master/data/tlg0059/tlg030/tlg0059.tlg030.perseus-grc2.xml',
      notes: 'The downloaded XML header identifies the 1905 print edition and CC BY-SA 4.0 digital licence. Credit Perseus and retain the licence for adaptations.'
    },
    access: {
      type: ACCESS_TYPES.EXTERNAL_LINK,
      location: 'https://github.com/PerseusDL/canonical-greekLit/blob/master/data/tlg0059/tlg030/tlg0059.tlg030.perseus-grc2.xml'
    }
  },

  // Plato - Republic - English translation

  {
    ...createResourceTemplate(),

    id: 'plato.republic.shorey',
    workId: 'plato.republic',
    type: RESOURCE_TYPES.TRANSLATION,
    titles: {
      en: 'Paul Shorey translation',
      fr: 'Traduction de Paul Shorey',
      pt: 'Tradução de Paul Shorey'
    },
    language: 'eng',
    contributors: ['Paul Shorey'],
    edition: 'Plato in Twelve Volumes, vols. 5–6, 1935–1937 (printing)',
    provenance: {
      institution: 'Perseus Digital Library, Tufts University',
      reference: 'urn:cts:greekLit:tlg0059.tlg030.perseus-eng2',
      url: 'https://github.com/PerseusDL/canonical-greekLit/blob/master/data/tlg0059/tlg030/tlg0059.tlg030.perseus-eng2.xml'
    },
    rights: {
      ...createResourceTemplate().rights,
      status: RIGHTS_STATUS.OPEN_LICENSE,
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      verifiedDate: '2026-12-29',
      evidenceUrl: 'https://github.com/PerseusDL/canonical-greekLit/blob/master/data/tlg0059/tlg030/tlg0059.tlg030.perseus-eng2.xml',
      notes: 'The downloaded XML declares the 1935–1937 printing and CC BY-SA 4.0 digital licence. Credit Perseus and retain licence and source links.'
    },
    access: {
      type: ACCESS_TYPES.EXTERNAL_LINK,
      location: 'https://github.com/PerseusDL/canonical-greekLit/blob/master/data/tlg0059/tlg030/tlg0059.tlg030.perseus-eng2.xml'
    }
  },



  {
    ...createResourceTemplate(),

    id: 'plato.republic.jowett',
    workId: 'plato.republic',
    type: RESOURCE_TYPES.TRANSLATION,

    titles: {
      en: 'Benjamin Jowett translation',
      fr: 'Traduction de Benjamin Jowett',
      pt: 'Tradução de Benjamin Jowett'
    },

    language: 'eng',
    contributors: ['Benjamin Jowett'],
    edition: 'Project Gutenberg, eBook 1497',

    provenance: {
      institution: 'Project Gutenberg',
      reference: 'eBook 1497',
      url: 'https://www.gutenberg.org/ebooks/1497'
    },

    rights: {
      ...createResourceTemplate().rights,

      status: RIGHTS_STATUS.PUBLIC_DOMAIN,
      territory: 'BE, US',
      verifiedDate: '2026-12-09',

      evidenceUrl:
        'https://www.gutenberg.org/ebooks/1497',

      notes:
        'Historical translation by Benjamin Jowett (1817-1893). Digital edition and redistribution conditions require separate verification.'
    },

    access: {
      type: ACCESS_TYPES.EXTERNAL_LINK,
      location:
        'https://www.gutenberg.org/ebooks/1497'
    }
  },


  // Plato - Republic - French translation

  {
    ...createResourceTemplate(),

    id: 'plato.republic.cousin',
    workId: 'plato.republic',
    type: RESOURCE_TYPES.TRANSLATION,

    titles: {
      en: 'Victor Cousin translation',
      fr: 'Traduction de Victor Cousin',
      pt: 'Tradução de Victor Cousin'
    },

    language: 'fra',
    contributors: ['Victor Cousin'],
    edition: 'Paris, 1833-1834'
  },

  // Plato - Republic - Portuguese translation

  {
    ...createResourceTemplate(),

    id: 'plato.republic.rocha-pereira',
    workId: 'plato.republic',
    type: RESOURCE_TYPES.TRANSLATION,

    titles: {
      en: 'Maria Helena da Rocha Pereira translation',
      fr: 'Traduction de Maria Helena da Rocha Pereira',
      pt: 'Tradução de Maria Helena da Rocha Pereira'
    },

    language: 'por',
    contributors: [
      'Maria Helena da Rocha Pereira'
    ],
    edition: 'Fundação Calouste Gulbenkian, 2001'
  },

  // Plato - Republic - Britannica collection

  {
    ...createResourceTemplate(),

    id: 'plato.republic.britannica-v6',
    workId: 'plato.republic',
    type: RESOURCE_TYPES.TRANSLATION,

    titles: {
      en: 'Great Books - Britannica',
      fr: 'Great Books - Britannica',
      pt: 'Great Books - Britannica'
    },

    language: 'eng',
    collectionId: 'britannica-gbww-2',
    edition: 'Volume 6'
  }

];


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

// --------------------------------
// RESOURCE SECTIONS
// --------------------------------

export const RESOURCE_SECTIONS = {
  reading: [
    RESOURCE_TYPES.TRANSLATION,
    RESOURCE_TYPES.ORIGINAL_TEXT,
    RESOURCE_TYPES.CRITICAL_EDITION
  ],

  original: [
    RESOURCE_TYPES.ORIGINAL_TEXT,
    RESOURCE_TYPES.CRITICAL_EDITION,
    RESOURCE_TYPES.CRITICAL_APPARATUS,
    RESOURCE_TYPES.INTERLINEAR,
    RESOURCE_TYPES.LEXICON
  ],

  'historical-sources': [
    RESOURCE_TYPES.MANUSCRIPT,
    RESOURCE_TYPES.FACSIMILE,
    RESOURCE_TYPES.DIPLOMATIC_TRANSCRIPTION
  ],

  study: [
    RESOURCE_TYPES.COMMENTARY,
    RESOURCE_TYPES.STUDY,
    RESOURCE_TYPES.BIBLIOGRAPHY
  ]
};

// --------------------------------
// RESOURCES BY WORK AND SECTION
// --------------------------------

export function getResourcesBySection(
  workId,
  sectionId
) {
  const allowedTypes =
    RESOURCE_SECTIONS[sectionId] ?? [];

  return getResourcesByWork(workId).filter(
    resource => allowedTypes.includes(resource.type)
  );
}


// --------------------------------
// EXTERNAL RESOURCE ACCESS
// --------------------------------

export function canOpenExternalResource(resource) {
  if (
    resource?.access?.type !== ACCESS_TYPES.EXTERNAL_LINK
  ) {
    return false;
  }

  if (
    resource?.rights?.status !== RIGHTS_STATUS.PUBLIC_DOMAIN &&
    resource?.rights?.status !== RIGHTS_STATUS.OPEN_LICENSE
  ) {
    return false;
  }

  try {
    const url = new URL(resource.access.location);

    return (
      url.protocol === 'https:' &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}
