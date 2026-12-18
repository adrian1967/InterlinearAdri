import { asset } from '$app/paths';


/**
 * Great Books — STEPBible TBESG
 * Source : Tyndale House / STEPBible
 * Licence : CC BY 4.0
 *
 * Les données lexicales originales restent inchangées.
 */

export function getTBESGEntries(entries, strongNumber) {
  return entries.filter(
    (entry) => entry.eStrong === strongNumber
  );
}


export async function loadTBESG() {
  if (typeof __PR2_HAS_TBESG__ === 'undefined' || !__PR2_HAS_TBESG__) {
    throw Object.assign(
      new Error('The TBESG lexicon is not included in this version.'),
      { code: 'TBESG_NOT_INCLUDED' }
    );
  }

  const response = await fetch(asset('lexicons/tbesg-complet.json'));

  if (!response.ok) {
    throw new Error(`Chargement TBESG impossible : ${response.status}`);
  }

  return await response.json();
}
