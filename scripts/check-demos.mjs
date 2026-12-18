#!/usr/bin/env node
//
// Opens every demo link in docs/demos.md and checks the mapping it shows against
// the `<!-- expect {...} -->` comment under the link. With --bundle, serves a
// local build in place of the published plugin, so a mapping change can be
// checked before release. Only demos hosted on `main` are checked.
//
// Every link needs an expectation. Its fields, each optional, describe the
// view's first structure:
//   chain           author chain id the transcript maps to
//   minIdentity     identical over aligned columns, at least
//   minAligned      aligned columns, at least; catches unmapping too much
//   unmapped        [start, end) 0-based structure positions that must not map
//   residue         { auth, transcriptPos }: the residue with that author
//                   number maps to that 0-based transcript position
//   selected        { auth, transcriptPos }: the view opens with exactly that
//                   residue selected, and it maps as `residue` would
//   noInteriorStop  the translation has no `*` before its end
//   models          Mol* structures the load made; an NMR ensemble makes one
//                   per model
//   minColored      residues the view's variant-effect color field placed a
//                   value on, at least
//   minNonZero      of those, residues whose value is above zero, at least;
//                   ClinVar places a zero on every residue it has no call for
// A view of several structures takes `structures`, one such object per
// structure in order, and `superposed`, how many the superposition must
// cover; a structure's `superposedBy` names how it was placed on the first,
// `residue-core`, `tm-align`, `residue-pairs` or `unmoved`. A demo
// with an MsaView takes `msa: { minRows }`: the alignment loads with at least
// that many rows, without error, mapped through the transcript to the genome. A
// demo of a 1D protein view takes `annotation: { uniprotId, residue }` in place
// of the structure fields: the view of that entry links to a genome view, its
// transcript aligns to the entry, and `residue: { transcriptPos, entryPos }`
// pairs a 0-based transcript residue with a 0-based entry residue. Every
// demo is also checked for one sequence letter per structure position, and
// fails on anything the page logs at warn or error that browserConsole.mjs
// does not excuse for the link's host.
//
// Usage:
//   pnpm check-demos
//   node scripts/check-demos.mjs --bundle dist/jbrowse-plugin-protein3d.esm.js
//   node scripts/check-demos.mjs --screenshots <dir>   # a png of each demo
//
import fs from 'node:fs'
import path from 'node:path'
import { parseArgs } from 'node:util'

import puppeteer from 'puppeteer'

import { collectPageComplaints } from './browserConsole.mjs'
import { trackPageRequests } from './pageRequests.mjs'

const { values } = parseArgs({
  options: {
    bundle: { type: 'string' },
    file: { type: 'string', default: 'docs/demos.md' },
    timeout: { type: 'string', default: '300000' },
    screenshots: { type: 'string' },
  },
})
const timeout = Number(values.timeout)

function parseDemos(markdown) {
  const demos = []
  let current
  for (const line of markdown.split('\n')) {
    const link =
      /\[([^\]]+)\]\((https:\/\/jbrowse\.org\/code\/jb2\/[^)]+)\)/.exec(line)
    const expect = /<!-- expect (\{.*\}) -->/.exec(line)
    if (link) {
      current = { name: link[1], url: link[2] }
      demos.push(current)
    }
    if (expect && current) {
      current.expect = JSON.parse(expect[1])
    }
  }
  return demos
}

if (values.bundle && !fs.existsSync(values.bundle)) {
  throw new Error(`no bundle at ${values.bundle}`)
}

const CANDIDATE_ESM_URL =
  'https://jbrowse.org/plugins/jbrowse-plugin-protein3d/candidate/dist/jbrowse-plugin-protein3d.esm.js'

function pointStoreAtCandidate(node) {
  if (Array.isArray(node)) {
    node.forEach(pointStoreAtCandidate)
  } else if (node && typeof node === 'object') {
    if (
      typeof node.esmUrl === 'string' &&
      node.esmUrl.includes('jbrowse-plugin-protein3d')
    ) {
      delete node.integrity
      node.esmUrl = CANDIDATE_ESM_URL
    }
    Object.values(node).forEach(pointStoreAtCandidate)
  }
}

