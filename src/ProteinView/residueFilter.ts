import { SOURCE_COLORS, isSourceColor, sourceName } from './color/sources'
import { predicateListProblems } from './fieldPredicates'

import type { FieldPredicate, PredicateGrammar } from './fieldPredicates'
import type { MolScriptBuilder } from 'molstar/lib/mol-script/language/builder'
import type { Expression } from 'molstar/lib/mol-script/language/expression'

/**
 * The view's own fields of the residue table, which a structure's `filter`,
 * a mark's `filter` and the color read alike: what each holds, and why
 * `valid` tests nothing on one that is never missing. `residue` is the author
 * residue number (`auth_seq_id`) a paper cites and `marks` address, `chain`
 * the author chain id (`auth_asym_id`). A lookup column of the view's
 * `transform` is a field of the same table.
 */
const TABLE_FIELDS = {
  residue: { kind: 'number', valued: 'residue is never missing' },
  chain: { kind: 'string', valued: 'chain is never missing' },
  plddt: { kind: 'number' },
  bFactor: { kind: 'number' },
  hydrophobicity: { kind: 'number' },
  residueName: { kind: 'string', valued: 'residueName is never missing' },
  secondaryStructure: {
    kind: 'string',
    valued:
      'secondaryStructure names every residue of a polymer and says nothing of a ligand',
  },
  moleculeType: {
    kind: 'string',
    valued:
      'moleculeType is never missing; a type Mol* cannot tell reads unknown',
  },
  mappedChain: { kind: 'string', valued: 'mappedChain is never missing' },
  exon: { kind: 'number' },
} as const satisfies Record<
  string,
  { kind: 'number' | 'string'; valued?: string }
>

type TableField = keyof typeof TABLE_FIELDS

/** The fields a MolScript test reads straight off the atoms, at the level
 * Mol* tests them, so a structure narrows to them as it loads. */
const HELD_FIELDS = {
  residue: { property: 'auth_seq_id', level: 'residue' },
  chain: { property: 'auth_asym_id', level: 'chain' },
} as const

type HeldField = keyof typeof HELD_FIELDS

const COLOR_ONLY: Record<string, string> = {
  structure:
    "structure is a color field: a structure's filter reads its own residues, and a mark names its structure with structure",
  alignmentDomain:
    'alignmentDomain is a color field, which a filter does not read',
}

/**
 * One predicate over a structure's residues. Its field is one of the view's
 * fields of the residue table or a lookup column of the view's `transform`.
 */
export type FilterPredicate = FieldPredicate

/** A structure's `filter`: the residues it draws are those every predicate
 * passes. */
export type StructureFilter = FilterPredicate[]

function isTableField(field: unknown): field is TableField {
  return typeof field === 'string' && Object.hasOwn(TABLE_FIELDS, field)
}

function isHeldField(field: unknown): field is HeldField {
  return typeof field === 'string' && Object.hasOwn(HELD_FIELDS, field)
}

/** Whether a field's values are placed on the mapped entity through the
 * alignment, as a lookup column's and an exon's are, so it reads nothing
 * until they arrive. */
export function isPlacedField(field: string) {
  return field === 'exon' || !isTableField(field)
}

function alwaysValuedReason(field: string) {
  const known = isTableField(field) ? TABLE_FIELDS[field] : undefined
  return known && 'valued' in known ? known.valued : undefined
}

function grammarOf(
  columns: readonly string[],
  valued: Readonly<Record<string, string>>,
): PredicateGrammar {
  const names = Object.keys(TABLE_FIELDS).join(', ')
  return {
    alwaysValued: field =>
      alwaysValuedReason(field) ??
      (Object.hasOwn(valued, field) ? valued[field] : undefined),
    unreadField: field =>
      typeof field === 'string' && Object.hasOwn(COLOR_ONLY, field)
        ? COLOR_ONLY[field]
        : isSourceColor(field)
          ? `${field} is the column of a lookup of ${sourceName(SOURCE_COLORS[field].step.from.source)}, which the view lacks; color by ${field}, or write that lookup in transform`
          : undefined,
    kindOf: field =>
      isTableField(field)
        ? TABLE_FIELDS[field].kind
        : typeof field === 'string' && columns.includes(field)
          ? 'string or number'
          : undefined,
    fields:
      columns.length > 0
        ? `one of ${names} or a lookup column (${columns.join(', ')})`
        : `one of ${names}`,
    example: "{ field: 'residue', lte: 184 }",
  }
}

