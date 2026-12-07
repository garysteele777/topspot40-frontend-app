import {findCollectionGroupSlug} from '../program/history.js';
import type {NormalizedCollectionGroup, NormalizedDecade, NormalizedGenre} from '../helpers/normalizeCatalog';

type BatchCatalog = {
    decades: NormalizedDecade[];
    genres: NormalizedGenre[];
    collectionGroups?: NormalizedCollectionGroup[];
};
type BatchSelection = {mode?: string; context: Record<string, unknown>};
type NostalgiaTarget = {decade_slug: string; genre_slug: string};
type CollectionTarget = {slug: string};

export type BatchProgram =
    | {code: string; kind: 'nostalgia'; target: NostalgiaTarget}
    | {code: string; kind: 'collection'; target: CollectionTarget; groupSlug: string};

type BatchScope =
    | {kind: 'nostalgia'; slug: string; name: string; decades: string[]}
    | {kind: 'collection'; slug: string; name: string; collectionSlugs: string[]};

export function getRecorderBatchScope(selection: BatchSelection, catalog: BatchCatalog | null): BatchScope | null {
    if (!catalog) return null;
    if (selection.mode === 'decade_genre') {
        const {genre, decade} = selection.context;
        const selected = catalog.genres.find(item => item.id === genre);
        if (!selected || !catalog.decades.some(item => item.id === decade)) return null;
        return {kind: 'nostalgia', slug: selected.id, name: selected.label,
            decades: catalog.decades.map(item => item.id).filter(id => /^\d{4}s$/.test(id)).sort()};
    }
    if (selection.mode === 'collection') {
        const context = selection.context;
        const slug = context.collection_slug ?? context.collectionSlug;
        const groupSlug = context.collection_group_slug ?? context.collectionGroupSlug;
        if (typeof slug !== 'string' || !slug) return null;
        const groups = catalog.collectionGroups ?? [];
        const selectedGroup = groupSlug ?? findCollectionGroupSlug(groups, slug);
        const group = groups.find(item => item.slug === selectedGroup &&
            item.items.some(collection => collection.slug === slug));
        if (!group) return null;
        return {kind: 'collection', slug: group.slug, name: group.name,
            collectionSlugs: group.items.map(item => item.slug)};
    }
    return null;
}

type RegistryEntry = {
    code?: string;
    kind?: string;
    is_active?: boolean;
    target?: {decade_slug?: string; genre_slug?: string; slug?: string};
};

export function planRecorderBatch(scope: BatchScope, registry: RegistryEntry[]): BatchProgram[] {
    const expected = scope.kind === 'nostalgia' ? scope.decades : scope.collectionSlugs;
    if (!expected.length || new Set(expected).size !== expected.length)
        throw new Error(`The catalog has an invalid list of programs for ${scope.name}. Nothing started.`);

    const codes = new Set<string>();
    return expected.map(slug => {
        const matches = registry.filter(entry => entry?.is_active === true && entry.kind === scope.kind &&
            (scope.kind === 'nostalgia'
                ? entry.target?.genre_slug === scope.slug && entry.target?.decade_slug === slug
                : entry.target?.slug === slug));
        const code = matches[0]?.code;
        const codePattern = scope.kind === 'nostalgia' ? /^N-\d{3}$/ : /^C-\d{3}$/;
        if (matches.length !== 1 || typeof code !== 'string' || !codePattern.test(code) || codes.has(code))
            throw new Error(`Expected one active program code for ${scope.name} · ${slug}. Nothing started.`);
        codes.add(code);
        return scope.kind === 'nostalgia'
            ? {code, kind: 'nostalgia', target: {decade_slug: slug, genre_slug: scope.slug}}
            : {code, kind: 'collection', target: {slug}, groupSlug: scope.slug};
    });
}

export function planAllCollectionsBatch(catalog: BatchCatalog, registry: RegistryEntry[]): BatchProgram[] {
    const groups = catalog.collectionGroups ?? [];
    if (!groups.length || new Set(groups.map(group => group.slug)).size !== groups.length)
        throw new Error('The catalog has an invalid list of collection groups. Nothing started.');

    const programs = groups.flatMap(group => planRecorderBatch({
        kind: 'collection',
        slug: group.slug,
        name: group.name,
        collectionSlugs: group.items.map(item => item.slug)
    }, registry));
    if (new Set(programs.map(program => program.code)).size !== programs.length)
        throw new Error('A collection appears more than once in the catalog. Nothing started.');
    const activeCollections = registry.filter(entry => entry?.is_active === true && entry.kind === 'collection');
    if (activeCollections.length !== programs.length)
        throw new Error('The collection groups and program registry disagree. Nothing started.');
    return programs;
}