// Same scoping as host-compat-probe.mjs: only the plugin's own assets are
// intercepted, answered from the local dist by path. A v5 host resolves the
// config's `storePlugin` through the store manifest, so the manifest's entry is
// pointed at the candidate.
async function serveCandidateBundle(page) {
  const dir = path.dirname(values.bundle)
  const client = await page.createCDPSession()
  await client.send('Fetch.enable', {
    patterns: [
      { urlPattern: '*jbrowse-plugin-protein3d*', requestStage: 'Request' },
      { urlPattern: '*plugin-store*plugins.json*', requestStage: 'Response' },
    ],
  })
  const served = { candidateEntry: 0 }
  client.on(
    'Fetch.requestPaused',
    async ({ requestId, request, responseHeaders }) => {
      if (responseHeaders) {
        try {
          const { body, base64Encoded } = await client.send(
            'Fetch.getResponseBody',
            { requestId },
          )
          const manifest = JSON.parse(
            base64Encoded ? Buffer.from(body, 'base64').toString() : body,
          )
          pointStoreAtCandidate(manifest)
          await client.send('Fetch.fulfillRequest', {
            requestId,
            responseCode: 200,
            responseHeaders: responseHeaders.filter(
              h => !/^content-(length|encoding)$/i.test(h.name),
            ),
            body: Buffer.from(JSON.stringify(manifest)).toString('base64'),
          })
        } catch {
          await client
            .send('Fetch.continueRequest', { requestId })
            .catch(() => {})
        }
        return
      }
      const { pathname } = new URL(request.url)
      const rel = pathname.split('/dist/').slice(1).join('/dist/')
      const local = path.join(dir, rel)
      const file = !rel.endsWith('.js')
        ? undefined
        : rel.includes('/')
          ? local
          : values.bundle
      if (file === undefined) {
        client.send('Fetch.continueRequest', { requestId }).catch(() => {})
      } else if (!fs.existsSync(file)) {
        client
          .send('Fetch.failRequest', { requestId, errorReason: 'Failed' })
          .catch(() => {})
      } else {
        const fulfilled = await client
          .send('Fetch.fulfillRequest', {
            requestId,
            responseCode: 200,
            responseHeaders: [
              { name: 'content-type', value: 'application/javascript' },
              { name: 'access-control-allow-origin', value: '*' },
            ],
            body: fs.readFileSync(file).toString('base64'),
          })
          .then(
            () => true,
            () => false,
          )
        if (fulfilled && file === values.bundle) {
          served.candidateEntry++
        }
      }
    },
  )
  return served
}

// SIFTS arrives after the view settles, and the fusion unmapping waits on it
function readView() {
  const w = /** @type {Record<string, any>} */ (window)
  const session = w.JBrowseSession
  const view = session?.views?.find(v => v.type === 'ProteinView')
  const structures = view?.structures ?? []
  if (
    structures.length === 0 ||
    structures.some(
      s =>
        !s.mappedEntity ||
        s.loading ||
        s.variantEffectsPending ||
        (s.pdbId &&
          s.uniProtMappings === undefined &&
          s.uniProtMappingsError === undefined),
    )
  ) {
    return undefined
  }
  return {
    superposed: view.superposedCount,
    structures: structures.map(s => ({
      chains: s.mappedEntity.chains,
      seqLength: s.mappedEntity.seq.length,
      seqIdsLength: s.mappedEntity.seqIds.length,
      authSeqIds: s.mappedEntity.authSeqIds,
      structureToTranscript:
        s.coordinateMapper?.maps.structureSeqToTranscriptSeqPosition,
      transcript: s.userProvidedTranscriptSequence,
      identity: s.alignmentQuality?.identity,
      aligned: s.alignmentQuality?.aligned,
      models: s.molstarStructures?.length,
      superposedBy: s.superposition?.method,
      selected: s.clickedStructureRanges,
      // what the view's color field placed; placedVariantEffects, which this
      // read until 2026-12, is gone, and the demos read 0 colored
      colored: s.placedValues?.byLabelSeqId.size ?? 0,
      nonZero: [...(s.placedValues?.byLabelSeqId.values() ?? [])].filter(
        v => typeof v === 'number' && v > 0,
      ).length,
    })),
  }
}

