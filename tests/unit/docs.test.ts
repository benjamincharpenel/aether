/**
 * Four documents are written from the registries, so that they can never say something else than the
 * application. After a change: `npm run docs`, then read the difference.
 */
import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { ASSETS } from '@/data/assets';
import { CORRECTIONS } from '@/data/corrections';
import packages from '@/data/packages.json';
import { SOURCE_IDS, SOURCES, type SourceStatus } from '@/data/sources';
import { ATLAS } from '@/knowledge/atlas';
import { formula } from '@/knowledge/formulas';
import { MODEL_IDS, MODELS, type Nature } from '@/knowledge/models';
import { usesOf, type Place } from '@/knowledge/trace';
import type { Localized } from '@/i18n/types';
import { CLAIMS } from '@/modules/singularity/content';

const NOTE = (from: string): string => `> Écrit à partir de \`${from}\` par \`npm run docs\`. Ne pas modifier à la main : corriger le registre.\n`;
const cell = (s: string): string => s.replaceAll('|', '\\|').replaceAll('\n', ' ');
const list = (title: string, items: readonly Localized<string>[]): string[] => (items.length ? [`- **${title}**`, ...items.map((i) => `  - ${i.fr}`)] : []);
const STATUS: Record<SourceStatus, string> = {
  verified: 'Vérifiée', partial: 'Partielle', excerpts: 'Par extraits', indirect: 'Citée, non consultée', unread: 'Non consultée', recheck: 'À vérifier de nouveau', superseded: 'Remplacée',
};
const USE = { cited: 'citée comme référence ; le document n’est pas livré', shipped: 'données transformées et livrées avec l’application', tests: 'extrait utilisé par les tests, non livré' };
const NATURE: Record<Nature, string> = { theory: 'modèle théorique', approximation: 'approximation', observation: 'données observées', artistic: 'choix artistique' };
const short = (id: (typeof SOURCE_IDS)[number]): string => [SOURCES[id].authors.split(',')[0], SOURCES[id].year].filter(Boolean).join(' ');
const place = (p: Place): string =>
  p.kind === 'entry' ? `Atlas « ${ATLAS[p.id].title.fr} »`
  : p.kind === 'unit' ? `unité \`${p.id}\``
  : p.kind === 'formula' ? `formule « ${formula(p.id).title.fr} »`
  : p.kind === 'comparison' ? `comparaison « ${p.name.fr} »`
  : p.kind === 'model' ? `modèle « ${MODELS[p.id].title.fr} »`
  : p.kind === 'correction' ? p.id
  : `SINGULARITY \`${p.id}\``;

function sources(): string {
  const count = (s: SourceStatus): number => SOURCE_IDS.filter((id) => SOURCES[id].check.status === s).length;
  return [
    '# Sources', '', NOTE('src/data/sources.ts'),
    `${SOURCE_IDS.length} sources. ${(Object.keys(STATUS) as SourceStatus[]).filter((s) => count(s) > 0).map((s) => `${STATUS[s]} : ${count(s)}`).join('. ')}.`,
    '',
    '« Vérifiée » : le document ou sa prépublication a été ouvert, et ce qui est utilisé ici y a été retrouvé. Cela ne vaut pas expertise. « Par extraits » : des passages du document ont été lus, pas le document. « Citée, non consultée » : rien du document n’a été lu ; d’autres, qui ont été ouverts, le citent et sont nommés. « Non consultée » : rien n’a été lu, et rien d’ouvert ne dit ce qu’il contient.',
    '',
    '« Licence », « Droits » et « Utilisation par AETHER » sont trois choses différentes. « Non relevé » veut dire que l’information n’a pas été lue, pas qu’elle n’existe pas.',
    '',
    '**Champ `access`.** Avant la v0.2.3, une source ne portait que `opened` ou `excerpt`. Il se déduit maintenant du statut : `opened` si le document a été ouvert, `excerpt` si seuls des extraits en ont été lus, `unconsulted` sinon.',
    '',
    ...SOURCE_IDS.flatMap((id) => {
      const s = SOURCES[id];
      return [
        `## ${short(id)} (\`${id}\`)`, '',
        `${s.authors}. *${s.title}*. ${s.venue}${s.date ? `, ${s.date}` : s.year ? `, ${s.year}` : ''}.`, '',
        `- **Lien** : <${s.url}>`,
        `- **DOI** : ${s.doi ?? 'non renseigné'} ; **arXiv** : ${s.arxiv ?? 'non renseigné'} ; **version** : ${s.version ?? 'non renseignée'}`,
        `- **Statut** : ${STATUS[s.check.status]} ; **consultée** : ${s.check.on ?? 'jamais'} ; **lu** : ${s.check.read.fr}`,
        ...(s.check.through ? [`- **Connue par** : ${s.check.through.map((x) => short(x as (typeof SOURCE_IDS)[number])).join(' ; ')}`] : []),
        `- **Licence** : ${s.license ? `${s.license.name.fr}. ${s.license.covers.fr}` : 'non relevée'}`,
        `- **Droits** : ${s.owner ?? 'titulaire non relevé'}`,
        `- **Utilisation par AETHER** : ${USE[ASSETS.find((a) => a.source === id)?.shipped === undefined ? 'cited' : ASSETS.find((a) => a.source === id)?.shipped ? 'shipped' : 'tests']}`,
        ...list('Retrouvé ou confirmé', s.check.found),
        ...list('Limites', s.check.limits),
        `- **Utilisée par** : ${[...new Set(usesOf(id, CLAIMS).map(place))].join(' ; ')}`,
        '',
      ];
    }),
  ].join('\n');
}

