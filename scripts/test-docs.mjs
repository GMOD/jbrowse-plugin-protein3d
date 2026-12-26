// Smoke-tests the session-spec examples documented in docs/launching.md against a
// real browser, so the docs can't silently rot (e.g. an AlphaFold URL version
// bump, or a regression in the connectedView launch wiring).
//
// It loads four specs through the local dev app, 1, 3 and 4 as the page writes
// them, on the local config's tracks; the page elides the sequence and feature
// of the 2nd, so that one is spelled out here:
//   1. standalone ProteinView (structure streams + sequence extracted)
//   2. connected ProteinView + LinearGenomeView via the `connectedView` param
//      (genome<->protein mapping built, structure aligned, genome tracks render)
//   3. short form: uniprotId + transcriptId derive url/feature/sequence from
//      the connected track (no explicit url/feature/userProvidedTranscriptSeq)
//   4. short form with pdbId: same, against a real experimental entry (1TUP),
//      which additionally proves entity resolution — 1TUP's entities [0] and
//      [1] are DNA strands, so a working launch must map to entity [2]
//
// Usage:
//   pnpm test:docs                 # auto-starts `pnpm start` if :9000 is down
//   pnpm start & pnpm test:docs    # reuse an already-running dev server
//
// Exits non-zero if any assertion failed. Writes a screenshot of the
// connected view to test-screenshots/docs-connected.png on success.

import { readFileSync } from 'node:fs'

import puppeteer from 'puppeteer'

import { collectPageComplaints } from './browserConsole.mjs'
import {
  PAINTED_FEATURES,
  ensureServer,
  sleep,
  specUrl,
  stopServer,
} from './localApp.mjs'
import { saveStableScreenshot } from './pngSnapshot.mjs'

// --- docs/launching.md connected example data (TP53 / UniProt P04637) ------------
// P04637 canonical protein (translated from NM_000546.6); aligned to the
// AlphaFold structure to map genome positions onto residues.
const TP53_PROTEIN =
  'MEEPQSDPSVEPPLSQETFSDLWKLLPENNVLSPLPSQAMDDLMLSPDDIEQWFTEDPGPDEAPRMPEAAPPVAPAPAAPTPAAPAPAPSWPLSSSVPSQKTYQGSYGFRLGFLHSGTAKSVTCTYSPALNKMFCQLAKTCPVQLWVDSTPPPGTRVRAMAIYKQSQHMTEVVRRCPHHERCSDSDGLAPPQHLIRVEGNLRVEYLDDRNTFRHSVVVPYEPPEVGSDCTTIHYNYMCNSSCMGGMNRRPILTIITLEDSSGNLLGRNSFEVRVCACPGRDRRTEEENLRKKGEPHHELPPGSTKRALPNNTSSSPQPKKKPLDGEYFTLQIRGRERFEMFRELNEALELKDAQAGKEPGGSRAHSSHLKSKKGQSTSRHKKLMFKTEGPDSD'

// NM_000546.6 CDS in absolute hg38 coords (0-based half-open) [start, end, phase]
const TP53_CDS = [
  [7676520, 7676594, 0],
  [7676381, 7676403, 1],
  [7675993, 7676272, 0],
  [7675052, 7675236, 0],
  [7674858, 7674971, 2],
  [7674180, 7674290, 0],
  [7673700, 7673837, 1],
  [7673534, 7673608, 2],
  [7670608, 7670715, 0],
  [7669608, 7669690, 1],
]
const TP53_FEATURE = {
  uniqueId: 'NM_000546.6',
  refName: 'chr17',
  start: 7668420,
  end: 7687490,
  strand: -1,
  type: 'mRNA',
  name: 'TP53',
  subfeatures: TP53_CDS.map(([start, end, phase], i) => ({
    uniqueId: `tp53-cds-${i}`,
    refName: 'chr17',
    start,
    end,
    phase,
    type: 'CDS',
    strand: -1,
  })),
}

const STRUCTURE_URL =
  'https://alphafold.ebi.ac.uk/files/AF-P04637-F1-model_v6.cif'

const CONNECTED_VIEW = {
  assembly: 'hg38',
  loc: 'chr17:7,668,421-7,687,550',
  tracks: ['hg38-ncbiRefSeq', 'clinvar_ncbi_hg38'],
}

const documented = [
  ...readFileSync('docs/launching.md', 'utf8').matchAll(
    /&session=spec-(\{.*\})$/gm,
  ),
].map(([, spec]) => JSON.parse(spec).views[0])

/** The page's example taking exactly these arguments */
function documentedSpec(...keys) {
  const view = documented.find(
    ({ type, ...args }) =>
      type === 'ProteinView' &&
      Object.keys(args).toSorted().join() === keys.toSorted().join(),
  )
  if (!view) {
    throw new Error(
      `docs/launching.md has no ProteinView example of ${keys.join(', ')}`,
    )
  }
  return {
    views: [
      {
        ...view,
        ...(view.connectedView
          ? {
              height: 540,
              connectedView: {
                ...view.connectedView,
                tracks: CONNECTED_VIEW.tracks,
              },
            }
          : {}),
      },
    ],
  }
}