/** What is wrong with a `filter`, one line each; empty when nothing is. */
export function filterProblems(
  filter: unknown,
  where = 'filter',
  columns: readonly string[] = [],
  valued: Readonly<Record<string, string>> = {},
) {
  return predicateListProblems(filter, where, grammarOf(columns, valued))
}

/**
 * The view's structures, refused with every problem their filters have. A
 * filter that does not read would otherwise draw a structure the session did
 * not ask for — or all of it.
 */
export function checkedStructureFilters<T extends { filter?: unknown }>(
  structures: readonly T[] | undefined,
  columns: readonly string[] = [],
  valued: Readonly<Record<string, string>> = {},
): readonly T[] {
  const given = structures ?? []
  const problems = given.flatMap((structure, i) =>
    filterProblems(
      structure.filter,
      `structures[${i}].filter`,
      columns,
      valued,
    ),
  )
  if (problems.length > 0) {
    throw new Error(problems.join('; '))
  }
  return given
}

type Builder = typeof MolScriptBuilder

type HeldPredicate = FieldPredicate<HeldField>

function heldPredicates(filter: readonly FilterPredicate[]): HeldPredicate[] {
  return filter.flatMap(({ field, ...tests }) =>
    isHeldField(field) ? [{ ...tests, field }] : [],
  )
}

function predicateTests(MS: Builder, predicate: HeldPredicate): Expression[] {
  const { equal, lt, lte, gt, gte, range, oneOf } = predicate
  const value = MS.ammp(HELD_FIELDS[predicate.field].property)
  return [
    ...(equal === undefined ? [] : [MS.core.rel.eq([value, equal])]),
    ...(lt === undefined ? [] : [MS.core.rel.lt([value, lt])]),
    ...(lte === undefined ? [] : [MS.core.rel.lte([value, lte])]),
    ...(gt === undefined ? [] : [MS.core.rel.gr([value, gt])]),
    ...(gte === undefined ? [] : [MS.core.rel.gre([value, gte])]),
    ...(range === undefined
      ? []
      : [MS.core.rel.inRange([value, range[0], range[1]])]),
    ...(oneOf === undefined
      ? []
      : [MS.core.set.has([MS.set(...oneOf), value])]),
  ]
}

function allOf(MS: Builder, tests: Expression[]) {
  return tests.length === 0
    ? undefined
    : tests.length === 1
      ? tests[0]
      : MS.core.logic.and(tests)
}

/** The predicates read per residue once the structure has loaded: every one
 * a MolScript test cannot hold. */
export function tablePredicates(
  filter: readonly FilterPredicate[] | undefined,
) {
  return (filter ?? []).filter(predicate => !isHeldField(predicate.field))
}

/** The lookup columns a filter tests, each once. */
export function filterColumns(filter: readonly FilterPredicate[] | undefined) {
  return [
    ...new Set(
      (filter ?? []).flatMap(p => (isTableField(p.field) ? [] : [p.field])),
    ),
  ]
}

/**
 * What a structure draws, as the two MolScript tests an atom selection takes:
 * the chains `chains` lists and every predicate of `filter`, all of them. A field MolScript reads is tested
 * at its own level — a residue number per residue, a chain id per chain — so
 * the two compose into one selection rather than nesting. The predicates read
 * per residue are tested through `residueKeys`, Mol*'s residue indices of the
 * residues passing them, once those are known.
 */
export function drawnTests(
  MS: Builder,
  drawn: {
    chains?: readonly string[]
    filter?: readonly FilterPredicate[]
    residueKeys?: ReadonlySet<number>
  },
) {
  const { chains, filter = [], residueKeys } = drawn
  const at = (level: string) =>
    heldPredicates(filter)
      .filter(predicate => HELD_FIELDS[predicate.field].level === level)
      .flatMap(predicate => predicateTests(MS, predicate))
  return {
    chainTest: allOf(MS, [
      ...(chains?.length
        ? [MS.core.set.has([MS.set(...chains), MS.ammp('auth_asym_id')])]
        : []),
      ...at('chain'),
    ]),
    residueTest: allOf(MS, [
      ...at('residue'),
      ...(residueKeys
        ? [MS.core.set.has([MS.set(...residueKeys), MS.ammp('residueKey')])]
        : []),
    ]),
  }
}

/** Whether a structure leaves out part of what it draws, so a mark over the
 * rest of a chain adds to the picture rather than covering it. */
export function narrowsChains(structure: { filter?: unknown } | undefined) {
  return Array.isArray(structure?.filter) && structure.filter.length > 0
}