// The MsaView settles on its own clock: a built or indexed alignment loads
// after the structure has aligned.
function readMsa() {
  const w = /** @type {Record<string, any>} */ (window)
  const msa = w.JBrowseSession?.views?.find(v => v.type === 'MsaView')
  if (!msa) {
    return { missing: true }
  }
  if (!msa.error && !(msa.dataInitialized && msa.transcriptToMsaMap)) {
    return undefined
  }
  return {
    error: msa.error ? `${msa.error}` : undefined,
    rows: msa.numRows ?? 0,
    linked: !!msa.transcriptToMsaMap && !!msa.connectedViewId,
  }
}

function msaProblems(msa, expect) {
  if (!msa) {
    return ['the MsaView never loaded']
  }
  if (msa.missing) {
    return ['no MsaView in the session']
  }
  return [
    ...(msa.error ? [`MsaView error: ${msa.error}`] : []),
    ...(msa.rows < expect.minRows
      ? [`${msa.rows} alignment rows, under ${expect.minRows}`]
      : []),
    ...(msa.linked ? [] : ['the alignment is not mapped to the genome view']),
  ]
}

// The linkage aligns as the 1D view attaches, which can be before the launch
// opens its first track, so the view settles once both are in
function readAnnotationView() {
  const w = /** @type {Record<string, any>} */ (window)
  const views = w.JBrowseSession?.views ?? []
  const view = views.find(v => v.proteinLinkage)
  const map =
    view?.proteinLinkageCoordinates?.maps.transcriptSeqToStructureSeqPosition
  if (!view || !map || view.tracks.length === 0) {
    return undefined
  }
  const { uniprotId, connectedViewId } = view.proteinLinkage
  return {
    uniprotId,
    connected: views.some(v => v.id === connectedViewId),
    transcriptToEntry: map,
  }
}

function annotationProblems(view, expect) {
  const found = []
  if (view.uniprotId !== expect.uniprotId) {
    found.push(`1D view of ${view.uniprotId}, expected ${expect.uniprotId}`)
  }
  if (!view.connected) {
    found.push('the 1D view links to no genome view in the session')
  }
  if (expect.residue) {
    const { transcriptPos, entryPos } = expect.residue
    const got = view.transcriptToEntry[transcriptPos]
    if (got !== entryPos) {
      found.push(
        `transcript residue ${transcriptPos} maps to entry ${got}, expected ${entryPos}`,
      )
    }
  }
  return found
}

function superposedAtLeast(n) {
  const w = /** @type {Record<string, any>} */ (window)
  const session = w.JBrowseSession
  const view = session?.views?.find(v => v.type === 'ProteinView')
  return view?.superposedCount >= n
}

function transcriptPosOfAuth(state, auth) {
  const pos = state.authSeqIds?.indexOf(auth)
  return pos >= 0 ? state.structureToTranscript[pos] : undefined
}