const standaloneSpec = documentedSpec('url')
const connectedSpec = {
  views: [
    {
      type: 'ProteinView',
      url: STRUCTURE_URL,
      height: 540,
      userProvidedTranscriptSequence: TP53_PROTEIN,
      feature: TP53_FEATURE,
      connectedView: CONNECTED_VIEW,
    },
  ],
}
// Short form: url/feature/sequence all derived from uniprotId + transcriptId,
// resolved out of the hg38-ncbiRefSeq track at `loc`.
const shortSpec = documentedSpec('uniprotId', 'transcriptId', 'connectedView')
// Short form against an experimental structure. 1TUP is p53's core domain bound
// to DNA: entity [0] and [1] are the DNA strands and the protein is entity [2],
// so this only maps correctly if chooseMappedEntity resolves the chain by
// alignment rather than taking entity [0].
const pdbShortSpec = documentedSpec('pdbId', 'transcriptId', 'connectedView')

// --- tiny harness -----------------------------------------------------------
const failures = []
const check = (name, ok, detail) => {
  console.log(
    `${ok ? 'PASS' : 'FAIL'}  ${name}${ok || !detail ? '' : ` — ${detail}`}`,
  )
  if (!ok) failures.push(name)
}
const checkQuiet = (leg, complaints) => {
  check(
    `${leg}: the page logged nothing at warn or error`,
    complaints.length === 0,
    [...new Set(complaints)].slice(0, 3).join(' / '),
  )
}
// --- run --------------------------------------------------------------------
let browser
try {
  await ensureServer()
  browser = await puppeteer.launch({
    headless: true,
    // see check-demos.mjs: Chrome 160 needs software WebGL asked for
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--enable-unsafe-swiftshader',
    ],
  })

  // 1. standalone structure
  {
    const page = await browser.newPage()
    await page.setViewport({ width: 1100, height: 800 })
    const complaints = collectPageComplaints(page)
    await page.goto(specUrl(standaloneSpec), {
      waitUntil: 'networkidle2',
      timeout: 90_000,
    })
    let state
    for (let i = 0; i < 40; i++) {
      await sleep(3000)
      state = await page.evaluate(() => {
        const s = window.JBrowseSession
        const st = s?.views?.find(v => v.type === 'ProteinView')
          ?.structures?.[0]
        return { seqLen: st?.entities?.[0]?.seq.length ?? 0 }
      })
      if (state.seqLen > 0) break
    }
    check(
      'standalone: structure sequence extracted',
      state.seqLen > 300,
      `seqLen=${state.seqLen}`,
    )
    checkQuiet('standalone', complaints())
    await page.close()
  }

  // 2. connected genome + protein via connectedView
  {
    const page = await browser.newPage()
    await page.setViewport({
      width: 1280,
      height: 1400,
      deviceScaleFactor: 1.5,
    })
    const complaints = collectPageComplaints(page)
    await page.goto(specUrl(connectedSpec), {
      waitUntil: 'networkidle2',
      timeout: 90_000,
    })
    let state
    for (let i = 0; i < 50; i++) {
      await sleep(3000)
      state = await page.evaluate(PAINTED => {
        const s = window.JBrowseSession
        const lgv = s?.views?.find(v => v.type === 'LinearGenomeView')
        const pv = s?.views?.find(v => v.type === 'ProteinView')
        const st = pv?.structures?.[0]
        return {
          createdLgv: !!lgv,
          wired: !!lgv && st?.connectedViewId === lgv?.id,
          g2pCount: st?.genomeToTranscriptSeqMapping
            ? Object.keys(st.genomeToTranscriptSeqMapping.g2p).length
            : 0,
          hasAlignment: !!st?.pairwiseAlignment,
          seqLen: st?.entities?.[0]?.seq.length ?? 0,
          painted: document.querySelectorAll(PAINTED).length,
        }
      }, PAINTED_FEATURES)
      if (state.wired && state.hasAlignment && state.painted > 0) break
    }
    check('connected: connectedView created an LGV', state.createdLgv)
    check('connected: structure connectedViewId wired to that LGV', state.wired)
    check(
      'connected: genome->protein mapping built',
      state.g2pCount === 1182,
      `g2p=${state.g2pCount}`,
    )
    check(
      'connected: structure aligned to transcript',
      state.hasAlignment && state.seqLen === 393,
      `seqLen=${state.seqLen}`,
    )
    check(
      'connected: genome tracks painted',
      state.painted > 0,
      `painted=${state.painted}`,
    )
    checkQuiet('connected', complaints())

    saveStableScreenshot(
      await page.screenshot(),
      'test-screenshots/docs-connected.png',
    )
    await page.close()
  }

  // 3. short form: uniprotId + transcriptId derive everything from the track
  {
    const page = await browser.newPage()
    await page.setViewport({
      width: 1280,
      height: 1400,
      deviceScaleFactor: 1.5,
    })
    const complaints = collectPageComplaints(page)
    await page.goto(specUrl(shortSpec), {
      waitUntil: 'networkidle2',
      timeout: 90_000,
    })
    let state
    for (let i = 0; i < 50; i++) {
      await sleep(3000)
      state = await page.evaluate(PAINTED => {
        const s = window.JBrowseSession
        const lgv = s?.views?.find(v => v.type === 'LinearGenomeView')
        const pv = s?.views?.find(v => v.type === 'ProteinView')
        const st = pv?.structures?.[0]
        return {
          wired: !!lgv && st?.connectedViewId === lgv?.id,
          // url derived from uniprotId
          derivedUrl: st?.url,
          // feature + sequence resolved from the track, not the spec
          g2pCount: st?.genomeToTranscriptSeqMapping
            ? Object.keys(st.genomeToTranscriptSeqMapping.g2p).length
            : 0,
          hasAlignment: !!st?.pairwiseAlignment,
          seqLen: st?.entities?.[0]?.seq.length ?? 0,
          // protein translated from the track's CDS (stop codon stripped)
          resolvedProtein: (
            st?.userProvidedTranscriptSequence ?? ''
          ).replaceAll('*', ''),
          painted: document.querySelectorAll(PAINTED).length,
        }
      }, PAINTED_FEATURES)
      if (state.wired && state.hasAlignment && state.painted > 0) break
    }
    check(
      'short: url derived from uniprotId',
      state.derivedUrl === STRUCTURE_URL,
      `url=${state.derivedUrl}`,
    )
    check('short: structure connectedViewId wired to the LGV', state.wired)
    check(
      'short: transcript resolved from track (genome->protein mapping built)',
      // 393 codons and the stop, as in the connected case: ncbiRefSeq's GFF3
      // ends its CDS on the stop codon, like the hand-built TP53_FEATURE
      state.g2pCount === 1182,
      `g2p=${state.g2pCount}`,
    )
    check(
      'short: structure aligned to translated transcript',
      state.hasAlignment && state.seqLen === 393,
      `seqLen=${state.seqLen}`,
    )
    // Proves the resolved transcript is genuinely correct, not just 393 long:
    // the protein translated from the track's CDS must equal the canonical
    // P04637 sequence used in the explicit connected case above.
    check(
      'short: translated protein matches canonical P04637',
      state.resolvedProtein === TP53_PROTEIN,
      `len=${state.resolvedProtein.length}`,
    )
    checkQuiet('short', complaints())

    saveStableScreenshot(
      await page.screenshot(),
      'test-screenshots/docs-short.png',
    )
    await page.close()
  }

  // 4. short form with pdbId: a real experimental entry, protein not entity [0]
  {
    const page = await browser.newPage()
    await page.setViewport({
      width: 1280,
      height: 1400,
      deviceScaleFactor: 1.5,
    })
    const complaints = collectPageComplaints(page)
    await page.goto(specUrl(pdbShortSpec), {
      waitUntil: 'networkidle2',
      timeout: 90_000,
    })
    let state
    for (let i = 0; i < 50; i++) {
      await sleep(3000)
      state = await page.evaluate(PAINTED => {
        const s = window.JBrowseSession
        const lgv = s?.views?.find(v => v.type === 'LinearGenomeView')
        const pv = s?.views?.find(v => v.type === 'ProteinView')
        const st = pv?.structures?.[0]
        return {
          wired: !!lgv && st?.connectedViewId === lgv?.id,
          derivedUrl: st?.url,
          entityCount: st?.entities?.length ?? 0,
          mappedEntityIndex: st?.entities?.findIndex(
            e => e.entityId === st.mappedEntity?.entityId,
          ),
          mappedSeqLen: st?.mappedStructureSeq?.length ?? 0,
          hasAlignment: !!st?.pairwiseAlignment,
          painted: document.querySelectorAll(PAINTED).length,
        }
      }, PAINTED_FEATURES)
      if (state.wired && state.hasAlignment && state.painted > 0) break
    }
    check(
      'pdb: url derived from pdbId',
      state.derivedUrl === 'https://files.rcsb.org/download/1TUP.cif',
      `url=${state.derivedUrl}`,
    )
    check('pdb: structure connectedViewId wired to the LGV', state.wired)
    check(
      'pdb: all three polymer entities loaded',
      state.entityCount === 3,
      `entities=${state.entityCount}`,
    )
    // The whole point of the example: entities [0] and [1] are DNA, so mapping
    // to anything but [2] means the protein was aligned against a DNA strand.
    check(
      'pdb: transcript resolved to the protein entity, not a DNA strand',
      state.mappedEntityIndex === 2,
      `mappedEntityIndex=${state.mappedEntityIndex}`,
    )
    check(
      'pdb: aligned against the p53 core domain (219 residues)',
      state.hasAlignment && state.mappedSeqLen === 219,
      `mappedSeqLen=${state.mappedSeqLen}`,
    )
    checkQuiet('pdb', complaints())

    saveStableScreenshot(
      await page.screenshot(),
      'test-screenshots/docs-pdb-short.png',
    )
    await page.close()
  }
} finally {
  await browser?.close()
  stopServer()
}

if (failures.length) {
  console.error(
    `\n${failures.length} doc check(s) failed: ${failures.join(', ')}`,
  )
  process.exit(1)
}
console.log('\nAll doc checks passed.')
process.exit(0)