const models = (): string =>
  [
    '# Modèles et approximations', '', NOTE('src/knowledge/models.ts'),
    'Un nouveau module ajoute ses fiches au même registre. L’onglet Modèle en donne la version courte ; Open Knowledge les affiche en entier.', '',
    'La **nature** dit ce qu’est la fiche. Un modèle théorique repose sur des hypothèses, listées à part, sans être une simple hypothèse ; ce qu’il donne est calculé, pas observé.', '',
    ...MODEL_IDS.flatMap((id) => {
      const m = MODELS[id];
      return [
        `## ${m.title.fr} (\`${id}\`)`, '',
        `**Nature : ${NATURE[m.nature]}.** ${m.represents.fr} Module : \`${m.module}\`. Introduit en ${m.since}, revu en ${m.changed}.`, '',
        ...(m.equations.length ? [`- **Équations** : ${m.equations.map((e) => `\`${e.text.fr}\``).join(' ; ')}`] : []),
        ...(m.sources.length ? [`- **Sources** : ${m.sources.map((s) => `${short(s)} (${STATUS[SOURCES[s].check.status].toLowerCase()})`).join(' ; ')}`] : []),
        ...list('Hypothèses', m.assumptions), ...list('Domaine de validité', m.validity), ...list('Simplifications', m.simplifications),
        ...list('Incertitudes', m.uncertainties), ...list('Absent', m.absent), ...list('Choix artistiques', m.artistic),
        ...(m.tests.length ? ['- **Tests**', ...m.tests.map((t) => `  - \`${t.file}\` : ${t.title}`)] : ['- **Tests** : aucun']),
        ...list('Ce que les tests ne disent pas', m.testLimits),
        '',
      ];
    }),
  ].join('\n');

const corrections = (): string =>
  [
    '# Corrections scientifiques', '', NOTE('src/data/corrections.ts'),
    'Distinct du journal des versions. Seules y figurent les corrections réellement faites et documentées dans le dépôt : l’historique antérieur à la v0.2.1 n’a pas été reconstitué.', '',
    ...CORRECTIONS.flatMap((c) => [
      `## ${c.id} : ${c.title.fr}`, '',
      `${c.date}, version ${c.version}.`, '',
      `- **Avant** : ${c.before.fr}`, `- **Après** : ${c.after.fr}`, `- **Pourquoi** : ${c.why.fr}`, `- **Impact** : ${c.impact.fr}`,
      `- **Références** : ${c.sources.map(short).join(' ; ')}`,
      `- **Tests** : ${c.tests.map((t) => `\`${t}\``).join(', ') || 'aucun'}`, '',
    ]),
  ].join('\n');

const assets = (): string =>
  [
    '# Ressources', '', NOTE('src/data/assets.ts et src/data/packages.json'),
    'Les obligations et les questions juridiques sont dans [LICENSES.md](LICENSES.md).', '',
    ...ASSETS.flatMap((a) => [
      `## ${a.title.fr}`, '',
      `- **Auteur** : ${a.author} ; **version** : ${a.version ?? (a.author === 'AETHER' ? 'celle de l’application' : 'non renseignée')} ; **livrée** : ${a.shipped ? 'oui' : 'non, gardée dans le projet'}`,
      `- **Origine** : ${a.origin.fr}`, `- **Licence** : ${a.license.fr}`, `- **Modifications** : ${a.changes.fr}`,
      ...(a.making ? [`- **Fichiers** : \`${a.making.files}\``, `- **Fabrication** : ${a.making.method.fr}`, `- **Outils** : ${a.making.tools}`, `- **Vérification** : ${a.making.checked.fr}`, `- **Validation artistique** : ${a.making.validation.fr}`] : []),
      ...list('Obligations', a.duties), ...list('Questions ouvertes', a.open), '',
    ]),
    '## Bibliothèques livrées', '',
    'Relevées dans le build, dépendances indirectes comprises. Textes complets dans `THIRD_PARTY_NOTICES`.', '',
    '| Paquet | Version | Licence | Titulaire |', '| --- | --- | --- | --- |',
    ...packages.map((p) => `| \`${p.name}\` | ${p.version} | ${p.license} | ${cell(p.copyright) || 'voir le texte de la licence'} |`), '',
  ].join('\n');

describe('documents written from the registries', () => {
  it.each([
    ['SOURCES', sources],
    ['MODELS', models],
    ['SCIENTIFIC_CORRECTIONS', corrections],
    ['ASSETS', assets],
  ] as const)('docs/%s.md is up to date', async (name, write) => {
    await expect(write()).toMatchFileSnapshot(`../../docs/${name}.md`);
  });
});

// E-28: phase D.3 said more than its data. The numbers of its correction are written from the raw results.
it('the report of phase D.3.1 says what its measurements say', () => {
  expect(execFileSync(process.execPath, ['research/kerr/d31/report.mjs', '--check'], { encoding: 'utf8' })).toContain('says what the results say');
});