function problems(state, expect) {
  const found = []
  if (state.seqLength !== state.seqIdsLength) {
    found.push(
      `sequence has ${state.seqLength} letters for ${state.seqIdsLength} positions`,
    )
  }
  if (expect.chain && !state.chains.includes(expect.chain)) {
    found.push(
      `mapped chain ${state.chains.join('/')}, expected ${expect.chain}`,
    )
  }
  if (
    expect.minIdentity !== undefined &&
    !(state.identity >= expect.minIdentity)
  ) {
    found.push(`identity ${state.identity} under ${expect.minIdentity}`)
  }
  if (
    expect.minAligned !== undefined &&
    !(state.aligned >= expect.minAligned)
  ) {
    found.push(`${state.aligned} aligned columns, under ${expect.minAligned}`)
  }
  if (expect.unmapped) {
    const [start, end] = expect.unmapped
    const mapped = Object.keys(state.structureToTranscript)
      .map(Number)
      .filter(p => p >= start && p < end)
    if (mapped.length > 0) {
      found.push(`${mapped.length} positions in [${start}, ${end}) still map`)
    }
  }
  if (expect.residue) {
    const got = transcriptPosOfAuth(state, expect.residue.auth)
    if (got !== expect.residue.transcriptPos) {
      found.push(
        `residue ${expect.residue.auth} maps to transcript ${got}, expected ${expect.residue.transcriptPos}`,
      )
    }
  }
  if (expect.selected) {
    const { auth, transcriptPos } = expect.selected
    const pos = state.authSeqIds?.indexOf(auth)
    const ranges = state.selected
    if (
      ranges.length !== 1 ||
      ranges[0].start !== pos ||
      ranges[0].end !== pos + 1
    ) {
      found.push(
        `selection ${JSON.stringify(ranges)}, expected residue ${auth} at position ${pos}`,
      )
    }
    const got = transcriptPosOfAuth(state, auth)
    if (got !== transcriptPos) {
      found.push(
        `selected residue ${auth} maps to transcript ${got}, expected ${transcriptPos}`,
      )
    }
  }
  if (
    expect.minColored !== undefined &&
    !(state.colored >= expect.minColored)
  ) {
    found.push(`${state.colored} residues colored, under ${expect.minColored}`)
  }
  if (
    expect.minNonZero !== undefined &&
    !(state.nonZero >= expect.minNonZero)
  ) {
    found.push(
      `${state.nonZero} residues above zero, under ${expect.minNonZero}`,
    )
  }
  if (expect.superposedBy && state.superposedBy !== expect.superposedBy) {
    found.push(
      `superposed by ${state.superposedBy}, expected ${expect.superposedBy}`,
    )
  }
  if (expect.models !== undefined && state.models !== expect.models) {
    found.push(`${state.models} Mol* structures, expected ${expect.models}`)
  }
  if (
    expect.noInteriorStop &&
    state.transcript.replace(/\*+$/, '').includes('*')
  ) {
    found.push('translation has an interior stop')
  }
  return found
}

function viewProblems(view, expect) {
  if (!expect) {
    return ['no <!-- expect {...} --> for this link']
  }
  const perStructure = expect.structures ?? [expect]
  const found = []
  if (view.structures.length !== perStructure.length) {
    found.push(
      `${view.structures.length} structures, expected ${perStructure.length}`,
    )
  }
  view.structures.forEach((state, i) => {
    const label = view.structures.length > 1 ? `structure ${i}: ` : ''
    found.push(
      ...problems(state, perStructure[i] ?? {}).map(p => `${label}${p}`),
    )
  })
  if (
    expect.superposed !== undefined &&
    !(view.superposed >= expect.superposed)
  ) {
    found.push(
      `superposition covered ${view.superposed}, expected ${expect.superposed}`,
    )
  }
  return found
}

function hostOf(url) {
  return /\/code\/jb2\/([^/]+)\//.exec(url)?.[1] ?? 'unknown'
}

