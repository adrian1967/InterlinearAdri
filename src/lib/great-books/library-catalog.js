
// Great Books & Great Ideas
// Universal catalogue
// Independent of publishers, editions and collections

export const historicalPeriods = [
  {
    id: 'antiquity',
    icon: '🏛️',
    titleKey: 'navigation.antiquity',
    descriptionKey: 'navigation.antiquityDescription'
  },
  {
    id: 'new-testament',
    icon: '📖',
    titleKey: 'navigation.newTestament',
    descriptionKey: 'navigation.newTestamentDescription'
  },
  {
    id: 'late-antiquity',
    icon: '📜',
    titleKey: 'navigation.lateAntiquity',
    descriptionKey: 'navigation.lateAntiquityDescription'
  },
  {
    id: 'renaissance',
    icon: '📚',
    titleKey: 'navigation.renaissance',
    descriptionKey: 'navigation.renaissanceDescription'
  },
  {
    id: 'modern',
    icon: '🌍',
    titleKey: 'navigation.modern',
    descriptionKey: 'navigation.modernDescription'
  }
];


// --------------------------------
// UNIVERSAL AUTHOR CATALOGUE
// --------------------------------

export const authors = [
  {
    id: 'homer',
    periodId: 'antiquity',
    originalName: 'Ὅμηρος',
    names: {
      en: 'Homer',
      fr: 'Homère',
      pt: 'Homero'
    }
  },
  {
    id: 'aeschylus',
    periodId: 'antiquity',
    originalName: 'Αἰσχύλος',
    names: {
      en: 'Aeschylus',
      fr: 'Eschyle',
      pt: 'Ésquilo'
    }
  },
  {
    id: 'sophocles',
    periodId: 'antiquity',
    originalName: 'Σοφοκλῆς',
    names: {
      en: 'Sophocles',
      fr: 'Sophocle',
      pt: 'Sófocles'
    }
  },
  {
    id: 'aristophanes',
    periodId: 'antiquity',
    originalName: 'Ἀριστοφάνης',
    names: {
      en: 'Aristophanes',
      fr: 'Aristophane',
      pt: 'Aristófanes'
    }
  },
  {
    id: 'plato',
    periodId: 'antiquity',
    originalName: 'Πλάτων',
    names: {
      en: 'Plato',
      fr: 'Platon',
      pt: 'Platão'
    }
  },
  {
    id: 'aristotle',
    periodId: 'antiquity',
    originalName: 'Ἀριστοτέλης',
    names: {
      en: 'Aristotle',
      fr: 'Aristote',
      pt: 'Aristóteles'
    }
  }
];

// --------------------------------
// CATALOGUE ACCESS FUNCTIONS
// --------------------------------

export function getAuthorsByPeriod(periodId) {
  return authors.filter(
    author => author.periodId === periodId
  );
}

export function getAuthorById(authorId) {
  return authors.find(
    author => author.id === authorId
  );
}


// --------------------------------
// UNIVERSAL WORKS CATALOGUE
// --------------------------------

export const works = [
  {
    id: 'plato.apology',
    authorId: 'plato',
    originalTitle: 'Ἀπολογία Σωκράτους',
    originalLanguage: 'grc',
    titles: {
      en: 'Apology',
      fr: 'Apologie de Socrate',
      pt: 'Apologia de Sócrates'
    }
  },
  {
    id: 'plato.crito',
    authorId: 'plato',
    originalTitle: 'Κρίτων',
    originalLanguage: 'grc',
    titles: {
      en: 'Crito',
      fr: 'Criton',
      pt: 'Críton'
    }
  },
  {
    id: 'plato.phaedo',
    authorId: 'plato',
    originalTitle: 'Φαίδων',
    originalLanguage: 'grc',
    titles: {
      en: 'Phaedo',
      fr: 'Phédon',
      pt: 'Fédon'
    }
  },
  {
    id: 'plato.symposium',
    authorId: 'plato',
    originalTitle: 'Συμπόσιον',
    originalLanguage: 'grc',
    titles: {
      en: 'Symposium',
      fr: 'Le Banquet',
      pt: 'O Banquete'
    }
  },
  {
    id: 'plato.republic',
    authorId: 'plato',
    originalTitle: 'Πολιτεία',
    originalLanguage: 'grc',
    titles: {
      en: 'Republic',
      fr: 'La République',
      pt: 'A República'
    }
  },
  {
    id: 'plato.timaeus',
    authorId: 'plato',
    originalTitle: 'Τίμαιος',
    originalLanguage: 'grc',
    titles: {
      en: 'Timaeus',
      fr: 'Timée',
      pt: 'Timeu'
    }
  }
];

// --------------------------------
// WORKS ACCESS FUNCTIONS
// --------------------------------

export function getWorksByAuthor(authorId) {
  return works.filter(
    work => work.authorId === authorId
  );
}

export function getWorkById(workId) {
  return works.find(
    work => work.id === workId
  );
}