const demos = parseDemos(fs.readFileSync(values.file, 'utf8'))
if (demos.length === 0) {
  throw new Error(`no demo links in ${values.file}`)
}
// EBI's proteins API answers a `HeadlessChrome` user agent with no response,
// which a 1D view's antigen and variation tracks read as a CORS failure; see
// test/setup.ts
const USER_AGENT =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36'
const browser = await puppeteer.launch({
  headless: true,
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    // Chrome 160 no longer falls back to software WebGL on a machine with no
    // GPU unless asked, and every Mol* canvas then fails to start
    '--enable-unsafe-swiftshader',
    `--user-agent=${USER_AGENT}`,
  ],
  defaultViewport: { width: 1400, height: 900 },
})
let failed = 0
let checked = 0
for (const demo of demos) {
  const host = hostOf(demo.url)
  if (host !== 'main') {
    console.log(`skip ${demo.name} (hosted on ${host})`)
    continue
  }
  checked++
  const page = await browser.newPage()
  const complaints = collectPageComplaints(page)
  const served = values.bundle ? await serveCandidateBundle(page) : undefined
  let found
  let view
  try {
    const requests = trackPageRequests(page, new URL('static/', demo.url).href)
    await page.goto(demo.url, {
      waitUntil: 'domcontentloaded',
      timeout: 60_000,
    })
    if (demo.expect?.annotation) {
      const handle = await page.waitForFunction(readAnnotationView, {
        timeout,
        polling: 500,
      })
      found = annotationProblems(
        await handle.jsonValue(),
        demo.expect.annotation,
      )
      // the tracks are still drawing, and what they log belongs to the demo
      await requests.idle(2000, 120_000)
    } else {
      const handle = await page.waitForFunction(readView, {
        timeout,
        polling: 500,
      })
      view = await handle.jsonValue()
      if (demo.expect?.superposed !== undefined) {
        view.superposed = await page
          .waitForFunction(
            superposedAtLeast,
            { timeout, polling: 500 },
            demo.expect.superposed,
          )
          .then(
            () => demo.expect.superposed,
            () => page.evaluate(readView).then(v => v?.superposed),
          )
        // how each structure was placed is known once the run has covered it
        view.structures =
          (await page.evaluate(readView))?.structures ?? view.structures
      }
      found = viewProblems(view, demo.expect)
      if (demo.expect?.msa) {
        const msa = await page
          .waitForFunction(readMsa, { timeout, polling: 500 })
          .then(
            h => h.jsonValue(),
            () => undefined,
          )
        found.push(...msaProblems(msa, demo.expect.msa))
      }
    }
  } catch (e) {
    const text = await page
      .evaluate(() => {
        const w = /** @type {Record<string, any>} */ (window)
        const session = w.JBrowseSession
        const view = session?.views?.find(v => v.type === 'ProteinView')
        const waiting = view?.structures?.map(s =>
          s.error
            ? `error: ${s.error}`
            : (s.loadingMessage ??
              (s.mappedEntity ? 'settled' : 'no mapped entity')),
        )
        return waiting
          ? `structures: ${waiting.join('; ')}`
          : `page: ${document.body.innerText.replace(/\s+/g, ' ').slice(0, 300)}`
      })
      .catch(() => '')
    found = [`did not settle: ${String(e).slice(0, 120)} | ${text}`]
  }
  if (served?.candidateEntry === 0) {
    found.push(
      `the host never fetched ${values.bundle}, so this checked some other build`,
    )
  }
  found.push(...[...new Set(complaints())].map(c => `the page said ${c}`))
  if (values.screenshots) {
    fs.mkdirSync(values.screenshots, { recursive: true })
    await page.screenshot({
      path: path.join(
        values.screenshots,
        `${demo.name.replace(/[^\w]+/g, '-').toLowerCase()}.png`,
      ),
    })
  }
  await page.close()
  if (found.length > 0) {
    failed++
  }
  const summary = view
    ? ` (${view.structures
        .map(
          s =>
            `${s.aligned} aligned, ${Math.round((s.identity ?? 0) * 100)}% identity`,
        )
        .join('; ')})`
    : ''
  console.log(
    `${found.length ? 'FAIL' : 'ok  '} ${demo.name}${summary}${found.length ? `\n     ${found.join('\n     ')}` : ''}`,
  )
}
await browser.close()
if (checked === 0) {
  console.error(`no demo in ${values.file} is hosted on main: nothing checked`)
}
process.exit(failed || checked === 0 ? 1 : 0)
