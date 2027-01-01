## [5.12.1](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v5.12.0...v5.12.1) (2027-01-01)

### Bug Fixes

- Two structures on different transcripts superpose by the residues their translations align, and two loosely linked domains lie on one of them ([5e4d01d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5e4d01d0133055fe0e39c4d148778cecf18a3957))

## [5.12.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v5.11.1...v5.12.0) (2026-12-31)

### Chores

- Take @jbrowse/autogen 2.0.3, which reads an overridden member's default from the later model ([1adcbb6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1adcbb6ac89c6c04082b5e571a602060e0bba16a))

### Features

- JBrowse 5.0.0-rc.4 and mobx-state-tree 7, and an alignment superseded while it waits for the worker is dropped there ([6b2b0f4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6b2b0f47ce7b58c47366a763a333e1230cfad3d6))

## [5.11.1](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v5.11.0...v5.11.1) (2026-12-29)

### Bug Fixes

- A gene whose own Ensembl id is its only identifier is searched in UniProt, and a Dbxref id without its version ([53c2b45](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/53c2b4529ade13d770a8c002f8f3c494968ead07))
- An AlphaFold model of one chain is not labelled a complex, as a P0DTD1 cleavage product's was ([5ab7229](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5ab722928eadce761981c0faf2cb3be523905727))
- A PDB id typed in its extended form is the entry the list already has, not a second row ([2096cce](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2096cce963dfdbc7e31441e3a19d0226956269b6))
- P2s_mapper 3.10.0, which retries a rate-limited lookup, finds an entry by its extended PDB id and names unreviewed UniProt entries ([0c9119e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0c9119e68c63d745095399f1bd186c940b48999a))

### Chores

- Take @gmod/tabix 3.13.4 ([65e9ed8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/65e9ed8e69a81c7a198bfb0222e46c19e21429dc))

### Other Changes

- CLAUDE.md names the rules the plugin repos share, now in jbrowse-plugin-list ([4b9e165](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4b9e165957381a242af79d6a367e6d3e247264dc))

## [5.11.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v5.10.1...v5.11.0) (2026-12-27)

### Bug Fixes

- Structures opened together take their chain colors in the view's order, where the first file to download took the first colors and the same view opened in different ones ([23fccd1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/23fccd12ee07d7058563fe52df8f50796c46b9ab))
- Foldseek's results leave out the probability column when the server gave none, where a 99% identical hit read 0.0% ([d198183](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d19818368441afa8c77a09cb42aa14cb5c656a2c))
- An alignment column beside a ribosomal slip on the minus strand lights its own residue, where it lit the next one, and a highlight or an alignment's domain ending at a slip leaves the residue past it alone ([18d853a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/18d853a3b9901ac0fd3df5c374cd941426f87b94))

### Chores

- The hidden-structure screenshot shows chain colors in the view's order ([fc78733](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/fc787332e38947640fc06dd333c026251e940850))

### Documentation

- Msaview's hover reads its own genome now; its column marks and clicks do not ([ab0407d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ab0407df52565e55f6a9442d63b8b2c0c4f3722f))

### Features

- A gene with no structures listed links to the search by its protein sequence, which finds a sea turtle's SOD1 where UniProt's ids and names do not ([4a5fd5a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4a5fd5a83e3dfd877822f819c38fc7166175cf37))
- A scrub jay, alligator or other gene whose UniProt entry is unreviewed and cites no RefSeq transcript finds its structure by name, through p2s_mapper 3.9.0 ([be3b20a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/be3b20a15077611a3540b0c48fcf387401867ddc))

## [5.10.1](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v5.10.0...v5.10.1) (2026-12-27)

### Bug Fixes

- An ordinal color scale over pLDDT names each value a model carries, where it painted the model grey under a key reading no value ([ecce097](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ecce097d3ee760a40e49b0ff34f95989edc8cb37))
- A launch warns when a structure's own transcript cannot be translated and its structure is aligned to the launch's sequence, where another transcript's protein mapped to the wrong codons in silence ([3ab75aa](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3ab75aa12dd827dba84fbe7c0c8fca5281509c70))

### Refactoring

- A saved mark's color, legend or label that is no text is dropped without a banner line, since no release wrote one ([dc240ca](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/dc240cacabdd8ad4b2041d72f431bbce8f32d4d2))

## [5.10.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v5.9.0...v5.10.0) (2026-12-26)

### Bug Fixes

- A partial crystal opens on the MANE transcript when several isoforms hold all of it, where the longest won and MET's Y1003 on 3BUX read Y1022 ([65078ab](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/65078ab83e16fff2a599a5b51d108cf780b8d005))
- A highlight's label goes to a copy inside the canvas, where a close-up of one p53 on DNA labelled another copy above its top edge ([b229ddb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b229ddb9c0459f066ea15cd6953c653bee344798))
- A view opened with a saved camera keeps the rotation a reader gave it when they pick another chain, add a structure or undo either, where each put the saved camera back; an added structure larger than the first is still drawn whole ([44084bb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/44084bb74a277be1439272acd20cbde9081bf11e))
- Residues past a fluorescent protein's chromophore, or a stretch RCSB's alignment misplaced, map to the UniProt residue they are, through p2s_mapper 3.8.0 ([df75db5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/df75db5d978557c9361bf1ae281d99d00cea63bf))
- A view whose saved camera is cleared or replaced as its structures settle no longer keeps the old clipping, asking again for the camera in place turns the view back to it, fog returns after a camera with a radius, and highlight labels stay on their residues with Mol*'s panels open ([e879da2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e879da2035e01b301e7299e435298645a2fe1426))
- A highlight's label points at its residue in an assembly that repeats a chain by symmetry, where it pointed midway between the copies, empty space on R273H's p53 ([5ed1036](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5ed1036468c5de6131f53fde4774a9456ef5639b))

### Chores

- The spell check allows Mol*'s commited ([40c49dd](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/40c49dde685408388d240a4f76918bbf04bc1d04))

### Documentation

- Drop the leftovers p2s_mapper 3.8.0 fixed and g2p_mapper settled, and the ggprotein3d proposal, a package since 2026-12-20 ([8e2d3f0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8e2d3f0adc5f9f4428cfaea65ed69ea233c1ef04))
- Two leftovers of the saved camera fix ([6604e9c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6604e9cc41d546522abb105ecac455c5cb2e64a2))

## [5.9.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v5.8.0...v5.9.0) (2026-12-26)

### Bug Fixes

- SARS-CoV-2's P0DTD1 opens its longest AlphaFold model, the polymerase, and the launch dialog's row says which residues it covers, where it opened whichever product the listing put first, 126 residues, as the full-length protein ([9edc4d6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9edc4d62c00c918f7d0970dde62bd2704d9f3f0b))

## [5.8.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v5.7.0...v5.8.0) (2026-12-26)

### Bug Fixes

- The ProteinView schemas take a transcript's subfeature with no refName, as the view does, where they refused every session the protein browser writes ([72e835a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/72e835a805a00875f39d92f68ae0eedb57fe9f32))
- The 1D view of a protein that is not human opens without an AlphaMissense track, where it opened one on a url that answers 404, and an isoform's or a fragment's pLDDT is never drawn on the entry; both files come from AlphaFold DB's own listing of the entry ([c09a2c2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c09a2c286f6433a29a3fc3424243e8cd2f2cfbee))
- A launch's transcriptId opens the transcript of exactly that id where the gene has one, where TAIR's AT1G01020.2 opened AT1G01020.1, the first isoform of the id without its version; and the lookup reads a transcript's ids as a dataset's mapping does ([92e0834](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/92e083494cf698fc3fe41a909404b89b115cb2d9))
- A launch's gene takes a locus tag or a synonym the search index holds, where Rv1908c on the M. tuberculosis hub was found by the search and refused as no gene of that name; and a fly's Dl opens Delta, where the index's first answer in either case opened dorsal ([25b6110](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/25b6110933b64e36879adc724b167769f5c1b824))
- A launch's feature written without its protein sequence is translated, as the schema says, where the structure opened aligned to nothing; and an entry of structures with a feature of its own is aligned to that feature's protein, where it took the launch's ([993d1a9](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/993d1a94b21498c8e0a1f8d40d200cb28a84ec47))
- View.launchSpec() of a view colored by alignmentDomain whose alignment sites mark was taken off re-opens without the mark, where the launch added it back ([5126937](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5126937d3aeffc594d643cafe5041650a58497f2))
- A saved mark or distance whose color, legend or label is of a kind no release wrote is refused by name in the view's banner, where it was dropped and the mark drew in the default color ([e38bc29](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e38bc2984c504ef3de41db56d203bdbee8a56176))
- With Zoom to base level off, a click on a residue takes a genome view that shows another chromosome to the residue's codon at the scale it has, where the click did nothing ([5fdfcd8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5fdfcd85b2a590a4fdd64abdf2838f3d1977be53))
- A right-click on a polyprotein's cleavage product, which is all the genome view draws of SARS-CoV-2's ORF1ab, offers Launch > Protein view... and opens on the polyprotein that holds it, where the menu had no such row ([3cd0914](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3cd091409a4f585f598558a8183cb128ac4cd236))
- A launch by gene name whose UniProt search partly failed and named no entry says how many searches did not answer, where it said no single entry was found ([426d354](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/426d354c79ea137b9d76133d17af15e8f898a06e))
- A launch naming a gene and a transcriptId that does not translate fails with an error naming the transcript, as one looked up by locus does, where it opened another isoform of the gene without a word ([84ab187](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/84ab18701a9354ed4ee73a0d7299de703904f070))
- A transcript picked by hand in the launch dialog gives way to the best match when another UniProt entry's AlphaFold model takes the first row, where it stayed picked for the new protein ([fb2b249](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/fb2b2494347a068d7eead546a0ae53174fa47ba2))
- The launch dialog says a taxon id it cannot read is not used, where it said every species was searched while the assembly's own taxon was ([3a3b4e5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3a3b4e59adb197cfe9c592ce8ed8c858d1bc6178))
- Picking one identifier in the launch dialog's UniProt chooser searches that one alone, where the gene's own id was searched beside it and picking the gene name listed the id's entries ([c97ee38](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c97ee389065add4ff6860a2b81ac500dc090eb74))
- The 1D view of an accession UniProt merged into another opens the entry it is now, where Q15086 opened a view that looked for a sequence of that name and failed ([4505a33](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4505a338727fbdf26e6c839d5f279d0a63e8e03a))
- A highlight's label on a superposed structure points at its residue, where it hung at the place the structure's own file gives it, off the residue's spheres, and turned the opening camera there ([f443f53](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f443f5337ea4d66f6bcf77fad550daf8cdb76059))
- The ready marker waits for a distance, a session highlight, a hidden or shown structure and the figure style, where a capture straight after applyFigure({ distances }) could miss the line; every drawing runs through one door that counts it and reports its failure ([8620d83](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8620d837ac72d0c423963a57c8a270ee1cb8867b))
- Removing the one structure that loaded, beside one that failed, takes its distance notice and the color key with it, where both stayed over an empty view ([380d70d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/380d70d106e0a94a6f7645746241c189b2669b50))
- Hiding a structure hides its distances and the text written at its sites, where both stayed on the canvas in empty space ([3da6677](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3da66775e6bd7e0ae04b057f2917759e89c416da))
- A labelled highlight on an NMR ensemble writes one label, beside the first model, where each of twenty models wrote its own over the last ([fdf96e8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/fdf96e80093cf257fe1f0c5027056e83ed704839))
- A peptide and a chain full of gaps draw the surface a session asks for, where nothing drew and nothing said so; a preset's component is known by the tag Mol* gives it, so the plugin's own tag and label for a narrowed one go ([56b6f98](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/56b6f987d3d3eb859a2d6862dbb271c17c09fa37))
- A labelled highlight fades the cartoon and never the surface, where a surface drawn first took a see-through hole and one drawn after stayed whole, as the KRAS G12C and TP53 Y220C figures show it ([7a88fea](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7a88fea7beb462f8036b6f366485c9dc29b675cd))
- The exon color deals every exon of the longest transcript in the view, where a second transcript's exons past the first one's count painted grey and were left out of the key ([6c8c6b4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6c8c6b4351e40fcaeb2d000721332023d38b842f))
- A B-factor ramp, the chain key and the residue ramp read the residues drawn, where waters and chains a filter leaves out stretched the ramp and added rows; and an ordinal scale over a field of numbers read off the structure, on the view or a mark, names each number where it painted grey ([82ffe16](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/82ffe1606f72860ff6649f1d24299ed400d8c48c))
- A filter that passes nothing is refused where its bounds meet at a number they leave out, its noneOf lists what its equal or oneOf asks for, or a residue's equal lies outside its bounds, which drew nothing in silence; and a name a closed field never holds is one check in the predicate grammar, with one message ([be3f9df](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/be3f9df71e24680e62dcd20d896d045107f94143))
- A saved camera holds beside initialResidues or initialTranscriptResidues, where the residues the spec selects took the camera a moment after it was set ([27fb6c4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/27fb6c4ddda1043cf04b9dd18b79be1b9241f49c))
- A chain picked while a structure's first alignment runs survives moving or reopening the view, which chose a chain over it ([07cdc5a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/07cdc5a36a11eccdeb52dc78a84b43fbbd63101b))
- A saved session whose filter contradicts itself, its bounds meeting at a number they leave out or its noneOf listing its equal, keeps its camera, marks, color and filters and names the filter in a banner line, where the whole figure was dropped; a fresh one is still refused, and a value of the wrong kind on a closed field gets one message, not two ([e5b4224](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e5b4224417672a00aae5821be7068b8acc4e18c5))
- A structure added after the last one was removed opens with no color key until it is painted, where the removed structure's rows stood over it ([07a6bd0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/07a6bd0e0c260278f0b550477208aab30dbcce21))
- The exon key is titled by the transcript its rows count, the longest, where the first structure's decided between Exon and Coding exon ([86adbc2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/86adbc2867f3259482ea660e9d458b246a58c714))
- A B-factor or residue ramp whose filter leaves nothing drawn keeps the structure's own domain in the key, where it read 0 to 1 ([9e5141d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9e5141d3d394ee1823e224757f5ea0e8eea55f79))
- A structure removed before the highlights redraw leaves no label entry behind ([134361a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/134361a382de18e5fc017f3c01a73a2d22ca6a5c))
- A click that takes the genome view to another chromosome with Zoom to base level off keeps a reversed view reversed ([6da36ed](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6da36ede130d3a39844a6858dd9a7e3d4bdd0af3))
- A launch's transcriptId takes a cleavage product's accession again, so YP_009725307.1 finds ORF1ab, and only a number after the last dot is a version, so Glyma.01G000300 is not answered by Glyma.01G000200 ([b4abe66](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b4abe6628f35be07551b1d7f78ae0e0dea5d402d))
- The 1D view takes its pLDDT from the model of the whole entry, where P0DTD1's came from the first product listed under it, residues 1368-1493 drawn from residue 1 ([19e1d7f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/19e1d7f0c844790f325f289f0c6c8f1df97d2d40))
- A 1D view spec asks UniProt before it opens the genome view, so an outage adds and removes no view ([df77478](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/df774783bfcc5409d9b20899201b016ff583f336))
- A saved mark or distance whose color, legend or label is no text opens without that member and the banner says so, where the view opened without its whole color, filters and figure ([cd8a526](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/cd8a5265047d66030e9ffd5f8ecafe1e96e0227d))
- A launch translates a structure's transcript on the assembly of the structure's own genome view before the launch's, and one it cannot translate takes the launch's sequence or opens unmapped with a warning, where a mouse transcript was read off hg38 and a session of several assemblies refused the launch ([c523d0d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c523d0de9e154674961a737d2b5918e484ea2e83))
- A launch's gene is looked for by its own name under every search hit before a synonym is read, as written before in another case, and a synonym opens a gene only where it means one, where MLL2 opened KMT2D though KMT2B has it too and HLA-H, a pseudogene, opened HFE ([6dbad70](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6dbad708b3615a3a61e44d7aa3cad2b65df64789))

### Chores

- The npm package leaves out the unit tests and src/test_data, 1 MB of its 2.4 MB of source ([12ed989](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/12ed9891595ec1ea51a78aa18b2b624cbb5a6e26))

### Documentation

- A fixed camera is applied again whenever the structures settle, and why applying it once is not a small change ([f04d8d0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f04d8d0c14616af5774eba0c131dbae606ff1648))
- File the launch dialog reading a fragment's model as the whole protein ([1a7c826](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1a7c826a5f248e7a81d311cff1f88708fea175a3))
- Format ([e430079](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e4300794e34f5a3906b0a9d01394d80f64a83779))

### Refactoring

- One uniProtEntry strips an isoform's suffix from an accession, where five places spelled the pattern out ([0408712](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0408712a24f6b97b5e173369bcbf1da54083de5c))
- Painting the view and turning the camera to its highlights are makeViewPainter, makeHighlightDrawer and makeResetTurner, each over the few members it reads and tested by itself, as the loader and the superposer are ([502673a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/502673a48bae84d17c778a11c6a8fc4d8c1195b9))
- A drawn structure always says whether it is shown and whether its labels are written, as the view always does ([5d73a50](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5d73a5020df28a0b36446b76adb4ea06c9fccdc1))

### Tests

- Pnpm test:docs opens the session specs docs/launching.md holds rather than copies of them, and a unit test checks every spec link on the page launches without a warning ([a4b2f06](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a4b2f0620296c64a9d82fe5e30b7f63a950635e4))
- The ready marker's wait for a visibility change is held apart from the distances and marks that sync beside it, where it passed with the change uncounted ([f031c72](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f031c723dc93fda29101f3cecde106b271ffc7a4))
- The alignment domain picture waits 15 s for its view, as the lifecycle tests do, where a busy machine ran past the default second ([fb473ae](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/fb473ae91fc171498f051365955310b1eca32f62))
- Pnpm test:docs spells its specs out again; the unit test over every spec link in docs/launching.md is what reads the page ([793f598](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/793f5986ada7937476e0e417d76b02741adb0b54))

## [5.7.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v5.6.0...v5.7.0) (2026-12-24)

### Bug Fixes

- A color's key names chains of one name and one color once, where a duplex's strands read "DNA, DNA" ([6e15aac](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6e15aac8667ba071e474c56617110ac560b9a1e8))
- A transcript whose CDS rows each have an ID of their own stays one protein where two of them share the bases of a ribosomal slip or one is listed twice, where each row was offered as a protein; and a protein_id of two values counts as one ([63ead57](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/63ead5741b915810248353df1e735b9c76ddbd1f))
- Isoforms that share whole exons stay apart where the file gives an ID to each, and only rows that each have an ID of their own are read as one protein's slip or a row listed twice ([7d6da7b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7d6da7bd79dfa2b03d89b30acc9a6e4e6fe253ba))

### Features

- A lookup of a session's values takes them by site, A:248, so each copy of a protein, DNA, a partner or a ligand has values of its own, for the color, a filter and marks ([173b91e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/173b91ea88d21ab43532d6d46cfe411cfe443feb))

## [5.6.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v5.5.0...v5.6.0) (2026-12-22)

### Bug Fixes

- A structure's chains or filter leaves each ligand, ion and sugar drawn once and in its own style, and keeps the sticks of modified residues and of residues bonded to a ligand, where every one of Mol*'s hetero components was widened to all of them: 4HHB drew its haem twice and lost the histidines that hold it, 1ATP lost its phosphorylated residues ([ce65b22](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ce65b22c731a7914c132b4242f39ec228380a91e))
- A structure that is slow to download delays itself alone, where the request ran in the plugin's lane and a stalled server froze every recolor, highlight, hide and removal of the structures already open, and several structures downloaded one after another ([155d374](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/155d3745e5f03e58706b2a5f467fdee42cc4bfc2))
- A launch's initialTranscriptResidues are lit once a failed load is retried, where the failure resolved them to nothing and spent the seed ([a0ef2df](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a0ef2dfb063ea2628a191f65fa947141ebb03ee8))
- Undoing a change to a protein view leaves one copy of each structure, where an undo rebuilds the structures and the ones it replaced stayed drawn, ignoring every later color; the loader takes out of Mol* whatever leaves the view, by hand or by undo. An assembly picked while the file loads opens, where the view said Loading for ever ([115c749](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/115c749c93dedd1bb0f3cbd601c2e67cd412e5af))
- A second 3D view of the same genome view joins the first's cell beside it, as a second 1D view does, where every launch split the genome view's cell again ([f7d704e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f7d704eaab143c29f9af94f87d9ba3558076b12b))
- A session highlight of any size costs what the transcript under it does, where one of a whole chromosome was walked base by base and froze the page for seconds; and a hidden structure's highlight labels hide with it ([f08595c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f08595ccaf800129c86f75ecf2b53b4bff6aa005))
- A disulfide bond or cross-link in the feature tracks lights and selects its two residues, where it took every residue between them, 122 for one bond of a chain ([f850cb3](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f850cb351ecad89730845414c3a2f50160c1765b))
- A gene coding for several proteins lists each as a transcript of its own, and one the ribosome slips in keeps its frame past the slip: hovering SARS-CoV-2's ORF1ab over its protease lit nothing, HIV's gag-pol mapped wrong from the slip on, and nine genes of E. coli K-12 ran their proteins together. A CDS with no gene above it, as Prokka writes, launches a protein view ([04640ba](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/04640bacf1d64532463b9e4f9ac197ab0778b3bd))

### Documentation

- A worktree takes its own pnpm install, since a pnpm script run through a symlinked node_modules repoints the main checkout's packages into the worktree ([29fdc5c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/29fdc5cc40559e081ae19b46a9a0222c7c3ef24f))
- File what the audit found and did not fix ([b3730c4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b3730c43c7929d108965fb6ce7f1d2c92f412ba0))

### Features

- TranscriptId takes a protein's accession, the only name a bacterial or viral gene has for what it codes for; demos of the SARS-CoV-2 polymerase and HIV-1 reverse transcriptase, both past a ribosomal slip ([672e1e5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/672e1e58da49dcf9467e92f525fe0404ee2f3a5f))

## [5.5.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v5.4.0...v5.5.0) (2026-12-21)

### Documentation

- Regenerate the ProteinStructure model reference for residueLabel and residueInserted ([afb1787](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/afb17874f53d5da314917bd0614ed394bd7c8b10))

### Features

- Show and go to residues by insertion code, 100A apart from 100, through p2s_mapper 3.6.0 ([4b9556d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4b9556d8e95528e89908946cb8e3ca730d59ce83))

## [5.4.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v5.3.0...v5.4.0) (2026-12-20)

### Bug Fixes

- The launch dialog's tabs size to its paper as well as the window, through a flex column from the paper down to the open tab, so Launch and the footer stay in view in a paper shorter than the window less 180px, as the docs video harness's padded dialog container leaves it; the structure list gives up height before the UniProt chooser does, the window bound stays as the fallback for a host whose dialog wrapper the column misses, the Foldseek and file tabs keep their actions in view the same way, and a failed Foldseek search's error box keeps its height ([7ea43f8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7ea43f884e88aa221a67f046f3e79f8cf23fab06))
- A Foldseek search on the default databases returns hits again, through p2s_mapper 3.4.0, which names AlphaFold DB's Swiss-Prot and Proteome databases afdb_swissprot and afdb_proteome as search.foldseek.com now does, where it refused afdb-swissprot with HTTP 400 "selected databases are not valid" and every default search failed ([f2173c5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f2173c552c83d6ddc14c396740bdc4313d957cb9))

### Tests

- The e2e dialog leg pads the dialog container as the docs video harness does and checks Launch is what a click on its centre lands on, since puppeteer's click() scrolls the paper first and passed with Launch below its fold ([c1a679f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c1a679fb95f0849fce1ef33f3e71d5a13d7aa980))

## [5.3.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v5.2.0...v5.3.0) (2026-12-19)

### Bug Fixes

- The launch dialog's "Open beside the genome view" box applies to the 1D annotation launch as it does to the 3D one, where the 1D view was always added below; the Foldseek menu and the extension point pass nothing and still add it below ([0ced452](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0ced452c0ccb9708090668f11c54ea76f81f4688))
- The side-by-side helpers take the session as an object and check for the moves and workspaces they call, so the 1D annotation launch no longer casts its narrower session to AbstractSessionModel ([be3aca9](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/be3aca9acde4377703df267622e9d1188a44e36e))
- A second 1D view of the same genome view joins the first's cell beside it, where every launch from the genome view's menu split the genome view's cell again, genome | iso2 | iso1 at 0.25/0.25/0.5 ([4bc5a8f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4bc5a8fd922efe6e19bc4027ae973c761dd68ffa))
- The Foldseek tab's 1D launch follows the stored "Open beside the genome view" preference, read when it is clicked, as its 3D launch does, where it always stacked ([c0fad3e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c0fad3ebec63885f83f65a704d5efa707e23d0bd))
- The dialog's sideBySide box reaching its 1D launch is pinned, by a unit test of the actions and by the e2e 1D leg reading the 1D view in a different cell from the genome view ([64b2fad](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/64b2fad704fb34e67166dd331ce1af41dc647b2f))
- A 1D protein view no longer opens an Antigen track, whose only source, EBI's proteins API, answers 503 and failed the 4.0.0 and 5.3.0 e2e; the view's tracks can't be added later, so a dead source meant a red track on every launch ([d70fc04](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d70fc04d67cb83050a0c49a6a8b8e77e01a40184))

## [5.2.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v5.1.0...v5.2.0) (2026-12-18)

### Bug Fixes

- A failed SIFTS request is asked again on Retry and says so in the structure's header, and the launch dialog and the view share one request per PDB entry ([e66773a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e66773aa8a67f8fae08dde04a9daed6050d39136))
- A SIFTS Retry asks SIFTS alone, the header names the failure its Retry answers, and the launch schema describes structures and the transcript sequence as a launch reads them ([982a8e6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/982a8e642d5e79dad1199388220c3e9a6ade476b))
- A site text mark is never smaller than a 1.7 A line at size 1, so a residue's or an atom's label reads, and a chain's still grows with its site ([ade3a9e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ade3a9e789dc7751b7b45094a2ed5f1f40770e4a))
- Under alignmentZoom 'fit' a one-residue overlay, site bar, value cell or mismatch run draws at least a pixel wide, and a test pins that a mark on a superposed structure draws on its moved atoms ([a63607f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a63607fd0f43840025f968e776e91992345788f2))
- A `uniprot` lookup accepts every type UniProt writes, Non-standard residue and the three others the strip leaves uncolored among them, and a stalled UniProt download fails after 45 s and is forgotten ([f81a4e7](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f81a4e746504382edec299d57bc0e40a2a7f2538))
- LaunchSpec reads superposeOn back and always writes the seven remembered settings, so a shared link opens the same whatever the reader has stored ([9c71823](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9c7182368411e58d12a8a6c273e2eab5ae831bc0))
- A superposeOn left unused is said in the structure's own superposition line, not a banner notice that outlived the region and piled up; launchSpec keeps a sites mark the re-launch would not add again from the transform it writes ([0336029](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0336029c3243254839f1568522810f2065696f3d))
- Check-demos counts the residues a demo's color placed through placedValues, where it read placedVariantEffects, gone since the 3.0 grammar, and every color demo read 0; every Chrome the scripts and e2e launch asks for software WebGL, which Chrome 160 no longer falls back to ([bb7ac2d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bb7ac2d2e992e05eced7ecf7448f95fa2fa50e04))

### Chores

- The spell check reads PDB ids 4AKE, 1ANF and 1CLL as ids, not misspellings of ACHE, AND and CALL ([7eb869b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7eb869b291312c021cb24566e0da31ea244226e4))

### Documentation

- The agent docs take over the code facts the session memory held: self over this in MST views, a private JBROWSE_PORT for a concurrent e2e, puppeteer's pinned Chrome in a worktree, pnpm's workspace-state file, the no-EBI aim, and the parked alignment benchmark ([96db8c1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/96db8c1ce10afbe6cbc563bd2d27312bae0a73f8))
- The agent docs keep only the self-over-this rule from the memory move, and drop the worktree, port, pnpm-state, EBI and benchmark notes, which the code or an error message reveals or which go stale ([3a329e1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3a329e1dd5ee8b0e396f423875bce485f6a34d31))
- The launch and snapshot schemas describe every structure member and every launch setting, and type a launch's encoding and transform ([6850cc3](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6850cc361832dc5887e768abcd61e3cbdf954dde))
- A figure highlights residues by coloring residueCitation, unknown painting the rest in one Other row, as a test pins, where the lookup step stays for a crystal numbered apart or a group under one name ([8363ffb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8363ffbf60e21bd1d2be40bb484c938426c58947))

### Features

- A hover on a complex's partner chain names it in the header readout, as "GSTM1 P09488 · P2 · chain A" from the gene and accession an AlphaFold DB complex's file states or the entry name and accession SIFTS aligns it to, and a click on it offers "Go to GSTM1" on the connected genome view through findGeneByName ([06e9f40](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/06e9f40b86d50e07c4d77317dbe776086d341302))
- Keys and colors read in a figure: a point feature takes a saturated hue, a ramp key names its ends with their values, a pLDDT names its band, and the 1D view drops a key its facets repeat ([7f9c031](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7f9c0310036716a805d520617000552d993140a3))
- AlignmentZoom 'fit' shows the whole protein in the alignment panel, the panel's width shared among its columns, letters dropped once a column is narrower than one and the ruler labelled every 50, 100, 500 or 1,000 residues ([0492104](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0492104fbe4a882b92547a9d438f3aff93ec4138))
- A text mark takes a filter and writes encoding.text.field, the value a field of the view or a lookup column gives each residue it passes, as one Mol* representation for every label ([271437c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/271437ce074864f48825c32510ef6d13023c1a12))
- ResidueCitation, a protein residue as a paper cites it (R248), its one-letter code, a modified residue by its parent's, and author number, for a filter, a color or a text mark's field ([ae35680](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ae3568071d6ce1284de9d0c9ba4fe1ab5a419c1f))
- A structure of the same protein lies on the rigid core of its transcript pairs rather than on TM-align, the report and a chip under half say how much of it, and each structure lies on the placed one it shares most transcript positions with ([ca50a43](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ca50a43f60af0ad6e3d7a563acb41aee04344f0a))
- A `uniprot` lookup source reads the UniProt entry's features, one record per residue each covers with its type and description, placed through the entry's map as AlphaMissense is, and `uniprotVariantCount` colors, filters or marks residues by how many natural variants UniProt lists there ([a564108](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a56410892765493bca4292e027240ee346aef96f))
- The Tune menu toggles alignmentZoom between residues and fit, remembered for views opened later as the panel's other toggles are ([eee445a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/eee445a8819707251f18f8c22bb8178a19350eaa))
- A view's `superposeOn: { transcriptResidues }` fits every same-protein superposition on those transcript residues, such as one domain, in place of the rigid core of all the pairs; a structure with under 30 pairs there, or under half identical, is placed as before and a notice names the region, and the region joins the superposition key, launches, applyFigure and view.report ([8a5eed6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8a5eed6482aa2b48fd008c6f375e8c86abd2d33e))
- `view.launchSpec()` reads a ProteinView back as the short session-spec launch that re-opens it: structures by pdbId, uniprotId, alphaFoldComplexId or url, the transcript by a `transcriptId` a re-lookup on the connected genome view finds the same, else spelled out, the genome view as `connectedView`, and only the settings and figure that differ from a launch's defaults, with `lost` naming what it cannot carry, such as a structure opened from inline data ([3edce57](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3edce5743e19f44975ed65bd8700d9c98907184b))

### Performance Improvements

- An outdated paint run does nothing, where it redrew the residue filters, drawn residues and surfaces before skipping only the color theme ([3c969a6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3c969a61e39404d658c8b394ca987468a48aa369))

### Refactoring

- One isRecord, a plain object and never an array, in place of six private copies and the color setting's Array.isArray workarounds ([632dca1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/632dca11fa8a192d76b39b02b7173ea548aa37b6))
- The last casts go: an AlphaFold confidence file is checked by shape and fails by name, Mol* state cells are read through their own type guards, and the label projection uses Mol*'s vectors ([895f601](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/895f6012e5c21eb1f68d568256405ebf1ff793fe))

### Tests

- The PDB-id leg edits 9XXX out of RCSB's answers rather than trusting it to stay unissued, since RCSB issued it in 2026-12; the leg after it failed only on the dialog this one left open ([4395676](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/43956767251794af514332dc1e39c607dba41c10))

## [5.1.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v5.0.0...v5.1.0) (2026-12-17)

### Bug Fixes

- The protein annotation view opens its tracks with launchTrack(trackId, { inlineConf }), the options record JBrowse 5.0.0-rc.1 and later take, since those hosts throw on the positional (trackId, snapshot, settings, inlineConf) form and every track of the 1D view failed to open ([8197f52](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8197f52499cd8070a37e66bd352a1b02ce34ebe2))

### Other Changes

- The README's links, the figure script and the config manifest spell the gene track and the view's regions as JBrowse main does, since all three target main: transcripts.mode in place of geneGlyphMode, and the manifest, regenerated from jbrowse-components main, lists regions in place of displayedRegionNames ([77d9df5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/77d9df51702865d94367084417b551303b5ce92c))

## [5.0.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v4.1.0...v5.0.0) (2026-12-10)

### Chores

- The plugin manifest drops droppedOnLoad, regenerated against jbrowse-components a289dcf60e, and the test helper deals in the host's key order ([64a0d80](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/64a0d80a748619a6745ba9bfe66797f10bed9099))

### Documentation

- The capture-waits handoff reads shipped in 4.1.0, its follow-up waiting on a jbrowse-components beta that carries capture's viewTypes ([f87bebd](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f87bebd2428d2865f42041f692a04ba7e098c8ab))
- A structure's 2.x hidden reads as deprecated in the generated schema, as the view's color and colorScheme do ([95a25b4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/95a25b4a263a245734ef9ef30327b477e9c84902))
- The position filter example writes gte and lte, the host's predicate, where it wrote the 3.x range the view lifts ([baae1cd](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/baae1cda3340b1173a0e9a4589b28ca57b72f027))
- The grammar notes hold the per-session held slots and the whole-session error a refused saved view raises ([ae5284d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ae5284d25ebe34e9bc941e53c04604ef7c729842))

### Features

- An ordinal color deals a value its domain leaves out as the host's color channel does, a slot of the wide palette derived from the value and stepping off the colors of the values shown with it, so a chain or a feature type reads the same color in 3D as on a genome track; it was the next row-palette color first seen first, the host's row dealer rather than its color channel. sync-host-color vendors the host's categoricalScale, hashCode and groupKeys for it, re-synced at jbrowse-components a289dcf60e ([5b9f6c0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5b9f6c06437d95cdd92c3bbc945ae30734b5aa41))
- **BREAKING** A structure is left out of the canvas by show: false alone; the 2.x hidden is no longer read, a launch reports it as an unknown key and a snapshot ignores it ([699422f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/699422f1c2acb0e0c9d643e1504619c2698c8270))
- **BREAKING** A predicate's 3.x range is no longer read; a filter on a structure, a mark or a lookup step refuses it as no operator, so write gte and lte ([5e9356e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5e9356e9c230dd2c1c8b502520eeef586ef8be84))
- **BREAKING** Drop the lifts of pre-4.0 spellings; every input reads the current grammar, and a saved session is checked as a launch is ([cedb6ff](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/cedb6ffda220dbf1458b7f2185e7a526100d81c8))
- A saved session from an older release opens in the current spelling, rewritten in one place before the view reads it, and a saved view that still does not read opens without its color, filters and figure instead of failing the session ([f204bd3](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f204bd3d82c0f9bbff4f6356e0dfde11bd2d6d7e))

### Other Changes

- @jbrowse/autogen moves to 2.0.1, whose schema and model-doc generators read the TypeScript 7.1 it depends on, while this repo keeps TypeScript 6 for typescript-eslint's display-kit rules. The regenerated schemas and model docs list union members and the members of mapped types in TypeScript 7's order; their content is unchanged ([b5c1036](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b5c1036ee88dc04d0a29c8f22f82de13d164e0cb))
- The launching and sessions guides find an open ProteinView in jb.session.views, since jb.view is gone from JBrowse 5's agent library ([f18c236](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f18c2368e681f55f8fc6f17c98bce40727a7feeb))

### Tests

- WaitForProteinView waits through @jbrowse/capture's viewTypes, on capture 5.0.0-beta.25 and puppeteer 26, in place of the view's own ready marker and the error race beside it, since a view's error draws the host's error box that capture fails on; the view's report is still read for a failed structure, and the capture-waits handoff closes with its gaps filed under ideas/ ([7f98fc4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7f98fc43b36c7e634ed183ce20334ccaeca84db2))
- The docs check's short-form launch expects 1182 mapped bases, since jbrowse.org's hg38 ncbiRefSeq GFF3 (rebuilt 2026-11-27) ends TP53's CDS on the stop codon as the connected case's hand-built feature does; the 1179 it expected failed the Daily docs job on every run ([e9f5ee1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e9f5ee11433bf1acfa76d2bc18b11fd3a3208ef6))

## [4.1.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v4.0.0...v4.1.0) (2026-12-06)

### Bug Fixes

- The alignment panel's UniProt loading line carries data-busy, so @jbrowse/capture and the e2e wait for the feature rows instead of shooting the view while they load ([92f619e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/92f619e027595c7305a8f6fd2611ccb115d60b12))

### Documentation

- The test rules name capture's waitForFrame for a change to a view already open ([5def735](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5def73560edf421698754a02728307a67828d027))
- A handoff for the capture waits, with what ships in which order and the gaps left ([62aaffd](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/62aaffd872385b32d946029d6bfb3fec119b8bca))

### Features

- The view reads loading while Mol* runs a task it reports or has renderables left to commit, as its toast over the canvas narrates, so jb.waitReady, the app's marker and @jbrowse/capture wait out a slow build or recolor, and the e2e's wait on the toast's text gives way to capture's waitForFrame, whose hold covers a camera move and a visibility change ([e0c9ee9](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e0c9ee9b63865e615f9b947989ebbb0a59f37f66))

### Tests

- WaitForStructureRendered waits for the structure's entities as well as ink, since the axes gizmo inks the canvas before a slow model arrives and the leg read an empty structure ([7803671](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/78036713f33c4e454b58a1074528aef03a752792))
- The e2e waits through @jbrowse/capture's waitForJBrowseReady, and after a launch through one waitForProteinView on the view's ready marker that names what was still loading or which structure failed; the ink poll, the entities poll and the alignment, superposition and UniProt-row waits that followed it go, the last three asserted instead ([82dd2b5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/82dd2b5096346a7133525276613c61f6490ef269))
- WaitForProteinView spends one budget across its stages and ends on a view's error as well as its marker, a wait that timed out on a page it can no longer read keeps its cause, and the complex leg reloads so the 1D view's EBI tracks are not its to wait on, with its two captures reshot ([33d3d66](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/33d3d66c43a208901f152e9bd030f3eb01ad27d7))

## [4.0.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v3.2.0...v4.0.0) (2026-12-05)

### Bug Fixes

- A saved session whose predicates on one field pass nothing together opens under a banner line, as equal beside oneOf does, and only a launch, addStructure and applyFigure refuse it; the check reads residue-table fields alone, as the matcher compares, so a lookup's list-valued feature field and a number beside its text pass; a 3.x range beside a bound lifts to the stricter of each; a refused 3.0 alignmentDomain color keeps the sites mark it drew; and the alignment deals name and kind no scale, read by own key ([ada8182](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ada8182be08375a9d5218dfa01dbee5a5f7ceb0a))

### Chores

- The vendored convert.ts holds only the four conversions relight reads and what they call, with the Chromium licence as its preamble, so sync-host-color names what it takes from every module that imports nothing ([f068791](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f0687916e3ad6da7f8b8fe0016514b55643273e0))

### Documentation

- Docs/ holds five hand-written pages beside the generated docs/models: how-it-works.md joins the alignment, residue numbering, UniProt track and one-encoding pages, launching.md takes in your-own-structures.md, and the testing page moves into DEVELOPING.md, which DEVELOPERS.md becomes; the Upgrading sections and the notes on 1.x and 2.x spellings go, so the pages describe the current grammar; the ideas the secret-sauce page ranked move to agent-docs/ideas; the launch Arguments table gains fileName and id; and test/docs.test.ts fails when that table and the launch schema disagree, the Color by table and the color menu disagree, DEVELOPING.md names a pnpm script package.json lacks, or docs/ holds a sixth page ([53ad5e4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/53ad5e430a438fbbfcb8f2392b155c0473380e67))
- Predicates take noneOf and lift range, predicates on one field that pass nothing together are refused, a cartoon mark takes a chain site, an unmatched site names its mark, the alignment's colors come by field, and the grammar notes record the cross-predicate refusal and the kept lookups ([5162204](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/51622049a34a9da3d4d36257e901e4f2d2980c76))

### Features

- **BREAKING** A filter predicate is the host's, with noneOf and a 3.x range lifting to gte and lte, and predicates on one field that together pass nothing are refused, chains against a filter included; a cartoon mark takes a chain site alone, a saved session dropping one at a residue or on a filter's residues; marks lift every older spelling on every input and a launch stores the checked figure, so the stored helpers go; an unmatched site names its mark by index; a mark's failure notice is the reason alone; the view's fields are one table; the color lifts once on load, its dropped part a banner line and its filters read against the columns the session wrote; a new color keeps every values lookup and each column a filter or mark reads, in the menu and the genome-track dialog alike; the view's color channel refuses value beside field and a constant's name; a scheme over a preset drops its unknown too; hydrophobicity has ends; an msa lookup's unknown op says only that; a ramp paint is type ramp with its scale ([53895b1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/53895b19e696f538702284b2b01c9793dca144bb))
- **BREAKING** The connected alignment is read as msaview's { features, colors } alone, colors.accession the domains' colors and each other key a field an alignment mark colors by, so the readers of connectedMarks, connectedDomains.color and msaview 5.5 to 5.13's shapes go ([1efb74b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1efb74b2225bcacf0396668600cac7025028afae))

### Tests

- The e2e reads a structure's colored values from placedValues and its exons from exonPlacement, the getters left after the field dispatch became one ([0260363](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0260363ef324471fdb9c4be4ed93cfe826ef16af))

## [3.2.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v3.1.2...v3.2.0) (2026-12-04)

### Chores

- Schema/ and docs/models come from @jbrowse/autogen's generators under one `pnpm autogen`, in place of the repo's copies, and the config manifest from its config-manifest entry ([7524cd5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7524cd55e33009a33dda07e7964aaf742fde9fd8))
- @jbrowse/autogen 1.2.1, whose generators stop on an import of the repo's source that does not resolve, where its types used to print as any ([d12a571](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d12a5716d42aba169ef88c97356a9bbfa6e52399))

### Features

- Schema/ holds a JSON Schema and a one-line-per-member reference for the ProteinView snapshot, its input forms and its session-spec launch, and docs/models the state-model reference, all generated from the types and doc comments ([0bba944](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0bba94460a2772f494f2dc024d9163615c3da08b))
- Each ProteinView property has a doc comment, and the schema reads mobx-state-tree's shorthand defaults, so showControls reads false and showAlignment true ([146ab0f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/146ab0f7c7d43524a83fb88e75119e4e3a8a3c3c))

## [3.1.2](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v3.1.1...v3.1.2) (2026-12-03)

### Bug Fixes

- The genome-track dialog keeps a track column a filter or mark reads, and names its own past one of the same name, so a mark no longer switches silently to the new track's values ([f67685f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f67685fd2044a20af585cee0ffeb79403fe1d846))
- The sites checkbox stays checked and takes the mark away when a session holds it over its own alignmentSite column, where it showed unchecked and disabled ([b8703fb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b8703fbd7d8306f5b00f5957673ec3d69c4f8b22))

## [3.1.1](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v3.1.0...v3.1.1) (2026-12-03)

### Bug Fixes

- A mark stays quiet over an empty msa column only where that column is why it passes nothing, on every structure it draws nothing on, so a typo'd domain on a connected structure still raises its notice beside a structure with no alignment ([d84f204](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d84f20498dd6149d1fa2c58b3298cce6cbe818c4))
- An msa step whose filter passes no feature is quiet only as a lifted kind layer, so a typo'd field names itself and the fields the alignment carries, and a session's own filter that matches nothing fails the mark reading it ([2cb0b6b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2cb0b6b093461bcc0e4546c07f622d3ddbc85616))
- Alignment features on no sequence the transcript's name matches are loud, naming both sides' sequence names, so an alias the assembly lacks no longer reads as an alignment with nothing on this gene ([4946ecc](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4946ecc9a33b799de2e480fdfca562c58c05b1f2))
- The color menu keeps the steps a filter or mark reads, so a session's own alignmentSite column survives any color picked there, and the sites checkbox is disabled over it, saying why ([512c721](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/512c721a558f8a2404833338ff482c2ff2201c1b))

### Tests

- The unknown-field examples name a field the spell check does not read as a typo ([50bebb4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/50bebb4da6688fad01d52f04e347f4b6d9ebc701))

## [3.1.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v3.0.0...v3.1.0) (2026-12-03)

### Bug Fixes

- The color menu names the alignment's domains as its color, a lookup of the msa source ([1c351c5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1c351c55af58b1ac7a2c0fd85bc1466172259810))
- An msa feature's mark fields read from msaview's fields member, and name and kind keep the contract's own values ([bf00c8e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bf00c8ea2904accc43d27febfda062eea21eaf97))
- The structure reads the first connected alignment that shows domains and no view after it, as 3.0 did ([62727e2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/62727e267809985423a5e394edc6f1ce6966a440))
- The alignment's sites checkbox compares marks structurally, so off, on and another color keep one mark and the toggle takes away every copy ([20d1fee](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/20d1fee0d99caa420973b4f49e160e2dc669c18a))
- A column of the session's own named alignmentSite keeps its values and gets no sites mark from the lift ([cc68de8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/cc68de863658100daca84326a8f52b8599fd0a1b))
- A cartoon or text mark refuses atoms by name, all included ([5ab16a9](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5ab16a956ed2e7d8fa1218263a0196d2962af9a1))
- An msa column the alignment leaves empty is quiet, so a domain-only alignment's sites mark draws nothing without a notice while a structure's own filter on it still fails closed ([32fa94f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/32fa94fc48ed140fbd8658c587b853cca1ece162))

### Documentation

- The README figures color through encoding.color and the figure session filters its chain, as 3.0 stores them ([ba6a22c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ba6a22cccecfd6c5baee0f7bb3ac622d3e95fab1))
- The BRAF demo link writes the MSA scheme as residues.encoding.fill.scale.scheme, as react-msaview 12.0 spells it ([0f656e6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0f656e623b4ae0d96d21c05190aeef860f0a66ec))
- AlignmentDomain as a lookup of the msa source and a side-chain stick mark, the upgrade from 3.0, and the grammar notes' open items after it ([609498f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/609498f5104d86706e3c63760ddc471312da31e2))
- AlignmentDomain's move ships as 3.1, its upgrade lists the changes a reader may notice, and the HBB launch is 2HBS with its hemes ([9f48b45](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9f48b45306c9b963d2d95dc6918ec4fb188ef20b))

### Features

- AlignmentDomain is a lookup of the connected alignment and its sites a stick mark on side chains ([8feac7f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8feac7f55319b7c89640ce1334c8080b3ac87f0c))

### Tests

- The alignment picture pins main's cartoon colors under a cartoon preset and the ball-and-stick's change at site residues, each representation's type asserted ([a4de38d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a4de38dc88f3afe5b1b252a256c4b82fa2cc96a6))

## [3.0.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v2.2.0...v3.0.0) (2026-12-02)

### Bug Fixes

- The genome-track dialog keeps a source column a filter mark reads ([a7c7cfa](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a7c7cfabc08cff6f871c1a0c8edb6bb217ab7c66))
- A residue set builds without spreading its keys, and an unchanged one rebuilds nothing ([0ba77d8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0ba77d83f602e51fe7caf908b7fa2077671c46a9))
- A filter reads a residue at its trace atom, where the cartoon colors it ([f7cbd4e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f7cbd4e207383e683566da4aeb6ac446590ebe49))
- A launch's chains and filter are checked as written, and a chain predicate ANDs ([a5c5d35](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a5c5d355e7b19ab378a808be9a292bd6a9cfd022))
- Every problem names a mark at the index it was written at ([e35198d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e35198d85b64294e30c80c10e853715ea0b227fa))
- A filter mark paints from its own table, waits for its structure, and counts toward ready ([f8029c2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f8029c28a246dcfca6ac881c44cd8931bae93a3d))
- A field of names refuses a name no residue reads, and the docs list the real ones ([e933054](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e93305492a883c69d1b0a0612828b1be9c977d27))
- AddStructure checks a structure's chains and filter and lifts its lookups, as a snapshot does ([0be4954](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0be49541891d350c3c74ac75f8c8553b33abb5f9))
- A mark or distance a saved session drops says so, so the stored indices read ([d3c051c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d3c051c986d88ee5466686db76390d0b8f8cc435))
- A saved session with equal beside oneOf opens and notes the pair, which fresh input refuses ([ec6b02d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ec6b02d200bb387d3fd661953da26709d29b5224))
- A written scheme wins over a preset's colors, the track dialog keeps a held equal beside oneOf, and a launch refuses every problem at once ([5687451](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5687451c2b0008f96ddf8637379726b84cf2ad13))

### Chores

- Re-sync the vendored host colour code to jbrowse-components ced50ad6b5 ([6544c3c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6544c3ce543687e9be188a763b39e302137a0c2c))

### Documentation

- Point 2.x readers at what lifts, and leave only the open grammar gaps parked ([419b5db](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/419b5dbc2b33c5a1ef579dda9952c9d7f83ad426))
- The launch table states the unit of a mark's size and a distance's strokeWidth ([0a7fcff](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0a7fcff1ac03f4429722471ec2e7ca61efcd2cd7))
- The grammar notes hold only what is open, and the landed colour handoffs go ([275bb6e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/275bb6e7cda9069f004cef3dc9bf59b6fce1bf22))
- Upgrading from 2.x is one table, each row checked against the code ([b9f91e5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b9f91e56c6b5fbf1e1ccfb964a2b0f58408dcae7))
- The README gallery links open their sessions in the 3.0 spelling ([534cfa1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/534cfa1fd217cce23a82e37d26166d5f851773ff))
- Two declined-idea comments state the decision and its reason, without the history ([4b4d962](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4b4d96223d69933fa25b74b3747067d138725714))
- The grammar notes keep the open items that fell out of the rewrite ([c80dab2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c80dab24f9cae127bd38fb9e4375909ea826f2b6))
- The upgrade table says a launch link drops a chains that is no list, with a warning ([6fae02a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6fae02a0de13f669da6c7118ac6349c9f212ef29))
- Scale.scheme's ramps and categorical names, equal beside oneOf, a name on two colors, and the grammar notes after the re-sync ([9ad7cef](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9ad7cef3ab959e0d90dd5570c9d2e0f65944d51f))

### Features

- A structure's filter reads the residue table the color reads, and the color reads residue ([3cd730a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3cd730a32105f2eb0b4a587fe41e8254e778d20c))
- **BREAKING** Chains is the chain predicate it compiles to, stored in front of filter ([6cb8e2c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6cb8e2c79156894233def7b0f01b5182d39e563a))
- **BREAKING** A text mark writes encoding.text, and a mark's label lifts to one ([b0eac31](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b0eac3120152a31e17ff11d6267585fdef61cb77))
- A mark draws on the residues a filter passes, colored by a field ([1ac162d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1ac162d5d32283c26860235de5ea283fd93b7050))
- **BREAKING** A mark's key title is its color's legend, as a field color's is ([5cf7219](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5cf72190fbc9f2d2519ddee3210718145e70ffc3))
- A filter or a mark that names a source lifts its lookup, as the color does ([1fa3736](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1fa3736c316ea3ef621f5630a1537bd3d55adc7c))
- **BREAKING** Silhouettes and occlusion are parts, { show }, as surface is ([a045f31](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a045f31a26362d3196e3665ef6cfe8d07f4b2141))
- A bare number is a constant channel's value, as the host's shorthand is ([ef0b785](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ef0b78562235141f6f28f24f87c5eadd55e1d50a))
- **BREAKING** Mark types are singular, sphere and stick, as the host's are ([56a4896](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/56a4896ff252f149248055707f83f643499dfe9f))
- **BREAKING** A constant color's key entry is its name, { value, name }, as a scale's names are ([a4d3843](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a4d3843b4e50ccedae7cfbd4f83808175ad7b627))
- A boolean silhouettes or occlusion is shorthand for the part, on every input ([dfe9faf](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/dfe9faf9678c6d41a67fc79e878b43ed7117f8a0))
- **BREAKING** A structure's hidden: true is show: false, as surface.show is ([3155d2b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3155d2bb1a80783fda515069fc8aa9b233b735f4))
- A mark takes the host's mark definition, { type }, the bare type its shorthand ([7759e5e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7759e5e48de86805b9c427a72191485a0522b426))
- The residue table reads position, the 1-based transcript position a values lookup keys on ([7a2cfd3](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7a2cfd39ecbbf20b0933752e86468fbb737f4021))
- A size or strokeWidth above 3 notes that it is a multiple, not px ([b1c5505](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b1c5505176c2600073ccc59fd481062e803aa18e))
- A figure's and a structure's input types carry the 3.0 shorthands ([287278b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/287278b868a394b21f5bde073bb78c63f8e5a2a9))
- **BREAKING** Legend.missingLabel is legend.invalid, the name of what scale.invalid colors ([9b70ed2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9b70ed2f1f8231a51c3ce14086c7cc216ca709b5))
- An ordinal scale paints its scheme, a categorical one dealt over the values and a ramp sampled per domain value ([f388fa8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f388fa8175eedc071d030305f73b20b6b1d09f8f))
- A name keying two colors and equal beside oneOf are refused, the host's name-two-colors and equal-and-oneof ([2603ea6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2603ea62b1e6c54e0f05d2bd1f8f88284d357406))

### Other Changes

- Revert "feat!: a mark's key title is its color's legend, as a field color's is" ([e18718e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e18718eeb5a10cb023f16126a65f1f1f81dbfebe))
- Decline marks under structures[i] and a mark's legend on its color, at the code ([5646be4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5646be46e04d1d500aafe6c73cfeaec56ae2d353))

### Tests

- Pin that one predicate ANDs its operators, equal beside oneOf included ([9db932e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9db932ed9b7448a9d475b5fa2db516c61870121c))
- Keep the plural-mark refusal's directive on the line it covers ([fede007](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/fede007902d58f3097b0d3914ff11a44a0bd6708))

## [2.2.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v2.1.0...v2.2.0) (2026-12-02)

### Bug Fixes

- A 1.24 string color joins an encoding that has no color ([a0f93be](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a0f93becb6fa7c4d74a465f275adb2f1418befdb))
- Refuse a mark or distance channel the view does not read, and take any CSS color ([447156f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/447156fd8b6cb4123328392c87c07c0afbe45edf))
- Valid: false fails closed on a column that placed nothing, and is refused on a defaulted column ([f74aaab](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f74aaab13fa1ef34ef63d032e0088d8a078f6e05))
- A saved session drops the mark encodings a launch refuses ([666ae41](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/666ae41ed093348121d380a585fbb980f9e4bf72))
- A stored 1.24 none mark drops its size, and pin the defaulted-column refusal at the model ([97a7d3c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/97a7d3cf8b31bc8b33c864294b822b12ddb970b4))
- Refuse valid where it tests nothing, and say why a filter field is refused ([3a0ed1e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3a0ed1eadac847869be8818899d9b1cdd441f16e))
- A launch drops a mark or distance encoding the view does not read, with a warning ([d5a6f4e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d5a6f4e658dac636f1a0d74acab747621f87da95))
- Name the right reason for refusing valid on a count, and catch the cases review found ([757623b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/757623b719bf19aff99f64f04eeee964f86e8545))
- A source's shared download skips an aborted ask and outlives a column's change of read ([75b5858](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/75b585865b3343a3f9c9cfe59fcab573bb7c43b8))
- Name source fields in refusals, drop the source lookup a track color replaces, and restore the palette order ([1f2a453](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1f2a4539ddc1c7efae22169a2589f557285a5956))

### Documentation

- Park MolViewSpec export, record sum as declined, and hide residues with valid ([c12eeb0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c12eeb04c6de77198c2ca60980723da6717081bb))
- The named-source lookup, and the two color fields that lift to it ([b08e5bb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b08e5bb80f2a179cb76f570f5a6d2649e2745a9b))

### Features

- Size and strokeWidth channels for marks and distance lines ([a37b1a2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a37b1a257df985c6a568c0a4d21190ea43c063e3))
- A field predicate tests whether a value is there with valid ([15aafff](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/15aafffee01095c6fff02760270612f65188ab61))
- Surface.show turns the surface off and keeps its settings ([e15c709](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e15c7090b4994286bb2ca1ccde4965d23e94aef4))
- A distinct lookup op counts the different values of a field on each residue ([c286a30](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c286a30725cf091850d79bca5dfc19c6d1945be6))
- A lookup reads ClinVar or AlphaMissense by name, and the fields that named them lift to it ([8385794](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/83857945bd5ff420b78c8a8718ced5b15c44e4b4))

### Other Changes

- Park lookup sources in place of fields that name a source ([b8da82f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b8da82f4221c7504bc41b31eee5c802d3c42e027))
- Hand off the lookup-sources scope the design review settled ([fc8e88c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/fc8e88c205ac38ada472a41589c4b58c9258d4e4))
- Remove the lookup-sources handoff now its work lands ([e76d162](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e76d162c9685222e4eae8d6a46a78dbf0c4127c8))

## [2.1.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v2.0.0...v2.1.0) (2026-11-30)

### Other Changes

- The colour-grammar handoff after the 2.0.0 release ([6c272f8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6c272f82db9262e2f32fc2a9497743dc7e1529e0))
- The colour-grammar handoff: store, website and panels are on 2.0 ([a72893a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a72893a6cd8e1c9ce516df5c35355161e4c36236))
- Name a mark's color in the key with `legend` ([719b559](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/719b559f4ead2fbf788637e13719c076afc996ef))
- Format the mark legend docs and model ([c6161b6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c6161b67edad9359619dcebe505aa34a0f73df87))

## [2.0.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.36.2...v2.0.0) (2026-11-29)

### Breaking changes

- The protein view's colour speaks JBrowse's channel grammar. Launch specs and `setColor` take `encoding: { color }` with `field`, `scale` (`type`, `domain`, `range`, `names`, `scheme`, `domainMin`/`domainMax`/`domainMid`, `domainQuantile`, `invalid`, …) and `legend`, plus `transform` lookup steps for joined data. A 1.36 flat `color` or `colorScheme` still opens, converted on load; a session saved in 2.0 does not open in 1.36.
- Joined data is a `lookup` step. A genome track: `{ "type": "lookup", "from": { "trackId", "filter" }, "ops": [{ "op": "max", "field": "INFO.AF", "as": "af" }] }`, where every op names its column with `as`. Session values: `{ "type": "lookup", "from": { "values": { "248": -2.1 } }, "as": "dms", "default": 0 }`, or rows with `fields`. A 1.36 `field: "track"` or `field: "values"` colour converts to a column named `value`.
- `surface: { opacity }` is written `surface: { encoding: { opacity: { value } } }`. A 1.36 surface converts on load.
- A member the view does not read is refused by name instead of ignored: in the colour channel, `scale`, `legend`, `encoding`, lookup steps and `surface`. A lookup column may not take a protein field's name, `residue` or `position`.
- Colours a 1.36 session sees change:
  - Open ramp ends follow the data's extremes (1.36 trimmed to the 2nd–98th percentile and rounded), so mixed-sign track scores move their ends.
  - Chain is dealt from JBrowse's row palette, and bFactor ramps through viridis over the data, where Mol* painted its own.
  - residueName and secondaryStructure take Mol*'s tables without its lightness and saturation adjustment; secondary structure's ligands are grey.
  - A pLDDT exactly on 50, 70 or 90 takes the band above in 3D.
  - A threshold with written cuts loses the preset's interval names.
  - Genome-track and session values ramp through viridis, and a genome-track threshold the dialog writes samples the default ramp in place of red-to-blue.
  - Exons are dealt in exon order over the row palette.
  - The key's no-value row reads "(no value)" and covers only mapped residues with no value.

### Bug Fixes

- What the review of the colour rewrite found ([ceebeb8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ceebeb8824fed036643a31510fe7c9c97fc98f2a))
- Fail a filter on session values closed when the alignment will not come ([1f4dce8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1f4dce89eb7b72d2788bfa7dc0421caf2ef8c2c8))
- A default fills every residue even where no value lands, and a failed structure's status keeps its error ([d64803b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d64803ba5171c91925e27d805bca62cc7871744b))
- Wrap the alignment panel's RowKey in observer for the display-kit lint rule ([5b9184a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5b9184a32f7fdaff9f7e1c57b67e687c40c44165))
- Write the genome-track dialog's threshold cuts as numbers ([470ed44](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/470ed4412f518f20fd6c3aef9652c7c428837e13))
- Lift a 1.x surface opacity only when no encoding is written ([438a647](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/438a6474c8cc717634d4fcf355d4b81dd3acb2c0))
- Say why session values colour nothing, and when there are none ([f121220](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f121220cae10a4ddcd901e7320f7d898857005ee))
- Drop the painter import the ramp key no longer uses ([8204def](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8204defc3b5d1b6099ca861416af0a18719914e5))

### Documentation

- Spell the color as encoding and lookup steps ([676f1e0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/676f1e0f50cf72d2222c52ccc215b76a3c39eb48))
- Complete launches for the one-track and filter examples, fail closed, color by structure ([bffaa28](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bffaa284e788e4a29cfb17c991c2714fbdb91700))
- Write threshold cuts as numbers, and name scale.names and the refused members ([1d7a73a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1d7a73a866f1a2747a1112e884413564ace409aa))
- Record the pre-2.0 spelling pass in the color grammar handoff ([31d80fd](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/31d80fd0cf36e5e5075b94cc4b4ef0deb75d0e80))
- Record the pre-2.0 final pass in the color grammar handoff ([90c969d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/90c969d74b588de7271b9bb35557eecab48233b5))

### Features

- **BREAKING** The protein view's colour is the host's encoding.color, painted by one painter ([7a5b065](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7a5b0652591ea90c40eed1adf2335e160ff8050f))
- **BREAKING** Reserve position as a lookup column name ([d3fe91f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d3fe91f02c0a420715cf286728c811b2cfd92438))
- **BREAKING** Refuse a legend member or encoding channel the view does not read ([39c61a7](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/39c61a705181e94ea2abf81a1902583e6ca2f0f6))
- **BREAKING** Name the no-value row "(no value)" as the host does ([440c9b6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/440c9b6941a77dcd7dfbb6ece59599a05f539a03))
- **BREAKING** Values lookups take as and default; rows take an optional key ([3af353d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3af353d94bedffa20ccede9f09990130cbe16a20))
- **BREAKING** Write a surface's opacity as an encoding channel ([4a23545](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4a2354549108790e233dbe08fffdf41e4849c7ca))
- **BREAKING** Require as on every track lookup op ([e4cbeae](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e4cbeae0a48c9cd751d63926c714187a36558500))
- Paint log and symlog ramps and read domainQuantile as the host does ([a91696b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a91696bf4d10274c284218a00c9d428ad24c5626))
- **BREAKING** Refuse a color channel member the view does not read ([b3bd1bb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b3bd1bbb1a951569f8ef40648ae169483dfeddcd))

### Other Changes

- Carry the colour-grammar design, data spelling and handoff onto the rewrite branch ([f576436](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f576436fa450b4a20a8c5eb28b543e4ffb0e7328))
- Carry a pinned copy of the host's colour code and paint through it ([596f236](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/596f2367e4175e3b4dfb4dc5724c01105c10ca99))
- Spell the protein view's colour as the host's channel: presets, lift, notices ([5ea83d2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5ea83d2eb7250ca448a3f0d9c51b500de5c1d348))
- Bring the colour-grammar handoff's State, Decisions and Next up to phase 1 ([05836e1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/05836e12ac5e42d2fa4b43d6eecbfe1e6b63238e))
- Record the review round in the colour-grammar handoff ([10cf491](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/10cf491fb5bf585b93e59d0c6e3f0be839aae541))
- Refuse a lookup column that two steps give ([139db45](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/139db45fd79fb5aa93daa1e3e5bc4876854edc8e))
- Key the no-value row for residues a field is defined for but gives no value ([4533b37](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4533b371691b747bd46d736053cb7ed994a488c4))
- Add a structure field, keyed by the view's own id for each structure ([8de6847](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8de6847b53a175532b28172a0ab53a4d190de955))
- Keep the view's other lookups when the genome-track dialog writes one ([4127982](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/41279824d0f6f8e14822356704dd998b34363334))
- Let a structure's filter test the view's lookup columns ([410565a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/410565a2146a3b69f5e9dbe3f2c663ddcdbaba7a))
- Name the lookup's ops in the message for a track with no score ([b73b391](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b73b391d8137a6c90d992904a0ef5cf7eaa7cdb6))
- Record phase 2 in the colour-grammar handoff ([106aca5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/106aca524ce5b64abaaa47ccc50c349eab71d87c))
- Narrow the parked spelling idea to the surface, now that colour speaks encoding.color ([b9af5e8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b9af5e8b886c1866f9416b0ca42d5412149e3f92))
- Refuse residue as a lookup column name ([69b98ac](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/69b98ac719abd0f30798d727e3aa72efa7c65120))
- Replace only the column the genome-track dialog's color read ([cb00f73](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/cb00f738826dc561c600f8382f8677ca8972fd60))
- Say which column and why when a filter draws nothing ([1b4f65d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1b4f65dfb0229c3dcb5d24bd019d5b96c8c14666))
- Report a refused color, and open a session whose saved color is refused ([866e3bd](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/866e3bd0c737940ec63d0e49dc412681219cd976))
- Scan only the fields that can lack a value for the no-value row ([869ed44](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/869ed44ef8bbf089a3dd73b9a95d2fe54c121c7b))
- Remove the comments phase 2 added ([de96095](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/de96095cfb7ece20591ae7bb5ce066f1d8f378f4))
- Park the 2.0 grammar review's later-major items ([b3d7225](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b3d72256614135103fa620ee7f6eb0f382e09627))
- Point the colour-grammar handoff at the release's CI step and the parked review items ([02ef7ed](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/02ef7ed33ae23cd0907bb133a2f8d2f3e162855f))

### Tests

- Whole colours resolve as the host resolves them; scripts to re-sync the host copy ([c12e605](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c12e6050501b9452c99d3c8ae341c34d64fc6270))

## [1.36.2](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.36.1...v1.36.2) (2026-11-25)

### Bug Fixes

- A spec's chains or filter keep the polymer of a structure Mol* draws in atomic detail ([6e92afb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6e92afb112cc6ecbfb5c9ab13bafabdf1c005b97))
- The No value swatch shows while a shown structure draws something grey ([73d32fe](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/73d32fe51f693c5f3cb1ea85795488e403d79eb6))
- A selection is magenta in 3D, in the panel and on the genome ([24ac36c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/24ac36c27ea6bddb0cbbbc4891cb410a8b7a3e30))
- A codon-wide selection on the genome is magenta too, and the panel help says so ([157bff5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/157bff5420813fda79315fb4f188668327214d67))

### Documentation

- Note the measured case against canvas panel rows and a Foldseek hook collapse ([0f761bb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0f761bb50232650812102c2390881b0e016153ec))

### Tests

- A Ctrl-C'd e2e run stops its server ([20f4575](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/20f4575773ab6397f5c2dfee10db8d3637c78799))

## [1.36.1](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.36.0...v1.36.1) (2026-11-25)

### Bug Fixes

- Every sentence of a title deposited in capitals starts with a capital ([445dd2e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/445dd2ebe506b50f0061194d2618b71ddf21bcea))
- A session saved with a see-through or unknown range color still opens ([1517a9f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1517a9f1c6a0e496fe49b06f759840a24c1f7421))
- The No value swatch shows while another chain is drawn grey ([e1cf5da](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e1cf5da8fed85fe4431f3313618d9858c872f73a))
- A saved range with an entry that is not a color gives way to the field's own, keeping the field ([4931cd8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4931cd8ce74bcd419620d4aa76d8b4e4dc40da0a))
- Sp., vs. and similar abbreviations do not end a sentence in a capitalised title ([cea64f1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/cea64f1ec5ed210104e2c1930b8d176bb882bc6a))
- An entity with no modelled chain does not raise the No value swatch ([bdfe36c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bdfe36cf5db7fe45b7a09358233a47f2ce4eab1d))

### Chores

- Publish uses the same pnpm as the other workflows ([6584d25](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6584d25bc7c484b1daebcba9c14658dc05e4f546))

### Tests

- The e2e server is stopped as a process group, so serve no longer outlives npx ([a536464](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a53646482a6394c92e5fd09e64f9142a996559d8))

## [1.36.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.35.0...v1.36.0) (2026-11-25)

### Bug Fixes

- A value domain keeps small scores apart, rounded to their spread ([6b72e10](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6b72e10c3d98c9d9e393cf928a090bbc4c9d98d0))
- A reversed ramp with domainMid scales by its farther end ([c1d127c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c1d127c3c0f98de845fbdc10ee082c71b25f5529))
- A color range entry that is not a CSS color is refused by name ([c22994e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c22994ed2757cff90b470250f8b8b78cbbc15b2c))
- A mark or distance on a structure the view lacks is refused ([b25af17](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b25af17b1857537854cbc00c2649034fbb6e272d))
- A mark or distance whose site is not in its structure shows a notice ([dacdffb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/dacdffb720ffe88017765d865366ff17c8e457c3))
- A mark draws on every model of an NMR ensemble ([0a318d2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0a318d2ccf70c14ac374906b96e96fd21fa2c21f))
- A threshold track or values key lists the no-value grey ([25ba958](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/25ba958f2da280fe09da113818dc8663ad96ecc3))
- An end nudged past the session's reads as its step ([d2d8d4b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d2d8d4b2cf2e4bbb5a5600cc7cc9be7a48c12c8b))
- A see-through range color is refused, and each bad entry named once ([c0b2b00](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c0b2b0041d919985cb220e49ca6fa366105a1b1f))
- A saved session drops a mark past its structures; a launch refuses it ([1524b34](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1524b347fd59c4391d9269844bc897e3ad710cfd))
- A fixed mark's notice goes, and a dismissed one stays dismissed ([d0aa205](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d0aa2052b966e3b8481f754ed4571d19f607152d))
- A spelled AlphaFold filename is kept only once it loads ([4bfe1a0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4bfe1a05ced918801507bf85f287a0f2311e3b87))
- Settled waits for a re-superposition the loaded set still needs ([325553d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/325553d44e1fe106221323e87f0e9866b26a70d5))
- The ready marker waits for the superposition ([d7e9fbe](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d7e9fbe7aa915ab1003ebada6744c4558415f388))
- Superposition keys on the SIFTS-trimmed alignment it pairs by ([dce7d4d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/dce7d4de899c222baf19351e7235236f44c76039))
- A failed load can be retried, and a later alignment clears an alignment failure ([e0b970f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e0b970fef57eeeb9f1e68595c75b85832d64731b))
- A feature-bar hover clears the residue hover it replaces ([fdec196](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/fdec196c40df98880fb16013f39a192bef95b277))
- The only structure of a view has no remove ([f61a7e9](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f61a7e9c923a414194a07a8f63f17c54683d8374))
- A structure's note is drawn in secondary text, its error in red ([1de840f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1de840fbbfc93ac9c7210bc9384a55f8a00a5032))
- A structure with a transcript and no chain skips its alignment ([5b1d665](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5b1d6657576a523c520b732a05438949f3f0348f))
- A retry is heard after a sibling's load reran the loader mid-failure ([fbe6a83](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/fbe6a838f9bbe74c0bfd3ed15b4183b6b8ec0170))
- An AlphaFold file being loaded is named while its url is unconfirmed ([efc8fc3](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/efc8fc3521538486ec30a6b5c7f4e45b8666c766))
- Settled waits for a superposition run still under way ([8128e82](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8128e82a30fbc4efa608896f2ce41eae74f92aec))
- Superposition waits on SIFTS only for an aligned PDB entry ([7c44c30](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7c44c303b27b4a62eddd100aa32a6613b9ae3b5d))
- A skipped alignment drops the stored one ([bfc1256](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bfc125648902458cef25cae4ee86c40369403d2d))
- A failed variant-effect fetch is drawn as an error again ([939816c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/939816ca7bdc92ca5cd27d44d447bb39e0a38ea0))
- Retry follows a load failure, not any error on an unloaded structure ([206621b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/206621b543e81cb2395c874450e0d549c80d2e32))
- An unloaded structure's mark notices clear again ([2acdbe8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2acdbe8d56e32d17a0c8d01820fc244a30da1e1c))
- An alignment run reads untracked again, as the model action did ([9e3f010](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9e3f0103e94140569c4d74cd2e52c74e809d7863))
- The dialog's tabs, UniProt radios and row tags reach a screen reader ([37c6a64](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/37c6a64cfcb39b264b328157ffb28ace26877642))
- An empty list with a failed source says none found so far ([0b00419](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0b004190afb0f878c2974e4f0a308ce6fab2c382))
- An added PDB entry stays checked when the accession changes, and lists last ([2e50086](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2e50086498e88e5bcadc81989dd78019b10407d4))
- A checked added PDB entry holds the 3D launch until RCSB answers for it ([bd12558](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bd125580116cf37356e49e9aca92e4378edfa6b9))
- Enter on a short PDB ID says why, and the hint no longer grows the toolbar ([b1d542c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b1d542c973f0bc958f9a4b5fd10061b524ddfa42))
- A Retry keeps the rows in place, and an RCSB failure offers it once ([a913713](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a913713e5b61c5fbdc9e9c044605bbd56bfd10f3))
- A picked file's text lives with the dialog, not in the page-wide cache ([f8fe73b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f8fe73b45ba0f9b543abdda9707c6fe7f95cae55))
- A failed isoform ranking holds no launch of the right-clicked isoform ([8b2ca2b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8b2ca2b9e602bf2ffba30469199ec87b990245e6))
- A row's tags are no longer tab stops ([ba999c0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ba999c0504b942296cc3f320119a6212e1d4baab))
- A selenoprotein is not marked as having an internal stop ([1147a32](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1147a32e26e23ebdd784c8ede519e497d6f5d185))
- The UniProt chooser stays open while a failed lookup is retried ([aca64ea](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/aca64ea042ea1ccfacd87d7d4e7bf96d37cd7b1a))
- A Foldseek hit on a later AlphaFold fragment is not linked to the F1 entry ([eadc621](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/eadc6215f40ff46a2dd137106f44959e14619f1e))
- View-menu actions are disabled when they have nothing to act on ([fdf0958](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/fdf095822944c3ebb2509d378f9ef91f79e6f1fc))
- The hover readout names a residue as a paper does ([ab02348](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ab02348e661ec89faf60dbfbfc5fa97ad4a5e8b6))
- An uploaded structure is labelled by its file name ([769a742](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/769a742c8115fd833a462f25a7db2e58c7dc7602))
- The panel toggles are disabled for a structure with no transcript ([bc5e1be](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bc5e1be5ae9f70b7270e5003c1b7627836aeebbe))
- A long structure or track name is cut short rather than shifting the row ([a9ef17f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a9ef17fbe6040af218a8d00e5b3c15d09872ac89))
- A hover on the genome view is drawn apart from the selection ([ac333fe](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ac333fe208029539e19e7d60615246d8c8bfbf52))
- The help, Add structure and toggle texts say what is true ([4465411](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/446541190e66358c29161c67b80ece2b2a0bc9fa))
- A feature track is one tab stop, its bars reached by arrow keys ([6ca0cc7](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6ca0cc7b413ac96f96c1c30f8c234446117ac46c))
- Go to residue says a chain prefix names the protein, not one copy ([9c65be8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9c65be86fa817852dbfec273c6ddcb8542b0326f))
- The panel toggles are disabled only while no structure has a transcript ([727bab4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/727bab49cf6cad24965f55949c629231b687cb8c))
- Shorter labels for the minor-features and shading toggles ([88fbd66](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/88fbd6694dbe092610fc5f9ac4e0a08ac0a637d1))
- A stored score field stays with its track, and a blank one says why ([e711494](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e711494dc64b9ddb25ca94e6299f95f4837ca6d8))
- FileName labels only a structure given as data ([518688c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/518688c7ea8c6515f840d741814eb6de7a413cd2))
- A structure label is cut only when its row overflows ([db46b79](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/db46b792a57ad9a1ba36736f5fb2723ac6981a21))
- The model's hover locus stays in plain digits; only the readout adds separators ([82b1ebd](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/82b1ebd90b907b0fc5dd49b7afd1d7f2b684c0e1))
- A structure's name is capped at half its row, never shrunk ([5e53fe2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5e53fe26612d30418bdd74ffb3dd9ee072f5639c))
- A ramp legend keys the no-value grey while a residue is painted it ([bf81869](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bf8186986f9add268f523c570f1ab96bb775acd5))
- A DNA or RNA chain gets no protein panel, and a loading view gives no reason ([328147b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/328147b3523207bcd5d7a653f9391239c0c8416b))
- An entry added by PDB ID is scrolled into view ([273e13b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/273e13b1c5c40e1f38a1a24f48fa8821ba8c9edd))

### Chores

- Typecheck without emitting, and point main at the bundle ([bcbc724](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bcbc724ff035c341ac6393c00b9b6987c4d83c95))
- Eslint's display-kit rules run on every push, and the one component they caught is an observer ([28c9382](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/28c9382266f10e27c5f6a912c3f4642e871d624d))

### Documentation

- Index every guide, and link it from the README ([4bfbe15](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4bfbe154f2e402159fabbf7f8c70b07483648015))
- Merge session snapshots and figure sessions into sessions.md ([5ed3d00](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5ed3d0034ebc4ee1c279db733397329351b42a7e))
- Point the exon color's locateResidues link at launching.md's own section ([4fad157](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4fad15789201c9185f23bad96d3a906d1a7b0a7a))
- A uniprotId beside a pdbId opens the AlphaFold model ([8243f40](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8243f40aa974d3695829d06c78cec41d692f6582))
- List chains and filter among the launch parameters ([94ed2bc](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/94ed2bcdfb9ab147793fc4c0c8bc16df992eeb0a))
- The ready marker waits for superposition, tracked by keys ([c9406eb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c9406ebf9342570dc989d6eef9ac166137dd7543))
- The structureModel split is done; record the two merges declined ([fc7237c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/fc7237c5ae70bff25763afae30e93a688184e290))
- StructureAligner is covered through structureModel.test.ts ([32944eb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/32944eb8bd32434183114e7d2af6877e7357dc18))
- A structure with no transcript shows its own chain in the panel ([da00bae](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/da00bae5029661a149cdfd3f30e05e8680867752))
- The panel help says what a structure with no transcript shows ([f180b15](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f180b15ccd2f1459f42bbfee6a768738b689983c))
- A DNA strand picked on a structure with no transcript has no panel ([14ab11a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/14ab11a0700bdd995584703f411dd7e5a6270ce3))

### Features

- A typed PDB id adds a checked row instead of replacing the checked ones ([57f50c4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/57f50c420da22fe60ac56e8c167e0a7e21183275))
- A failed or partial lookup offers Retry ([c258013](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c25801331a0ba03e4ac7119f5e194c070a4f3536))
- The partner section folds to five rows like the protein on its own ([75110ce](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/75110ce27106a0aea6729ab54e311c86e9dd1e7e))
- A Foldseek hit is named and linked like a listed structure ([2cbff9c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2cbff9c1b96f23013b234afa7dcfc86f1d3ae2a2))
- The transcript picker marks an internal stop and an incomplete CDS ([d0859ab](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d0859ab379de56763ec24c118545c821e998cb71))
- Go to residue... in the view menu ([906f23b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/906f23bb355a6bfc47907626147f1ade1d87eef6))
- The genome-track colour dialog asks a variant track for its score field ([ba84fde](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ba84fde7f824d408b66d7d105ab45c2117c314c1))
- A file picked in the launch dialog is labelled by its name ([b8cf279](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b8cf279807bb885174d53994536a2718e304480c))
- A structure with no transcript shows its own sequence panel ([cbf48e2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/cbf48e2fe7487f7cdd0902bd6c7126d89f1c822c))

### Other Changes

- Bump deps ([2effaf1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2effaf10989b77bf256ca7be067f743694ab3dab))
- Move formatting, linting and typechecking to oxfmt, oxlint and tsrs ([37466cd](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/37466cd11db0d1143cc96660b8303d6545111e73))
- Run oxlint only; eslint stays as lint:eslint ([4bc0af4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4bc0af49872f22b0cb8995bef80a553498762c11))
- 2x2 gallery of four figures, and merge the docs into launching and testing ([e159aa1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e159aa160760eebf5911e73ce263107e9908dc75))
- Documentation list as one-line 'Short term: description' entries ([6d5f944](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6d5f9442aaec0cc8f5f698daf8020eeba23932f2))
- Trim the documentation list to the entry points ([aa0d6c7](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/aa0d6c70fe2dfe30a7134d2888d491674259d126))
- Two lists of documentation links, and drop the docs index ([5b4d595](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5b4d595eed1e9c36efa4932fb7eadd7c0dce5654))
- Leave DEVELOPERS.md out of the documentation list ([31605bd](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/31605bd46c26c3b7428a22daa32d1293e8db3998))
- Say what the figure sessions doc is for ([f7a3dad](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f7a3dad57d2cf41ddeb8053faa546c051064a4f0))
- Clearer one-line descriptions in the documentation list ([61219ea](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/61219ea473007e596fa92687d8844ad08ac50923))
- Keep every documentation entry on one line ([ef61717](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ef61717ed979fdf010981ff6c84fb1508486d319))
- One-line UniProt entry ([1dcc614](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1dcc6146337333524578bd4376a4f5b8721d8089))
- Shorten the UniProt entry so it stays on one line ([b7a3c90](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b7a3c9087e9d9d641e63941d0ed8428e37029daa))
- README gallery: sickle haemoglobin, KRAS sotorasib and KRAS features replace the ClinVar and superposed figures ([02823d6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/02823d6da076ae27b6f379ea7e22a73abcb97353))
- Launch dialog: a failed UniProt search lists no entries ([2927892](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2927892732e9938fe4a2e7f04e894b15da7b2a96))
- Launch dialog: the 1D annotation view launches without a structure ([7d38456](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7d38456a2bedae34ed156d09e5507647ac9c318e))
- Launch dialog: say so when no structure is listed for the gene ([c3acf19](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c3acf19608ff649cf250e88ff9e197d967ae9f7d))
- Launch dialog: say how many structure residues the isoform matches ([bace277](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bace27721a3e0658a126568a2154e3de56ee8f91))
- Launch dialog: say when the right-clicked transcript has no CDS ([1576a81](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1576a811518955bbb5778d8725112f7c6ef773ac))
- Launch dialog: one loading wording, accession label, Help label, Cancel ([1622b2b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1622b2b3eb6b86b7597da119295575d97ef0d30f))
- Launch dialog: drop keepPreviousData where it only made hazards ([d1399e4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d1399e4698fb598e5a4fa6ead18fc2a183a188be))
- Launch dialog: drop unread returns and exports, and a session cast ([3025db1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3025db133f5cd6f7d84e16cbe9221a2c9ee28479))
- Launch dialog: the 1D view waits for the default structure, and the gating is tested ([2cacd5b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2cacd5b5b1f3d0baec368de2e82063525b788f9c))
- Launch dialog: no isoform-match warning for a pair too large to align ([c4562eb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c4562ebf7066e477e06ee80f6ce97fab6676e144))
- Launch dialog: the isoform-match line counts chain residues ([8122cb3](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8122cb3aea67677d668f0664985069cb7cec8223))
- Launch dialog: Foldseek's footer button reads Close again ([1b78ff0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1b78ff0558b3fe7d27886cbe6bcb77ece6a4f764))
- A given feature is the transcript, and no gene or transcriptId is looked up beside it ([584fe55](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/584fe557c346d98340609306ca665804603f1936))
- Resolve the assembly once, and read a navigating view's launch assembly ([242dc4e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/242dc4e2b6e9c3089b75d14ff58003a912232854))
- Gene lookup: pass over a hit on an unknown refName, and prefer the genome view's refName ([a0e6a02](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a0e6a025f90be6d1d87fa5783a6d5caa419e6151))
- Remove capture-values.mjs and declare.d.ts ([4a95545](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4a95545611738368c4e3e7d310577ce9ddf2c973))
- One constant for the oldest supported host ([c714dfe](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c714dfe1673f9400dd9a225f4d54e3a538a94fc7))
- P2s_mapper asks RCSB, not PDBe ([d6557f3](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d6557f3a04a22f6555c7b2ff576252c08076b11f))
- Name docs/testing.md once in the testing rationale ([10f0ac3](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/10f0ac378018e4045316097b5e2e26329ab117ac))
- Drop the v4 stopToken leg from cancelling a superseded alignment ([35de9ff](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/35de9ff5286f956282dc5c254caa801934ed5a95))
- One record-list guard, and the annotation launch reads through fieldReader ([8a70044](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8a70044bc43c5d1b70e806a6a51315dc931ae56d))
- Warn when a gene or transcriptId is not looked up beside a spelled-out transcript ([ce2d108](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ce2d1082e14d23514e54f122831aad11ff371bfc))
- Take the session's assembly for a transcriptId or variant only when it holds one ([b4a5e0c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b4a5e0cb77b8657633f788a75a8ec0b6445d5ff2))
- Gene lookup: say which hits the assembly could not place, and keep a found gene ([c5753dd](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c5753dd1bfd57c2140c23b11370bb2d78d03d678))

### Refactoring

- Drop the unused formatSite, and keep file-local helpers unexported ([044d900](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/044d900a36955fc97ead25fd2ba8cf5abc652839))
- Drop addViewNotice and share ISOFORM_SUFFIX ([e57cc77](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e57cc772142b29f2d105bfa86510a8f18af29a07))
- Derive loadedToMolstar and molstarModelIds from molstarStructures ([63b5fda](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/63b5fda92e11dd8d07affce32c82af873020a6bf))
- Move the alignment decision into makeStructureAligner ([98b7183](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/98b7183bc86e595c8f7c2a3aefacdfc6964491dc))
- Redecide an alignment by calling the decision, not bumping a counter ([606d15c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/606d15cf717db828c556ac74d2719c6c77ce90a1))
- Move the per-residue track computations into residueTracks.ts ([30245c3](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/30245c39323f84f450265f6c2039e7e62536dc40))
- CollectPreset returns no modelIds ([40f51a4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/40f51a4d116abde207db41aa3a6b564b67b0e12e))
- Narrow the hydrophobicity color by its scale, not a cast ([3f8def5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3f8def5c20f1d5bea1c4db00c81a9f80755a18b5))
- The UniProt chooser's controls are one component ([60c6a94](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/60c6a94f3c4bcf111c03d6ae401310f6e21ab2ce))
- The file tab launches through useStructureLaunch, reading a file once ([7504149](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7504149c702b1084a807a87a0821bdcc04dbbb47))
- One RangeBar for feature and domain bars, reachable by keyboard ([9345cf8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9345cf8b503193c26ade0654e28efc445c2390d9))

### Styling

- Format the view-color idea with oxfmt ([c2ae3f8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c2ae3f8444c67a1c26bedc47a17ef0e06737d191))

### Tests

- Say what the AlphaFold model test guards, not the option it once guarded against ([64817b0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/64817b0049abee02c4083162447532d9ee6fe5bf))
- A launch-level feature skips the gene lookup in resolveTranscriptLinkage ([c8e7dc7](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c8e7dc74ddded9638029787c3d750f64e83e3975))
- The header row's Retry and remove buttons ([d24c9f5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d24c9f55213955e523ea8edc0a6d4f0ee7724769))
- The ink poll puts the panel's scroll back, so a capture keeps its first row ([713c7ed](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/713c7ed2f1bb173f98c6d22a628cf0a9d40ab6fa))
- The loader and superposer fakes derive loadedToMolstar from their handles ([bfbefd2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bfbefd2adea3049ddc41603c015eb1ea86fcdee5))
- E2e adds an entry by PDB ID beside the default row and launches both ([56035eb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/56035eb3ca69425e80fdc38decd6686bd59684df))
- E2e goes to a residue from the view menu, in 3D and on the genome ([2c8ceda](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2c8cedaf43964ad024c9ae5f4854f8fb82bc0b24))
- E2e retries a failed RCSB listing in the launch dialog ([05b30db](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/05b30db614eeb22246475ef66785572b876fe765))

## [1.35.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.34.0...v1.35.0) (2026-11-20)

### Other Changes

- The protein rows join the host's shared Launch submenu ([c958f04](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c958f0430b84516afcca099960fcaec5e7881c7e))
- Drop the one-click AlphaFold structure row ([b3282af](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b3282af63a2e88324b57d0ddc14efbfd4f7db509))

## [1.34.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.33.0...v1.34.0) (2026-11-13)

### Bug Fixes

- A uniprotId structure opens its own accession's AlphaFold model ([01f9e2f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/01f9e2fe5bcab2e4f3d8b80cc5c4f5e6adb4bf50))
- A failed structure download reverts as Mol*'s own did, and the docs say which launch opens which model ([bf8f290](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bf8f29016a4d91421a77801ca7eae96890f111e0))

### Documentation

- The root CLAUDE.md keeps only the traps a session hits before opening a file ([095ffa7](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/095ffa7ad572d103300bafffc43cc058a653ac20))

### Other Changes

- A label writes text beside a site, and mark none draws the label alone ([f0a42b7](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f0a42b7b7c504764c6368dea3e1b47e0d6671126))

## [1.33.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.32.0...v1.33.0) (2026-11-05)

### Documentation

- Todo for naming a complex's partner chain on hover ([fabfa20](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/fabfa204cbee814fba8e606e2e079e1207478199))
- A dataset of a site's own structures, from config to dialog and spec ([e884680](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e88468093cff51a7366c67b52235057423ad41c1))

### Features

- A config dataset offers a site's own structures for the gene in the launch dialog ([d1fedea](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d1fedea0792f009abd6d092f123becf1e6949fbc))
- A session spec opens a config dataset's structure by datasetId ([71e6a37](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/71e6a37b018e15b11f04a03f2d871616a7bd26ec))

### Styling

- Format the partner-chain todo with prettier ([d1244fa](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d1244fad87eee7d17e994181af3562dd4cfdbb3b))

### Tests

- E2e opens a config dataset's structure from the dialog, beside AlphaFold, and from a spec ([5c9b6d8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5c9b6d8d335360cb67e806d13b1d9a774c7c7a00))

## [1.32.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.31.0...v1.32.0) (2026-11-05)

### Bug Fixes

- The spell check reads GTPase as a word ([278de13](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/278de13083744541445728ee99eef462d1b1c3b7))
- Treat citrate, unknown atoms and bis-tris as crystallization additives ([1f632d0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1f632d0c8343ad490acb400bc912db9423c37de1))
- The spell check reads UNX, a PDB chemical component id ([ca6d8d8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ca6d8d8eb330a4654825aa164a2288586de0b5d1))

### Chores

- P2s_mapper 3.3.0, which describes PDB entries' partners and ligands ([bc8bb65](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bc8bb6534f82d115ec7c33ab10a027bd48e0899e))

### Documentation

- CLAUDE.md records why superposition aligns by the mapped chain and normalises by the shorter one ([d68e6f4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d68e6f47619aa5de22257aa1630c677d716a3fc8))

### Features

- Superpose each structure by one copy of its mapped chain, and fit a short or unlike chain on its transcript-matched residues ([82b4759](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/82b475998384c6fad1634b0bc50341bb51217b80))
- A residue-pair fit needs half its pairs identical, so chance pairs leave a structure unmoved ([2a2ad4f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2a2ad4fe3028c3f699282e0af2ce7557b4b64a34))
- One launch-dialog list of every structure for the gene, checked rows opening superposed ([4e63867](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4e638673ae9e0fd0538b5ee94495c62a87e0208f))

### Tests

- Check-demos asserts how each demo structure was superposed, with a 7OW4 peptide demo ([8268fb5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8268fb503aef82092695547b3926402281d50433))
- Multi-structure screenshots show 1YCR's peptide fit on its residues ([ba69d78](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ba69d7857af5b7d6959274f6077cc6dded52bdb8))
- Hidden-structure screenshot shows 1YCR's peptide fit on its residues ([d5cbeb1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d5cbeb19301ad610451691d725cb10ed449ae996))

## [1.31.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.30.0...v1.31.0) (2026-11-05)

### Chores

- P2s_mapper 3.2.0, which lists AlphaFold DB complexes ([ca7e180](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ca7e180fb952df809590707655d268c60b573cbd))

### Features

- List a gene's AlphaFold DB complexes in the AlphaFold tab and open one with its chains' UniProt entries ([2c45653](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2c45653b338e5e08e34b65f58383c9537121d152))

## [1.30.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.29.0...v1.30.0) (2026-11-04)

### Bug Fixes

- An alignment indel inside an exon no longer numbers as an intron ([70901a2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/70901a2b7c0bb9b677db652a9254bc8593da260d))

### Features

- A structure's report names its selection ([9cd9493](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9cd94931354caca2cd015a43fe57c09d881d4dfe))
- A track color's filter keeps only the features it names ([c1d31e8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c1d31e86f3c5007d9b6488de729796a448127ee9))

### Tests

- A relaunching e2e leg closes the cell its protein view leaves empty ([543e6dd](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/543e6dd033cfd00eaa95d0b1dd387a05e6f3a84d))

## [1.29.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.28.1...v1.29.0) (2026-11-04)

### Bug Fixes

- A remount retries a Mol* that failed to start; lookups wait for the structure to settle ([c936f48](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c936f48d38c68623d6393f609f758a90b28904e1))
- Report every missing or refused color member at once ([952deb1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/952deb16415256e1c3ba212866ec1bd2784deb74))
- A launch drops a camera or surface the view would refuse ([a38b893](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a38b893d7881e1087165ba0b8de82183e86c97fc))
- A VCF indel reads from the base after its padding base ([b4acfea](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b4acfea852fe9015ddd5064f553142dd0b9032d7))
- The exon hover names an exon as the legend numbers it ([8886cd6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8886cd68ae4d6a9fcfc60e60fe33caa952c7a62f))
- Clearing the view's camera hands the camera back to Mol* ([219e42a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/219e42ac716a2263eb8344baa01c5661c7ce7714))
- A launch variant is placed on each structure's own transcript ([233bb06](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/233bb064ca1dfe5af5ef516030db05baf368eac0))

### Features

- A launch carries a figure's marks, distances, camera, surface and style ([cc8c608](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/cc8c60859af26162a4c4ca5e238202c7b533e61b))
- Notices apart from the view's error, a report, and residue lookups for scripts ([54b5157](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/54b51577c99a2ad6ec531df760550257a05e58c2))
- A script composes a figure at runtime with applyFigure and currentCamera ([1189a7f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1189a7f345bcce12d356a20c4c25c74b2485d4a5))
- A variant track paints the structure, by count or a named INFO field ([145dfb9](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/145dfb99738dc7bb82aedad4758449235d64a3bf))
- A variant launch key places a genome substitution on the transcript ([2386b45](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2386b45abc34d2f03f671be912b55c073c17c33b))
- Color the structure by exon ([8e91d00](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8e91d000f4c5d4d1961bf6a3e8fe5ed25362b1cc))

### Styling

- Format the figure checks and their tests; the variant/track/exon idea has landed ([0467df6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0467df6c0cb47db99641cace67b7de3a4baa9f36))

## [1.28.1](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.28.0...v1.28.1) (2026-11-03)

### Refactoring

- AlphaMissense through myfetch, Foldseek hits through foldseekHits ([9eb0656](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9eb065678edaf68f47d0bef019156fcb2268a0a4))
- Take the generic helpers and typed coordinates from p2s_mapper 3 ([f509369](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f509369a107b42b523d14f3085afa58cc929d881))

## [1.28.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.27.0...v1.28.0) (2026-10-31)

### Other Changes

- The docs check reads entities where structureSequences stood ([c832f07](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c832f0786d79442f56af79f71fa7d77d3adbb50f))
- Test that every view type publishes showLoading ([015381b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/015381b2f3c36893ff0d7b72a3e8c9e12912aeda))
- Bump @gmod/tabix to 3.13.1 ([b14baf1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b14baf1765a2678b8ee918bcacbcf3aa8b6395a0))
- Build against @jbrowse 5.0.0-beta.19 ([d06497d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d06497d0a60cb4a2fc18d6e4ed1c5fb9e3b43e4b))
- The bundle binds host imports through core's hostShim, floored at beta.18 ([4d2d163](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4d2d163218f5a11e2d48077b0d18eeed018ac886))
- Unit tests fail on a reported contract violation ([b11ef7d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b11ef7def30d5916ca18f3819bf9c3b1addb06c0))
- Read the session's highlightLabelsVisible as the boolean beta.19 types it ([8c7ddb8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8c7ddb8c6e346b6392a5eab81d20abb62be6fbef))
- Every React component is a mobx-react observer ([f33e230](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f33e2307b748ea502178a14f1184abf3bf0a6117))
- Lint src with display-kit's conformance rules ([7065eca](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7065ecac16a3ca9d937396f333f18ac290a8c781))
- The floor check builds against beta.12, the documented oldest host ([ac4a55e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ac4a55ed9594e3dc27a585acf34c0f6ceac365ae))

## [1.27.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.26.1...v1.27.0) (2026-10-28)

### Other Changes

- Read msaview's domain color as a channel, scale.names as the labels ([256042d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/256042d6d2b1c2ef7149bf7bb2a7fb7c4ce15c66))
- The 1D view's tracks paint through encoding.color, the facet orders by sort ([e46a9ee](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e46a9eee291aac06eaa113d5443fbfd83524058d))
- Type the UniProt channel the 1D-track test reads ([bf11323](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bf11323cd76a1e4bf36f7be8861d298349802141))

## [1.26.1](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.26.0...v1.26.1) (2026-10-26)

### Other Changes

- Mol* edits share one lane per plugin, and cells drawn on a hidden structure start hidden ([4fe8a54](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4fe8a546ddde5af8c2a7ba5f234bbcc3d741cd79))
- Removing a structure renumbers the marks and distances that address the rest ([4a47d30](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4a47d305996fc3ff651863319ab441c7eeb22f82))
- A ramp whose domain the data half fills can no longer reverse or throw ([406f7f8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/406f7f8861bb9bb7c9c01ef1ca196852fc111c1b))
- The launch dialog refuses a PDB ID RCSB lacks and a file that failed to read ([446bba8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/446bba868bec902396504eb79c065293d425dee2))
- A launch checks the keys that link it to a transcript before using them ([34c8dc1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/34c8dc14bdb1d4923fbbede6fb479dbf9d4a29db))
- A right-clicked isoform opens its own AlphaFold model ([d6952ee](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d6952ee2b5d3b85b17b5494b3403ece4049efb09))
- Order normalizeLaunch's type imports and format resolveGeneLaunch ([010da04](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/010da04ce0286b77d4b3122068536944cfb04814))
- Smaller fixes from the review: pLDDT, the track color dialog, ClinVar, labels ([c15686d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c15686d8dc18bf78e02e1eab318afb2931cc9e51))
- Reshoot the nightly e2e references; the e2e config turns host analytics off ([879d06b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/879d06b49312b7ac7bb69d7f31a7f0624d21f46c))
- Type the review's new tests the way the test typecheck reads them ([d3eb8bf](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d3eb8bfa204c2e735fa6c6ece89eb552a4eef59e))

## [1.26.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.25.0...v1.26.0) (2026-10-22)

### Other Changes

- A structure draws part of a chain, through a filter of field predicates ([8994ab8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8994ab86ca72cf21ee91402414bd0a25f7586b53))
- Say how a filter and chains combine in words the spell check knows ([7f020f1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7f020f188d511075ff4481ecb9a20b9c8124ba80))

## [1.25.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.24.0...v1.25.0) (2026-10-22)

### Other Changes

- Marks speak the mark display's encoding, and a mark can draw a whole chain ([6b77ef0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6b77ef0740c34d0d75fef72eefcdf8ba7f07d6df))
- A session's marks and distances are checked, and a chain cartoon matches its neighbours ([9eeec05](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9eeec05bc70e1daeb41b818838116c167a68ffc9))
- Sessions written with the 1.24 mark spelling load in the encoding spelling ([3c3f693](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3c3f69330e9a698970c20f8e250b81719b40d5d3))

## [1.24.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.23.0...v1.24.0) (2026-10-21)

### Other Changes

- Figure session doc: plainer title and chains wording ([950b035](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/950b03547da4f3fb8b643d09103c61e1241e01ae))
- Ready marker waits for the color field's values and their paint; occlusion figure style ([b9c31bc](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b9c31bc09186e44ad44d8ef5642d338247425586))

## [1.23.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.22.0...v1.23.0) (2026-10-21)

### Other Changes

- Color a structure by a genome track or per-residue values ([82049f7](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/82049f716d6480a42ed9d85ed2d217108b0b431e))
- Saved camera on the protein view; highlight spheres take the color at full opacity ([4c4e171](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4c4e171acfee320fff95b66bab899e584515aeec))
- Draw only chosen chains, and a translucent molecular surface ([7d809b5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7d809b5721c2c9e68d9a406d0c0d7e78bcda8529))
- Ligands draw orange under mapped-chain coloring; surface and color runs no longer race ([e110c6d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e110c6d3d22f328a505fec4ef16835ef7f726328))
- Declared distances: dashed, labelled in angstroms, between two sites of a structure ([cf3eccd](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/cf3eccd780f0fcd206fa2ca0f601c874b49a900d))
- Residue marks: draw any site of any chain as spheres or sticks ([51e6ce2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/51e6ce264b83a8f52cbf5d414308df8bd4372eeb))
- Distance labels sit on a white backing and the dashes are thinner ([1bd13d4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1bd13d4e84d9af2de1a5119c42958b10feb1a3e2))
- Silhouette figure style; distance labels sit beside the line, dashes thinner ([7822765](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/78227655ddc6a93750e9af39c877dcd50ed31b6d))
- A highlight label's {aa} names each structure's own amino acid there ([24e1b7d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/24e1b7d3527ab9e0955dbd9e151a90e04ca6e01a))
- A color run leaves residue marks their own color ([dc094e6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/dc094e6b419d55e09a9154f424a982292d7eb9c5))
- A protein-change highlight label reads in 3D as each structure's own residue ([a0ed3d8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a0ed3d8198e6551d8b4d3b67fd40903653a875ba))
- Distance tests run without a canvas; the same-atom check compares atoms, not objects ([181375f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/181375fa92a0c213c2e1c561cb59095b94581179))
- Type the distance test's atom index as a unit element index ([85bc746](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/85bc74630b4cd9bd1a0a593b171508618a21de76))

## [1.22.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.21.0...v1.22.0) (2026-10-20)

### Other Changes

- A highlight's label goes on a copy Mol* sees, not one hidden behind another chain ([492a1ec](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/492a1ec837afdde6ede4bad0ba1a99c9436c6d27))
- Sort the session-highlight test's imports ([26a00f0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/26a00f0edad17a8cb016cca072cf03d692d86044))

## [1.21.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.20.0...v1.21.0) (2026-10-20)

### Other Changes

- A labelled residue draws on every chain, its label on the copy nearest the viewer ([ce83da8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ce83da8a489b68c6367c930e47a95f60ea566e16))

## [1.20.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.19.0...v1.20.0) (2026-10-20)

### Other Changes

- Bump p2s_mapper to 2.4.0 ([c766aea](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c766aeacb7286bb907aada1048a8cbd84b0aa248))
- A labelled session highlight draws its residue as spheres, with its label over the canvas ([9d1d7e5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9d1d7e5a38e6747b75465c542eefe20443b077fd))
- Refresh the nightly e2e references, which still drew the removed waters ([9e9a6d0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9e9a6d03fa029ff459b33eec5c479e2f6c03e048))

## [1.19.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.18.0...v1.19.0) (2026-10-20)

### Other Changes

- Put the mapping test's alignment rows in p2s_mapper's order ([e72456b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e72456be0bf11470654f1ab8a72554e699fcc159))
- Make the harness align and rank chains as the plugin does ([1cdbae0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1cdbae06e296692276f514e77c07e71c016b88bf))
- A structure's assembly is a choice: another biological assembly or the deposited model ([8ebac32](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8ebac32f4b67e70d9eb038d77ec010e6cdfb9fb6))

## [1.18.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.17.0...v1.18.0) (2026-10-20)

### Other Changes

- A session highlight's label follows the camera to stay in front and unclipped ([39ef666](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/39ef66660b64c61a77963bb5d97ce7b098f7862e))

## [1.17.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.16.0...v1.17.0) (2026-10-20)

### Other Changes

- A session highlight's label draws in front of the structure ([445fdaf](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/445fdaf48b98fb4121af00fb68cf7e84cdec7602))

## [1.16.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.15.0...v1.16.0) (2026-10-20)

### Other Changes

- A session highlight's 3D label leans off its residue on a tether, sized to the structure ([9320608](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9320608179fca311072dfa37492ac72c2cfb542f))

## [1.15.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.14.0...v1.15.0) (2026-10-20)

### Other Changes

- The session's highlights label their residues on the structure ([1ad894d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1ad894d0ccb815562ca2f1d59804ad383731a163))
- A session highlight labels one chain of a homo-oligomer, beside its residue ([f6e044a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f6e044ac4f9f3fcc5058894b7ce70c8f9778d544))

## [1.14.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.13.1...v1.14.0) (2026-10-20)

### Other Changes

- Drop the crystal's waters, and draw site side chains thick enough to find ([62395fd](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/62395fda9d77a9873b6adf16792fae2a8582cf05))

## [1.13.1](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.13.0...v1.13.1) (2026-10-20)

### Other Changes

- The AlphaMissense ramp carries its title again ([6ec151a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6ec151a30f5b0327a67e1ffe363d09a7a8ee718c))
- The 1D launch requires assemblyManager.has ([8b90713](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8b9071390c9d3715d6bf84910daada2fcde68f7a))
- Delete the ClinVar wrappers only tests called ([bf634a3](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bf634a3f0e00abdc88c0cdfe9fd738ec50d0c4c5))
- Move literalNaming to test_data; delete ResidueField ([4ec3c8a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4ec3c8a9aca87bcca7394d88efb1bc2e55eb1f0b))
- Unexport FoundGene and TranscriptLinkageSpec ([21f8ef4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/21f8ef4d042ea269fea116797e636887eab2893e))
- Import the Foldseek client from p2s_mapper directly ([930fab8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/930fab8c5edb9806994ce0a9683e4ffd4ded92b0))
- Move plugin-linear-genome-view to devDependencies; drop test:watch ([3b8f013](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3b8f013c72a9eea2aae3251a3227e7e3467964a6))
- CI checks formatting through format:check, as preversion does ([b9760aa](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b9760aab6c46e44f1a3d0a8f8d0c2c323babde08))
- Build dist/config.json from the harness config ([0bf1fc1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0bf1fc104df9de49ce72585456882eee9f1fccea))
- Host-compat boots the oldest supported host, the newest release and main ([e3b44ce](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e3b44ceea9140bf4be28c97e8817e93aaff622fd))
- Check-demos rewrites only the store's esmUrl entries ([7f05875](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7f058757183ba8b24a953696803d311301476f67))
- DEVELOPERS.md names every host the probe boots ([769639f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/769639fe7cabab8215603a337f3299037be1d475))
- Refuse a color scale that cannot paint at setColor ([0619cb0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0619cb0675984a79fe9f9d81e04c377bb2a15aee))
- Show a Mol* commit's failure only while its plugin is the view's ([1dbe91e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1dbe91e69e74bfd59c048d953b2c2df38eabd929))
- Put every structure down on an alignment gap click ([8e2cb5c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8e2cb5cdb91350db03b4ca6072952ad5398f9a98))
- Center the genome view on a residue range's middle ([de2cb3e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/de2cb3e69c8f61f1a9725e62071dc631e18feef4))
- Fail a load whose preset builds no structure ([d2e3548](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d2e3548ba992ebed6412dc2cd09e459a8849543a))
- Report a failed Mol* interaction subscription as the view's error ([78f7b7f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/78f7b7f722ec54ee85f9bfeb059fed87ab87f374))
- Drop an accession the domain range gives no color ([c4d3d3a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c4d3d3aed7f585800e5dd0a144b08274bf559844))
- Keep a UniProt note's raw text when its escape is malformed ([1b383b5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1b383b54ed7588bc44db8e660834f65468c3fb49))
- Load into a swapped-in plugin without waiting on the old load ([76791f0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/76791f08371b7ddf516e19700beb5d12c5080798))
- Pin that focusResidues stops waiting when its structure dies ([2f2d2d7](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2f2d2d762321ddb2931f79f2a389eb4d1d2a5424))
- Drop the homodimer claim from ResidueTarget.entityId's doc ([4dfec60](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4dfec60c6d517f0f059f576ec2871a6d5d6a68fc))
- Read entities where structureSequences stood in for them ([7aa5dc0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7aa5dc06c834bb26846034252f61f44ae59c7f16))
- A failed spec launch throws and removes the genome view it opened ([338f3b0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/338f3b08ca1198b8b7eb89cd987c5c09dc767a49))
- The 1D ClinVar track races its whole read against the timeout ([f756f65](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f756f658f05c8db686d0460ee65166e7bc3c0195))
- The launch dialog opens the canonical AlphaFold file when the API is down ([349825e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/349825e04eca8797594cf5b2338fe12bc13ba704))
- Type the AlphaFold fallback's reason unknown and update the search hook's mock ([5a8bb2b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5a8bb2b86d6539c1ab05d13685c8d43c42941077))
- Open AlphaFold structure runs one lookup per gene at a time ([7b1153f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7b1153fa74d5d87f347f987858be311c96078cc6))
- The launch dialog takes a checked genome view, not a cast ([5061523](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5061523b3a08d32dff6baae9a575e7e2c0e52540))
- Decide a structure's alignment in a pure function the autorun dispatches on ([6bb9627](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6bb96276103a0849604166a5ae77e9e8e81d8006))
- Read a hover out in a pure function, its codon through p2s_mapper ([88bb0fb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/88bb0fbfa578763060892a2aea10e16860170cae))
- Settle an identical alignment's failure into setError; realign a stale import once ([0eaa9d0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0eaa9d01032e7f0252ed52661197790e5aee689e))
- Review fixes: legend labels follow the drawn domain, one lookup per view and gene ([e625e92](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e625e923d1677e8cb7e160475ae9798013605c31))
- Paint a reversed linear ramp again; refuse only a mid outside it ([fb78599](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/fb7859933dded525d6f2fa852a1272fd5d8e1317))
- Typos allows the deliberately misspelled hieght spec key ([2383a16](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2383a166929cf971391850b8508c98e2932ab014))

## [1.13.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.12.0...v1.13.0) (2026-10-19)

### Other Changes

- Spell color the American way, and a feature-track lane a row ([2142e20](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2142e20c7beb6cfb338b287612cb471dfd3d8530))
- UniProt feature types and the 1D ClinVar track paint through color objects ([2c9d89f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2c9d89fabdf9046d99b66a3452e803a8cbdb9cb8))
- One color object per residue field ([2a75b24](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2a75b24725fda1ca139247389fcf3d363b9b06fd))
- The view's colorScheme enum becomes a color object ([46a7322](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/46a732226ee76c68c79b77692d20b1f03dd31681))
- Title the 1D categorical keys; the AlphaMissense ramp leaves title off ([7694da3](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7694da333da1be6ebf4fcc1e41ce2af2c0250d32))
- Host compatibility: the oldest host is 5.0.0-beta.12 ([4937f63](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4937f634045fac0ced5458778c3335e58007945f))

## [1.12.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.11.0...v1.12.0) (2026-10-19)

### Other Changes

- Draw alignment sites as side-chain sticks over the domain cartoon ([9481ec3](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9481ec345c46a10e31df24b343acae41ce5d3d01))
- Overview rows from the alignment above the UniProt tracks ([620fff0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/620fff04408b4b326dfa8566a48895f5ef2fa00c))
- Atom marks draw a site residue in the site's color ([c335caf](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c335caf6461bd32fe1a18d992ca82efd038b08d3))

## [1.11.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.10.0...v1.11.0) (2026-10-19)

### Other Changes

- Colour a structure by the connected alignment's domains ([950219c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/950219c6582ea574afddb3ae6d09557d6bbb4920))
- Document the alignment-domains colour scheme ([e888947](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e888947274f7cb5d15f6fc922ba01c0a859a67f6))
- Pin domain placement for a CDD site of scattered and split codons ([1dc6c5f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1dc6c5ff5bd8b50e64c9e8e72fc47d5c008b0642))

## [1.10.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.9.1...v1.10.0) (2026-10-19)

### Other Changes

- One UniProt features track sectioned by type in the 1D view ([cc9950e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/cc9950e2b19aaf2921671477aa5924682cf57456))

## [1.9.1](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.9.0...v1.9.1) (2026-10-15)

### Other Changes

- Take the Foldseek client from p2s_mapper ([bee2e4a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bee2e4a954eafc7f56758171a592257a628dd18d))
- Park the ggprotein3d idea: p2s_mapper tables and static 3D figures in R ([b1ccfa0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b1ccfa04755602c7039c2fdab93512c01037e6bc))

## [1.9.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.8.0...v1.9.0) (2026-10-15)

### Other Changes

- Load the protein view's model, dialogs, launches and aligner on first use ([79816c7](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/79816c7869a6d111602c766314ab3545fdd5e06c))

## [1.8.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.7.0...v1.8.0) (2026-10-11)

### Other Changes

- 1D view: a ClinVar track from NCBI's VCF replaces the EBI Variation track ([ac7b6ed](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ac7b6ed1d289ad47bd36d09fdeef5d91f079d876))
- Find the ClinVar track by the host's test id; picture it ([ff5f8dc](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ff5f8dc5dd4b93d615d21dd892806d6b9503fc43))
- Update dependencies ([1c18548](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1c185483db061ea00e44e7f4fbdca97294ae4cad))
- E2e screenshots after the dependency bump ([4b3e38e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4b3e38e40262f0c347feab70c4235dc968a91aa7))

## [1.7.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.6.1...v1.7.0) (2026-10-11)

### Other Changes

- Read PDB entries and entry lists from RCSB instead of PDBe ([a3e1238](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a3e1238129b0af7c71c052aae5e4983365886775))
- Take p2s_mapper 2.0.0; record why PDB metadata comes from RCSB ([dbbdecf](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/dbbdecf1ae6339028e68a57c52becc1f42426012))
- Wrap CLAUDE.md ([be02d46](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/be02d46b609c0c3743867e6e73549ed7ff7031fb))

## [1.6.1](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.6.0...v1.6.1) (2026-10-10)

### Other Changes

- The 1D view spec and the variant colour schemes shipped in 1.6.0 ([c72bbf6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c72bbf6e0b16233dab236e5d1100b0b594ebb7b2))
- Give the watch build mutative's production build, so the README figure's console is the host's ([a269818](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a26981884355920deb21f3d34d6518f3cdf389c2))
- Name the url in a "Failed to load resource" complaint ([0667b02](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0667b02b694fe2550a97a78edbba68614f298d95))
- Format browserConsole.mjs ([0c746ca](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0c746ca448987633ac10312d47f3d4cdf79c2119))
- Read the clinvar scheme from NCBI's ClinVar VCF, placed through the transcript ([ad54635](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ad5463513d608f04eba241dcd46ee48706b03cff))
- ClinVar colour comes from NCBI's VCF through the transcript ([fa0f0f0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/fa0f0f0cf7b52c825d7290f3aa19a743f6c2a3e4))
- Say so when the build is wrong, accept NCBI accessions, keep hg19's chrM out ([3e54d63](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3e54d638ac3612b3268ded466776bf275e7e37c9))

## [1.6.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.5.0...v1.6.0) (2026-10-10)

### Other Changes

- Search UniProt by an NCBI GFF's GeneID (p2s_mapper 1.4.0) ([4b2ccae](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4b2ccaeb19de480a92548a5fa0cb3d9c4e5b2c10))
- Colour a structure by AlphaMissense or ClinVar per residue ([06e994a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/06e994ad82dd25885a13f528e3d70c43110de5c3))
- Document and demo the variant-effect colour schemes ([e5331f8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e5331f876bcb5e27bf0f4971b24f0178c40e612e))
- Keep variant-effect colour out of readiness; retry, time out and guard it ([d277313](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d2773133b0060dfaa0cf1087bc124f50490cc162))
- Open the 1D protein view from a session spec ([7f29f89](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7f29f89b517859068a4fbe237d82c79d629c5628))
- Wait out a 1D view's tracks without the host's preloads; pick the isoform's transcript ([d785df7](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d785df736fd95935f89c0f503fd10198db0a6976))

## [1.5.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.4.0...v1.5.0) (2026-10-10)

### Other Changes

- Bump deps ([f28f281](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f28f281a5f0ae822361a45fb64c9cbbee3699a25))
- Host every demo on main so check-demos covers it ([0cde1c1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0cde1c14283045efa4896eb16570416bc8bd948a))
- 1D protein view maps only the stretches two isoforms share ([bad2798](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bad2798d7036ff4d4710a539fe025a0309111493))
- Let MANE Select break isoform ties in the gene launch ([39f2c12](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/39f2c12fd68adee4677c219ec51dd97efe0b2954))
- Add a BRAF V600E demo across genome, alignment and structure ([364118d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/364118d7680286a98c44da5860a317f5a2f02551))
- Keep a homolog's 1D alignment whole; take MANE's identifiers after a non-coding pick ([85ec54d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/85ec54dc126a29b256e945bf102a87ce6ce57de8))

## [1.4.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.3.0...v1.4.0) (2026-10-08)

### Other Changes

- Read a PDB file's EXPDTA before drawing B-factors as pLDDT, and fail an empty structure ([524c2c1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/524c2c127de6cb78d0424fbd79ff6bebed60fb2b))
- Grey nucleic acids under the hydrophobicity scheme ([978b281](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/978b281fdd21fb0ce435c0c0d7ac989a50a7f854))
- Resolve selection ranges as intervals, and stop a transcript range waiting on a mapper that never comes ([02ef808](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/02ef80833a83bd7db28da732a061f1684ffd612c))
- Survive an unmount during the Mol* download, apply a controls toggle made meanwhile, and floor the canvas height ([ebbbf6e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ebbbf6e2ffa7c31cd36d660c5c7aa7144899f76a))
- Stop the launch dialog ranking against the previous structure's chains, and retrying a failed fetch forever ([4a8eb20](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4a8eb208ca49ee96de6bebec8fab2bd11d79d91b))
- Hold a launch on an invalid PDB id or an empty Foldseek query, and fix three release-tooling gaps ([36d1aaa](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/36d1aaa23183774058ff6f7f7b6f81987322c718))
- Send a PDB entry through SIFTS whatever accession sits beside it, and resolve a 1D hover and a gene lookup by the connected view ([361072b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/361072ba5a5ea8869eab1e126083fda57bb35c93))
- Open the add-structure and manual-alignment dialogs through the session ([fe0cbdb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/fe0cbdb6f22d5751e66f026ab4392a3a103b102c))
- Tie the shipped Mol* css to the installed Mol*, and make the probes prove what they checked ([ab43afb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ab43afb7287a3196a90648f05d82d40c14022f4f))
- Write a structure hover once per residue, and drop dead parameters and two unreferenced config files ([481f46d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/481f46dad54fc7097e5ecb183d5c625a3e1360f4))
- Validate a typed UniProt accession, hold a launch already in flight, and say when UniProt failed to answer ([fd4f3ab](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/fd4f3abd8e3dc7210cdcb39117c1bfefdbee24ff))
- Drop four dependencies nothing imports ([84586b0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/84586b05feb15bc231ab2a1a2ce1157110cab202))
- Align a 1D protein view's transcript to its UniProt entry instead of sharing one index ([5f5e2ef](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5f5e2ef84e9b37209129e0e03be031924f3a724b))
- Withhold UniProt features from an AlphaFold isoform model instead of misplacing them ([6433a1b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6433a1b72e3dd87121ee69da74d34890657dbd16))
- Run a 1D protein view on the host in the e2e ([6afe6b6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6afe6b627ab63545547de08fa6cf985693e8c349))
- Drop a second guard for the published-mode probe, which main already handles ([1a49671](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1a49671b5ac2882eff5784aa450bd110359b7ab6))
- Hold a File or URL launch until its structure is read, and clear a launch error on the next try ([5e0f542](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5e0f5429d4f7a570ebca5e9936f76780614d3c3c))
- Make an alignment-panel click one selection for the view, and stop superposition hanging in a hidden tab ([47f388c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/47f388cb387f7599395318cbd37ee8584902bdf2))
- Fail a missing chunk in the candidate probes instead of answering with the entry, and clear stale tooling ([d292d8f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d292d8f482a31d870ed8b048f8c50d9aee8d6800))
- Keep ignoring per-version screenshot directories ([0e39472](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0e394723f2f8044b2941cd57391423d79a10b67e))
- Clamp a declared trackHeight where the lane height is read ([b95fd0f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b95fd0fd1aaddf3868f7cf434cca3f31c50bc1cd))
- Make the Tune menu report what the view does ([5abfa3f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5abfa3f55d134c007f8cfe57bf68797d2b4ea8fb))
- Document which settings depend on the alignment panel and which persist ([710b9da](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/710b9da21df6a5b7e8dc756670aaf42aad1d88c0))
- Normalize a protein view launch before it resolves anything ([cb8fb72](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/cb8fb724d37b43e5e3a8aad8ad0f2e446c7f8a29))
- Say what a transcriptId lookup needs, whatever structure the launch names ([37ea4f7](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/37ea4f7a298b4ef0c9f753fa7e3c76039dd7d037))
- Document the order a structure's sources are read in and what a launch reports ([1c23037](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1c23037cd6ac52f2b5ec1f420fd4ed327d329c70))
- Carry a 1D protein view's tracks on the view instead of in sessionTracks ([11d2db9](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/11d2db9f86dc31671d852dc65d7c2b2a2a2325e9))
- Give the e2e an ordinary user agent, and wait for a 1D view's tracks before reading the console ([568701a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/568701a1c2e22eb75bad91313c7f2437e3f80bd7))
- Require the assembly naming a hover is compared through, and pin the CI drift ([a821af9](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a821af9265d7452a2363f2e0b8477d023360afcb))

## [1.3.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.2.1...v1.3.0) (2026-10-08)

### Other Changes

- Add a resize handle that scales every feature-track lane ([f26727e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f26727e081451c60dcc2026a62051e9262cabdb1))
- Probe the published bundle without crashing ([be864fd](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/be864fd5a964856c755585f54a73e80e7e3620bb))
- Clip a UniProt feature to the residues the structure has ([872ba4f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/872ba4fa0dac57105b2ec4bdbc2144cdb7bb9ec2))
- Place feature bars as fractions of their row ([9e8096b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9e8096b01f05dc4e605ccb8123b2f4cbbefbc7f4))
- Refresh e2e screenshots for the track resize handle ([94e48c6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/94e48c6d5e000b86a31b901bc120a409fe72ba10))
- Allow the host's unused-preload hint in the console gates ([eb5c65d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/eb5c65d0e184cd33693c914ad7761f910cf11bfe))
- Bump p2s_mapper to 1.2.2, which looks up YP_ RefSeq proteins ([4a1002f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4a1002fef9ea2c96b4a6be74b2dae4c441d89fbd))

## [1.2.1](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.2.0...v1.2.1) (2026-10-08)

### Documentation

- Gene-name demos on the mouse and yeast hubs ([77640bf](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/77640bfad9cd56b1b203a6b20990f5b83913d220))

### Other Changes

- Read the protein's UniProt and RefSeq accessions off the CDS record ([c3503e4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c3503e4058edec2bd951721024304223ea22b73f))
- Bump deps ([9f6761a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9f6761a99dfe127325187672d6aa94c91864876e))
- Bump p2s_mapper to 1.2.1 and add bacterial, fungal and viral demos ([2c51104](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2c511045ad5f21c90f0c4035677b2605b8dd275f))

## [1.2.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.1.0...v1.2.0) (2026-10-08)

### Other Changes

- Bump deps ([cca26b6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/cca26b6780ed3fbad8b9892e3d0ef0177e698114))
- Resolve author residue numbers on a structure no chain could be aligned to ([5a16cb7](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5a16cb7e27ab4dca31545348273942d80d046c6b))
- Fix three launch-dialog selection bugs ([64becf9](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/64becf916e5f3c1da3a9121989900b146338962e))
- Add a one-click Open AlphaFold structure item to the gene context menu ([9da92f7](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9da92f72b4b290308352bd359637e15aadd093d6))
- Launch a protein view from a gene name alone ([08d9bf5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/08d9bf5a7063f90793a032d6a9e6de917a98b353))
- Validate ids in the add-structure dialog and drop finished notes ([d83558a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d83558a61e24e9d4dc4b0526ec786d4485078cc1))
- Keep a gene launch working when UniProt is not needed or not answering ([175d62f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/175d62fa6dea10c8acba59dc1d0ce4b98758c7b3))

## [1.1.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.0.1...v1.1.0) (2026-10-05)

### Other Changes

- Triage agent-docs into todo, ideas and reference ([523c67f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/523c67f9ed061e88a3d5ce0ecd4e664e9559e7a5))
- Split a launched protein view off with the host's moveViewToSplit where it has it ([b3fee2a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b3fee2a47f7f613d7f65e3a183bf073a439ae824))
- Format the triaged agent-docs with prettier ([685884d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/685884de669bdbb93dbe524ebd43c68cfcf94331))

## [1.0.1](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v1.0.0...v1.0.1) (2026-10-02)

### Other Changes

- A failed structure no longer stalls the view or retries on every rerun ([1d18025](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1d180252367f6cc626b3a8339554d50cad231e22))
- Hovers stay on the mapped chain; focusResidues works without a transcript ([c1e2745](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c1e2745f8e1650759e14d2374ed8c38d69f93667))
- Launch dialog: lookup mode sticks, cleared accession clears the model, typed PDB ID launches ([d0c8408](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d0c84089f9fbdba6e5e62ad6f4e1fa7b906a9aa8))
- Re-align goes through the superposer; bad stored settings can't block a view ([e620b5a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e620b5ae28f902a245fe668b968685ec4498da00))
- Manual alignment imports into the open panel's structure, checked as the model checks it ([ab9b2eb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ab9b2ebd5204e5733edc83ca76f108f2c77c0eff))
- Host-compat fails on any probed host failing ([1ef7386](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1ef7386bdcd66525c0b855938518cb86ef694187))
- Drop the UMD-era devDependencies and the one-version e2e plumbing ([704a2f5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/704a2f5338708df8c981bfb387fac24469ca7838))
- Probe scripts read JBrowse 5's session global only ([16cf367](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/16cf367ab5973a7d5e24d1b3bc3eb410b73b7011))
- Per-structure show/hide toggle in the view header ([c377b20](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c377b2005c55280e3d4d9fa474871f68ab60f041))
- Typecheck the unit tests ([ecf141f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ecf141fb02776455289577428830d10376dc4694))
- Re-align during a superposition is tracked and not overwritten ([f2c666d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f2c666dd80b9a1042d9a9011441e10e92e526218))
- Hide toggle can always be undone; focusing shows a hidden structure ([ddf2ea4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ddf2ea44365b05a2453ae75592770fd5ddecfce0))
- Foldseek reports a rate-limited or unknown poll status at once ([6974937](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6974937b2f2e16c951dcec3ffe5795ca6e12dad6))
- Drop TEST_JBROWSE_VERSION; the e2e runs on the nightly only ([48abd19](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/48abd195a78d2f1e64afad90d8f673c5387e9f1a))
- Refresh e2e screenshots on the 2026-10-02 nightly ([6ad20bb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6ad20bb1e0d348d2e10da978daed80037ec830b6))
- Structure's creation type is the spec, pdbId included ([36e0d5c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/36e0d5c2d1689554df1c24e5f90edf364ff8919c))
- A structure opened without a transcript gets a chain picker ([65d1b5e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/65d1b5e2600ae799dda12c143bd5ad7a810d2699))
- A standalone chain switch clears what a chain pick clears ([ff9326d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ff9326d2d5a8d1e8f04a06387e0f57e63b176076))
- Hiding a structure survives Re-align; a standalone structure picks its chain ([f6c7ce3](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f6c7ce35565dffa5fb9d81f80cc5863df53d882a))
- AlphaFold and 1TUP superposed, and 1TUP without a transcript ([279b6f1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/279b6f19f78d9d8ce3005e143779801c769d0e0c))
- Reformat two docs so format:check, which preversion runs, passes ([d5af122](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d5af1226ea5103bb0c349cbfe8417ebb81cf5ca3))
- An imported alignment onto another chain clears the old chain's selection ([b945efa](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b945efa4cbbc64bf121f2f1320761ce01f695e8b))
- Superposition reruns when a structure is swapped for another mid-run ([1ef710a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1ef710ae81b0718e4e993167e2b5682df78d9059))

## [1.0.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.16.0...v1.0.0) (2026-10-01)

### Other Changes

- Drop the code paths that existed only for JBrowse 4 hosts ([5bb1ebf](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5bb1ebfe1c2935a38588c1ec5ab87cc6dfd9331d))
- A session-spec test waits for the protein view, not for the network to go quiet ([4064ae2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4064ae27afb013fad010be99f4596adebef257ea))

## [0.16.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.15.3...v0.16.0) (2026-10-01)

### Other Changes

- Ship as a code-split ES module for JBrowse 5, and stop building the UMD ([6bb168c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6bb168cbe391c630ce7ce6e00571f6b0988d3628))

## [0.15.3](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.15.2...v0.15.3) (2026-10-01)

### Other Changes

- The AlphaFold confidence key names its bands rather than printing the nudged cuts ([435fe0f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/435fe0f86dc31837013948f65b5a5c7a3bba810e))

## [0.15.2](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.15.1...v0.15.2) (2026-09-25)

### Bug Fixes

- A launch spec's showAllFeatureTracks reaches the view ([93838c5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/93838c50d79ce2c657243404e3864b872d8a69cd))
- Only the sequence rows and ruler select on click; the match highlight sits under the selection ([9741543](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9741543ea2473482a47cd2ce4003286e52daa601))
- A structure's status wraps rather than truncating, and a narrow row shrinks its picker ([f5aa361](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f5aa361445a3ca445ac0bb2416a994ed5d8e4075))

### Features

- Fold the alignment panel's title rows into the view header ([be5f866](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/be5f8669493743d1db972d0dce5a31f38e1c6b2b))
- The view's controls share the structure rows' line, and a hover reads out on its structure's row ([279f2c7](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/279f2c7a2f98f9213bc0472ae03d2994bc6acd48))

### Other Changes

- More ideas ([a555441](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a5554413d39dc452040b91dd58c048c89ab0a451))

### Refactoring

- One row list draws the alignment panel's labels and tracks ([646c289](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/646c289834c4c4606b4315a70114fa0b6cfd1708))

### Tests

- Screenshots of the compact header, and the colour menu's keepMounted in CLAUDE.md ([2999e0a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2999e0a135114eded2f202ea696da854c29836ce))

## [0.15.1](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.15.0...v0.15.1) (2026-09-25)

### Bug Fixes

- Accept the undefined seed v4 hosts give TracksContainerComponent ([dac164e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/dac164e335e2927f2ba7d057a76c4ad80cad35a6))
- Resolve linked hovers through the genome view's assembly ([0338157](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/033815793ab88e143e4c72264c9899fe4dcc0c3b))
- Hydrophobicity is Kyte-Doolittle in 3D too, on a diverging palette ([a978c28](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a978c28e49c8a15109c000984b3e8e97d75e3cd7))
- Colour the linear pLDDT and AlphaMissense tracks on the hosts that draw them ([f1c4094](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f1c409466f1701b48b7cd306f38518c8cc5db29e))
- A modified residue takes its parent's hydropathy, and legends keep case ([77b305a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/77b305ac6e7f130006a894d41b07d052f9f477d5))
- Space the legend's title from its first label ([a251527](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a251527579eff852b576232c020aa8a979f43ae7))
- Settle a worker alignment in one action, and keep a pending chain pick ([a71b371](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a71b371c31f155e276d2a6504bfe322db5a8ea6d))
- An import or a cancelled pick no longer strands the alignment ([2e0ed3a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2e0ed3af93783202a533353b8cb452509efa0d7c))
- The right-clicked isoform launches while the others are still ranked ([1ae92e8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1ae92e8f5aed968ce1718a9233acde745bd1bdb6))
- Read only the open context menu, not Tune's keepMounted items ([641d025](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/641d0259d1e6c36a8d23013102ae1721bd99f237))

### Chores

- Bump @jbrowse/* to 5.0.0-beta.9 ([b0df713](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b0df7134521b22f47f9ece24c6d28be9811a8c23))
- Take 5.0.0-beta.9 as main's stand-in in host-reexports.json ([a86b27f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a86b27fb50082101e9a130bb6ceefc645a2596d0))

### Documentation

- What is still open, and the two plans that went stale ([e9b282a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e9b282a21b9a3fb48db2e8eb7274d6946ea7ff71))
- Every genome-hover consumer goes through assemblyNaming ([7d9c5fe](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7d9c5fea27a0f2b1847bad1f455ec7c7ca61c236))
- StructureModel's size, and superseded DPs the worker still runs ([bad752b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bad752b989e36d3d4563788d52d964cdeca5ac64))
- The secret sauce, one encoding across every view, and the ideas it opens ([eb12d0f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/eb12d0f5455ee0fde14df9f52f499b28ad6d533a))

### Features

- Show the structure's colour key, and one for the hydrophobicity strip ([a88b37e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a88b37e922897777278d3ef57d76eb151c8f9fe1))
- Align the transcript to the structure in the RPC worker ([c70176a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c70176a2d5bb26d12d1868f45a24a8cd29a60aab))
- Rank the launch dialog's isoforms in the RPC worker ([c8f7568](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c8f756842a97a1a6e166f632ffde119a54fa38bc))

### Refactoring

- Translate transcripts with core's translateTranscript ([424f558](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/424f55835604d6f5691d185a5f0129ec447cf88d))

### Styling

- Prettier on kyteDoolittleColorTheme.ts ([e4a1ddf](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e4a1ddfb2fd6e35d27b4e673df6b3f05cf3a247d))

### Tests

- Nightly screenshots with the Kyte-Doolittle ensemble and its colour key ([30beb6e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/30beb6e96ea5dc122294b374bc7a7bcbbd5c38bb))
- Capture the launch dialog once its UniProt table has painted ([72bb530](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/72bb530c13acb2cb30a09de3849028bdd8125129))
- V4.3.0 dialog capture with the UniProt table painted ([d7ffff5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d7ffff538b28f4628aa39bf2bc8aad778ab10a4a))

## [0.15.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.14.0...v0.15.0) (2026-09-24)

### Bug Fixes

- Drop the BRCA2 example, which AlphaFold DB no longer serves ([5f695c3](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5f695c3d167a3450bbefba01faadcaf2a83265bb))
- Open the display settings menu in place on its first click ([89e22f2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/89e22f2be55847a8cfbb0dcb7ddb1592923e3e68))
- Size the track label column to its widest label ([d76151f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d76151f10e21292728d76752584335af0a5c82c5))
- Auto-scroll keeps the hovered residue in view ([d3c5a51](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d3c5a5183da5097fdc6963d23c5dd9acb9024961))
- Auto-scroll follows only new hovers, and leaving the panel never scrolls it ([e6d0fd6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e6d0fd6e0ca79a28d66653d87d3f5acf40d2d574))
- Refuse a sequence over the 3Di predictor's 1200-residue limit before sending it ([680641b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/680641b3426e852e930a968d2b44d4ec9d1f6c19))
- Map a supplied alignment onto the chain it spells, or replace it ([a0c06ff](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a0c06ff20d378979101b60fc517297eedf092683))
- Check only imported alignments against the entities ([011645e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/011645ed61c872d651d68463100a97eef29907b6))
- Seed initialResidues only once the stored alignment is checked ([16ff86b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/16ff86b5bf8e82312f864cc4fd73d4d101cdf9f9))
- Read the selection as ranges, and the published plugin's single range ([1ed0f69](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1ed0f69a6f08002b69b98050b2108779d501cd47))
- FocusResidues waits for the view to settle and is the view's one selection ([5d08b54](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5d08b545f197c4cbe5099efa83517c0fb5420bf5))
- Drop the event Mol*'s interaction behaviors replay on subscribe ([abc5b19](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/abc5b194a81d7be4bd5078ccaed0da271dc56771))

### Documentation

- Note translateTranscript waits on a core release ([bbabc47](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bbabc471f5560f7063d4fc3f1452c5bbfb13eb67))
- A superposition, R248 by author number, and an NMR ensemble ([08800fa](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/08800fac31b9a14ed7329c352d7632fd7b852455))
- Why a v4 host opens our menus off screen; close three todo items ([587f3a2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/587f3a2e82d1b8de3ef87c4fe995f309931e30f9))
- A snapshot's own pairwiseAlignment, and close the finished todo items ([ff1b3fc](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ff1b3fc6f64c6e49b3f3ca706dd9a9d29da6914b))
- Selection ranges, focusResidues, and the todo items they close ([cc7cadb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/cc7cadb552b11db54df5b5e74e588bf1930e14ff))

### Features

- Each example's JBrowse link opens its structure mapped ([eef3fd2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/eef3fd2207b60abef6304ddbf091b5f002ce1dfe))
- Several selection ranges, runs not min..max, focusResidues, one click selection per view ([e5dbc79](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e5dbc79eddb595b2b9004617c0bf60e896475fed))

### Tests

- Take the JBrowse port from JBROWSE_PORT ([85a7513](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/85a7513395aec9791b3ee54d8561316ab00d1de6))
- Multi-structure screenshot with 1YCR's two seeded peptide runs lit ([c64476e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c64476e7f3f8ce7d60721ead50d14edb51e84ceb))
- V4.3.0 screenshots for the seeded multi-structure runs and the NMR ensemble ([9a61fd4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9a61fd49ac5af7f0dafcf37b482fa9c63fe0b135))

## [0.14.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.13.2...v0.14.0) (2026-09-22)

### Bug Fixes

- Translate alternative initiators as M and honour transl_except ([c682930](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c6829307a88294545f41842a49ed7d3f7a1ea090))
- Highlight a codon split by an intron as its two halves ([e7bac43](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e7bac43d84192b6048d2f10a63cfb8efb069e0ba))
- Find Ensembl transcripts in the short launch, and ask only feature tracks ([e99fe16](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e99fe1619aef386c4173a6fee5e8270c4b107c5c))
- Open examples on the nightly JBrowse, not a July build ([118efb6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/118efb64ff820568b638b2a98bb773a75c64b731))

### Documentation

- Link the protein browser from the README instead of the mapping harness ([0c8a2a1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0c8a2a196210d9375bc73ee3398b7118210380b3))
- An hourly puppeteer-rendered README figure, and a README rewrite ([a585f80](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a585f80be5f3ec475ec7ef54cf58e9095f3122af))
- README as a portal; split DEVELOPERS.md into launching, snapshots and a dev guide; add a guide for opening your own predicted structures ([e7e6193](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e7e6193a5384d9126ffeeabdd49507b0bffa731a))
- Split UniProt tracks, launch parameters, testing and host compatibility into their own pages ([9b36db0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9b36db089a78879477fb090184ba1bd4dc96a489))
- Link the jbrowse.org protein tutorials from the README ([1c14f81](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/1c14f8117f67f96a1f7d98da22c8ffa22194e218))
- Say the short launch asks feature tracks and matches transcript_id ([9654d62](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9654d62590149602acb153a1f8a2e7d8aec0fbe4))

### Features

- Preselect the right-clicked isoform in the launch dialog ([5fd8daf](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5fd8daf380df6577c773cd51347be7a72cf58eba))

### Other Changes

- Misc ([a14fd51](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a14fd51300351fda9d147c810c9f45d7825ec53f))

### Refactoring

- One coding-span function for every genome highlight and jump ([de393df](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/de393df4282741ba986945cf5eb7595d93b8bab4))
- Drop view and structure members nothing calls ([04d9bc4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/04d9bc4e63b4d9541bfec7676b22b26cd691b02c))
- One genome highlight component for the click and hover bands ([21a6cd2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/21a6cd29865ca9b6ea18ef16093ee0f4574cf47f))
- The 1D view's genome mapping is a computed on the view ([9b6b215](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9b6b21567094fed20a94bc3035a32cd74917e13a))

## [0.13.2](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.13.1...v0.13.2) (2026-09-18)

### Bug Fixes

- Address every model of a Mol* load; tighten the molstar pipeline ([38a6b0a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/38a6b0aa7e61be30d55fe21caafddcc50e42794b))
- Read Mol* structures from the live state tree; one interaction subscription per view ([9a4eece](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9a4eecebab894c00cc78553f17c1dfeade8e3394))

## [0.13.1](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.13.0...v0.13.1) (2026-09-18)

### Features

- A compact protein view: one alignment panel, fewer feature rows ([8f3acf5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8f3acf5bdf67e4470b23b94032bba81545a12ffa))

## [0.13.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.12.1...v0.13.0) (2026-09-18)

### Features

- Mapped chain colour scheme, and a solid magenta selection ([3de775a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3de775a87bca08b53cf88da418212dfa7713879b))
- Focus a one-residue seed the way a click on it does ([c69191c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c69191c933c16c694f5d45d569ba8a6a6af35d39))

## [0.12.1](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.12.0...v0.12.1) (2026-09-17)

### Bug Fixes

- Write the connected LinearGenomeView's settings on the view, not under init ([0a66a79](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0a66a79568dc91d646ce8080dc8beba06a25bfdd))
- Keep init for v4 hosts, whose LinearGenomeView drops flat settings ([61b922f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/61b922f9d8863abe8a2a560e31e5e3a4377a5643))

## [0.12.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.11.2...v0.12.0) (2026-09-16)

### Bug Fixes

- Offer the protein view only for features that code for one ([4b8cf7b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4b8cf7bc22b17fe2e6fce1a49e11d6c01be245bd))
- Stop defaulting the organism to human, and match the gene symbol exactly ([4b6d8b2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4b6d8b2df08deba16b760dd7f413e1a86cf28b7f))
- Report partial lookup failures, and errors a reader can act on ([ddcd0c5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ddcd0c5e9b75deb2e25956fbd4a77dc19940b333))
- Debounce the structure url, and say when the file is being read ([0443090](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0443090f54e0333f476f7f7a0c0a5c35c66a8ece))
- Say what the columns mean and what the dialog does ([ec8f238](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ec8f23831455bd6f85a0e47660519179d23a88ab))
- One side-by-side choice for the dialog, not one per tab ([648762f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/648762fafe17f7bb10ee3c7e103a3f8d7954f6ce))
- A transcript with no CDS is untranslated, not a 0aa isoform ([f2f7508](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f2f7508f1878098c9212902c98216e7f43fafba2))
- Read a PDB entry's residues from PDBe, not by parsing its mmCIF ([484bbcc](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/484bbcc789d0b6d0d9e7f53f9364da8c8aad9c34))
- Count the gene-name attempt only when its answer is read, and quote it ([efb7866](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/efb78665ea25a81cefe8a7b90b71d5050d9e6d2e))
- Debounce the taxon field, and say when its value means nothing ([b3df98f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b3df98fa4db732e413a1f10280781b4ab6b5d8a4))
- Launch the url the user typed, not the one from 600 ms ago ([3d227a6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3d227a688b286076c4fc17258cc9d7b2d518986a))
- A launch that names its own structure needs no accession ([9f845fe](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9f845fe9c18cf758dea3815f8301ddd0df1f06c7))
- Ask AlphaFold DB which model a uniprotId opens ([4461292](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4461292cefd055de8a25f5972b2eb4810bd16204))
- Report a structure's failure on the structure, once ([ff3020d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ff3020d0c745b7c6e5979ba8afe3d04a959de9f0))
- Remember the layout, not the behaviour ([73b9366](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/73b9366bcb23797266a9300a0bd851ab32f846c1))
- Keep data-structure naming the alignment panel alone ([8381703](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/83817036823ba264eb122628e8a76c2d7d00b11e))
- An accession with no AlphaFold model says so ([50784cf](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/50784cf4630a6afa247eea717477825ee78cc448))
- Report a failed removal through the action, not a raw write ([82b28cb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/82b28cb7637e836908b0baac4a9051d786928f2c))
- A structure removed mid-load leaves no ghost in Mol* ([9e2fe6e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9e2fe6e4aebf233df710a2e99613172ba9c14ab3))
- Keep the accession that was asked for across a save ([bc939b4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bc939b48e748a29180788afba8e2128d7feff00a))
- Name the structure's failure `error`, as its readers do ([2028c0d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2028c0d0ab221244ec50d04d353d7202bf74400f))
- A retried load drops the failure it is retrying ([8d49fc9](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8d49fc977f6b499a4a58e83fb42e1b75ac102c77))
- Key the loading overlay on the structure, not its text ([f230060](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f2300602f645ca2130a3a5597acbb27f769fca2f))
- Name the package that owns the jbrowse binary ([d5369a3](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d5369a37481b4e5c0a54a76b51087cfde83c9b3f))

### Chores

- Lock p2s_mapper to the published 1.0.0 ([47666f9](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/47666f9cdbfe22c626cd1d1328a1fe0f3ce54e25))
- P2s_mapper 1.2.0, which stops retrying a 4xx ([727e49a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/727e49ad13e7b7b0c83484bf3b1a9d4e9a93f37f))

### Documentation

- Say why the gene-like regex is a copy ([41a9e85](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/41a9e85979193080777fa9abf0079efa4e796840))
- The view model instantiates under vitest now ([6f59f11](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6f59f11db93f92eae5df2a2dc73fdbf4b0a51df6))
- The release-age cutoff is not the same everywhere ([e313954](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e3139548783f52a19e768b85cd0f33cc71b41ca4))

### Features

- One Foldseek button, a cancel while it polls, and the 3Di out of the way ([d37345d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d37345d20d35bc9d1194464b65998d7fb02a6648))
- Type a PDB ID on the PDB search tab ([3dbe732](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3dbe73237b4fd99f0be3bf60dfa25c41f971aa90))
- Say what is loading over the canvas ([ff122c2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ff122c2a93d31ef34f8a5aa98c00ba268f3281b4))
- Put alignment quality in the header and stop forcing the panel open ([2e4dad8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2e4dad8b2bd6bfeecca83d194afe3e792a05b2f4))
- Remove a structure, and put a selection down ([57e0a36](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/57e0a36206b7810d62fef5a5c853110b4a992ece))
- Say what the track colours mean ([6a832ac](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6a832aca723ac8bf1b824d9b244e6808bfd9bf5b))

### Performance Improvements

- Translate every isoform off one sequence fetch ([f3f8bb0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f3f8bb050acb587c51dceeead979559baf0b39e4))

### Refactoring

- One UniProt lookup for the dialog, and tabs that mount when opened ([9ac5013](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9ac5013916ddcc160f3a475b6b04acb675c1089f))
- Delete the launch dialog's dead controls ([7d9cf01](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7d9cf01ad9964b0893c5dd4b990e40fea9ae8fda))
- One definition of which transcripts code for a protein ([9a82338](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9a82338546389f185486b0f20d96506210343d85))
- Every service error takes its shape from one module ([2774267](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2774267fbc00f2dae3f016ecaa1fb00d6ff946b5))
- One partial-failure notice, and the tidy-ups around it ([e65d607](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e65d6073129e5694a3a93bca0a6e4e5f46619b98))
- Split the menus by what they do ([929209b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/929209bda53e5700d78626fc3f24fa063df0e443))
- Lift the Mol* interaction wiring out of the structure model ([ba104ba](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ba104ba554d4d8bca1d046f65c3af7e14e7672ac))
- Give plddtColor its doc comment back ([f58df6b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f58df6b87d2eb30e59782dfa4d07fba162f6aaa9))
- Translate with core's geneticCodes rather than a vendored copy ([62482a1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/62482a1af072f6aeefb813cc5a7129e28dab2143))
- Take the transcript-to-structure mapping from p2s_mapper ([3e37867](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3e37867f76e734e52d1fa6848ed695e5ad06a38a))

### Styling

- Wrap the CLAUDE.md paragraph ([efd41bb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/efd41bb5444c3d62d0318848f605800acba26dc5))

### Tests

- Refresh the dialog reference screenshots ([851277c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/851277c3b38589930c16ef6d2bdb4be8eae81b52))
- Assert the lines the lookup logs instead of printing them ([666a101](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/666a10148a497352885a05033b35f17e5eed0718))
- Refresh the reference screenshots for the PDB ID field ([411675b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/411675b07809d7b6f944728e06e386df3c51a210))
- Refresh the reference screenshots ([f016f50](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f016f500beef4aa1c6fd6a68815a199273be0d83))
- Pin what a click on the Mol* background clears ([c1f263a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c1f263a0a450671d3a5cb24aa6564ca4f76d3555))
- Pin the Feature-to-p2s_mapper isoform conversion ([6ee2541](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6ee254184c4026acd45b079e0fc084c06ebe9305))
- Refresh the hotspot-panel capture ([dbb52e4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/dbb52e4d5073fab223a92a0d08189ab1df6e77d3))

## [0.11.2](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.11.1...v0.11.2) (2026-09-14)

### Bug Fixes

- Resolve refName aliases before a genome hover reaches the structure ([07212a5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/07212a5900a677254c5173e73c9d8789e2a3c0e8))
- Put the AlphaMissense and pLDDT colours on the display, where v5 reads them ([e42a448](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e42a448f122cbd5d18bbb2d0b855a1ff45276ed3))

### Chores

- Build against @jbrowse/core 5.0.0-beta.8 and MUI 9 without breaking v4 hosts ([62ec07a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/62ec07adcf31b1262c59f6d3a480ab3ba26c7e7b))
- Externalize only what every supported host re-exports, not just the oldest ([2c914ab](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2c914ab7ee1e6a29c3c0cea872950838f3f42ba8))
- The externals check is no longer floor-only ([a2769b4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a2769b46735e5da65664978587e55d7472b4f37e))

### Documentation

- Record why a passing run prints nothing ([4491a05](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4491a051764eca36ccc7fe1ad8fb9d213a611047))
- Why a genome hover has to canonicalize the refName ([0994d4f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0994d4f5c9b2e89f6f607a0ce01fc7b679037ef6))

### Tests

- Hold console output back unless a test fails ([4d701ac](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4d701acb06c29330423c8b4b66470da05687784f))
- Fail the e2e on what the page says, instead of silencing it ([b5fc317](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b5fc317d7bb3e9200cba793f3511173547c7f226))
- Scope an excused warning to the hosts it is true of ([4d85a18](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4d85a18ca7f2885a6c448ccaadd56fff23c8a383))
- Typecheck and lint the e2e harness, which neither covered ([d87a906](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d87a906e9e31948eba3525e43cbf22573679d948))
- Fail the publish gate on what the hosted release says ([972ee75](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/972ee7511527afbd3c3a217433b06752c2ea7316))

## [0.11.1](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.11.0...v0.11.1) (2026-09-13)

### Bug Fixes

- Score chains by identity over the shorter sequence ([f6405ff](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f6405ff3cff20e8fd94cca86807f09d7e3dccd21))
- Refuse an alignment whose rows are not the mapped sequences ([a3e2f04](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a3e2f04bf118d5d720453a1b89abb0b030521946))
- A short but near-perfect peptide alignment is not low similarity ([0a62f85](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0a62f851e08d3f8a9667e4f68fc05ddfe43c41b1))
- One letter per residue, so modified residues stop shifting positions ([08d5b7d](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/08d5b7d8be81272e7d117424ef80e3524227727e))
- Rank isoforms by alignment score against the chain the view will map ([762563b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/762563bc8d0076af9f73f52d48640f297436d558))
- A column that is a gap in both rows maps nothing ([9066508](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/906650810a267f515f33e95bb6167d2dba91d63e))
- Translate with the assembly's genetic code when the CDS names none ([2955c55](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2955c55530c4294004e5ba8b0f409027418417e2))
- Unmap residues SIFTS assigns to a fused partner protein ([0a0c7c1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0a0c7c13f2717f300f2d0a0223c3e0e8ea9d0b5d))
- Choose the transcript's protein in a fusion by identity, and leave imported alignments alone ([ff03d67](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ff03d6739b5438641c3344f0aa4959035e2e0fa3))
- Say ready once every structure is loaded, aligned and SIFTS-mapped ([3fa2e33](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3fa2e3301d4fc27278f11a3ba0f463086dcc071c))
- A Mol* hover or click acts only on the structure it landed on ([e94cb9e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e94cb9e246b88cb98ce1ebdb552d4f1299b2f52c))
- Set Mol*'s selection and highlight for all structures at once ([49cc0dd](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/49cc0ddf7ca7ec4881ff3e61137ea324cabf4f99))
- Link an MSA hover to the structure through its codon, not its column ([137bb13](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/137bb136c77b7980c0f87b2eee9ac7b0f471427f))
- Store only the setting a menu toggle changed ([019a2d7](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/019a2d74684046e2a94e224a5c558409fa9b5514))
- No pLDDT track for an experimental entry ([746d992](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/746d992b6fcedf17ca9c0cc3f0a9059235a6bcee))
- Drop the AlphaFold sequence search, which never found a structure ([d73debc](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/d73debc18eed3d9aa66de536fce32264bc96e74a))
- Open a PDB hit as its entry, and map the launch through the transcript ([b374667](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b374667a045737e6fd2016de1862e6a0ac3c8f55))
- Three regressions a review found in the AlphaFold model lookup ([e0bc736](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e0bc736a9537306597fb92fea9f7e00f71e3ae4d))
- The rest of a review's findings on the interaction and loading fixes ([a599c5c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a599c5cd359ee748ac7f91e08455b0b9d9b4d59a))
- Superpose the cell each trace came from, retry a load into a swapped plugin ([c95a1d9](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c95a1d94f009a3bf1012a7a1802ab25efda6b390))
- Count a plugin as framed only once the seed has resolved ([bd509cb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bd509cb1c02ec2905dd430bfc7e1542b8a7631cb))

### Chores

- Drop the connectedMsaViewId the view no longer has ([bbe306c](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bbe306cf0ff24907040c5abeabc0ff9420ac7846))
- Let typos read MT-ND2 as a gene, not a misspelling of AND ([6eb81c4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6eb81c4449f8f155d5d85ba27b72e8b74488234d))

### Documentation

- A selected residue is never framed ([6317aad](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6317aad3e0ae62d920da7e9518c6c644ce19c653))
- The on-the-fly alignment method, its precedent and its limits ([96f8222](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/96f82224f30630ea675d1739db3d067f663cc26d))
- Check the method against SIFTS, and record the gap-cost and chimera measurements ([4bffde4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4bffde4ba7607e2d03d80f734a4069abf73a3265))
- Demos of the structures that are easy to map wrong, checked by script ([34cf4b9](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/34cf4b9f97a6851f848b4efe59a2c3eddfe4c36a))
- Keep the history of three fixes in their commits, not the comments ([ec38b62](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ec38b627e2e560ade5deb850834febdea931868e))
- The MSA and shared-plugin seams, and what protein-view-ready means ([9992ac4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9992ac47d90ad6d6ea8dc87a71a3ac958abbcac0))
- Protein3d against the protein browser, after 2026-09-13 ([47e5a6a](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/47e5a6a2afd9440ff5b0b46ec6c9ea141cae20f8))
- What the 2026-09-13 afternoon landed, and what is still open ([f381f0e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f381f0efac6f2fdc0af88f4f31747c3e6d879af5))
- Close the protein-browser handoff, filing what was left ([3682dba](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/3682dba92fc48862e5ad30fd5883794d27c748d9))

### Features

- Report alignment quality, and say when nothing could be aligned ([7f4991f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7f4991f6978866286f554ba6556aac1393d86cf0))
- Rank non-matching isoforms by alignment to the structure ([da16ff1](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/da16ff1acd507cc0e76979e922a3e1aed21b8e79))
- Ask AlphaFold DB which models exist instead of guessing the url ([0fadaba](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0fadabac261f0e7276263a6a32d401b154a3584f))
- Select by transcript residue, pass spec settings through, title a spec-launched view ([8ffa625](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/8ffa6254c96ac02c66bfda293113f8934c591166))
- Frame a declared selection in the 3D canvas ([ce76a65](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ce76a65294889d5d15cd746e9cf876b1a9effa3c))

### Tests

- Refresh the hotspot reference screenshot, which still showed 1YCR's false low-similarity warning ([68ee43b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/68ee43b1008335f16050ea76b7626bdfe3ad5bd2))
- Parse real Mol* structures instead of casting fakes ([57bb219](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/57bb219fe51917a2ca62b90348ab84118202bfb6))
- Scroll the viewer into view before reading its ink ([c827c15](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c827c1590759b8d40c0a6fc57f9003225bef1db5))

## [0.11.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.10.0...v0.11.0) (2026-09-05)

### Bug Fixes

- Put the chain picker in a header row so it stops narrowing the alignment ([5722e5b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5722e5b67b46ca6e2c6c110ab80f67f610b42e42))
- Pick the chain the transcript explains most of, never a nucleic acid ([f6e5d1f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f6e5d1f4e7b2a02e35e0f7b2d294cc331e451e52))
- Click the launch button in the visible tab, not the hidden one ([b695181](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b695181f8a5d5eb9d0595dc5fa1964d50e783ec3))

### Chores

- Stop typos reading a 7-char commit hash as a word ([58be205](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/58be205af5f0b830519d74b1043b9687a73c7c4d))
- Ignore .claude/, which blocked pnpm version on a clean tree ([c4205d2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c4205d230d6bd66e230ea9b820de1cf46d6f18e5))

### Features

- Name each alignment panel and hover readout by its structure ([6db4edd](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6db4edd04155e14a2b92f96e23c25599b11fa60f))
- Number residues the way the structure's authors did ([84e6ba8](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/84e6ba86d58a2f77f2c98ac5a2a1205282fe01b9))
- Let a spec select a residue by its author number ([f1de9b2](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/f1de9b2b4159e97bf79a244e7f825abcf4a5c4bb))
- Add a PDB search tab listing SIFTS-mapped experimental structures ([00133b4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/00133b463b8e0b2e5d103c25b836e516f05ab2ba))

### Other Changes

- Require green ([4cef6c6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/4cef6c62bd0bfcbd4f69788da9ad56fd651177c8))

### Tests

- Reference screenshots for the PDB search leg, on both CI hosts ([a51bac5](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/a51bac5b134b467411dca0878e522b4f45bd0810))

## [0.10.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.9.0...v0.10.0) (2026-09-05)

### Bug Fixes

- Route the display extension through extendStateModel, not a synchronous stateModel read ([85323a3](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/85323a3fd444d6cc7bd9b52a73968d6137cdd7bf))
- Preview structures on a headless molstar plugin and dispose it ([9ccd192](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/9ccd19214eca2f5ebe8ca0d96fe816478157b741))
- Key the confidence track by label_seq_id, not residue order ([bf3ca39](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/bf3ca394f3723e0dff38b2bd68d52c16d2581e45))
- Let a stored preference fill only what the snapshot leaves unsaid ([5176a04](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/5176a04a71b9339cc8015776ce8219b557758cdf))
- A hover with no linked 1D view open must not throw ([806ab13](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/806ab13b624b4543ecc06af5ca0d2781104d79d6))

### Documentation

- The local build works outside minimumReleaseAge's 24h window ([c62f4d3](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/c62f4d31ac7d13c1d03407194060ffffa24a7ebc))
- Correct stale alignment-algorithm descriptions ([2543caf](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2543caf44879ec76c60ba3b0c5cbb67b12eaab7c))

### Features

- Publish showLoading so JBrowse's readiness contract waits for the structure load ([aa5c2f0](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/aa5c2f0d886abb989a42f5af27a1681d258b1ab6))
- Chain picker, mapped added structures, gzip uploads, residue ruler ([18d4bac](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/18d4bac2b90ea98698671060672849ad9299842e))
- Open several structures from one session spec ([fd6c31e](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/fd6c31e5eddb631834a7ab707881bd0434bf9230))
- Title a spec-launched view by its transcript and structure ids ([dbbe5fb](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/dbbe5fbb31c2b4e31f840d0846c8226a98922151))

### Other Changes

- Bump deps ([e4940b3](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/e4940b3a39e76479962588d60bee6dba3f6215d7))

### Refactoring

- One toggle list for both menus, dismissable errors, smaller main bundle ([ad3e276](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/ad3e2760b003bc31f9269e6d942703dd141fd9fa))
- Keep the 1D<->genome linkage on the view, not in a module registry ([7413cbe](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7413cbed6371bc7181d9a187b3adf09edc160062))

### Tests

- Refresh the nightly protein-view reference for the residue ruler ([0960ab7](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/0960ab703059c5fbfb6892b316ac6da7a22683b3))
- Open three structures from one spec and check each maps its p53 chain ([b3d4477](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/b3d447743b8d4a6435708786dc33128fcd64b480))

## [0.9.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.8.4...v0.9.0) (2026-08-25)

### Features

- **BREAKING** Drop the two AlphaFold a3m MSA launches (#36) ([7b70869](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/7b70869604a2cf796d0ef2c2aee0831866318807))

## [0.8.4](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.8.3...v0.8.4) (2026-08-17)

### Bug Fixes

- Stop intercepting every request, and assert the menu ([6436d90](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6436d9072260c71b725b417d9d5b09e13160d166))

### Chores

- Ignore a node_modules symlink, not just the directory ([6c6b35b](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/6c6b35bf53fd84d1a2328499c768c87a93ef7bc1))
- Give the pinned-host setup a GitHub token ([561670f](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/561670fbceedfa38d05d504ea71b1cd9547a2c20))
- Generate the changelog with git-cliff, release from the tag ([51788b4](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/51788b418ea5ca1a575556a87d8bdef5f41393eb))

### Documentation

- Name both hosts the warning can mean ([54e2c48](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/54e2c48d24d552a0cb074d8321cecc029565a2c0))
- Add a CHANGELOG, backfilled across every tag ([2a2d3d6](https://github.com/GMOD/jbrowse-plugin-protein3d/commit/2a2d3d6f5941fb03bccb50e0bde928631feaa41a))

## [0.8.3](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.8.2...v0.8.3) (2026-08-17)

- Call the display's super contextMenuItems with a receiver, so Launch protein
  view appears on both host shapes
- One name per launch, and stable testids on the launch rows
- Sentence case for the rest of the UI labels
- Run the released-host e2e leg against v4.3.0 rather than v3.7.0
- Write down the molstar and host-version seams, and the gff-nostream CDS
  truncation that turned out to be a parser bug upstream

## [0.8.2](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.8.1...v0.8.2) (2026-08-06)

- Select the plugin's own UI by testid in the e2e suite, and refresh the nightly
  reference screenshots
- Apply prettier, and gate preversion on the format check
- Dependency upgrades

## [0.8.1](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.8.0...v0.8.1) (2026-08-06)

- Add UniProt feature tracks on PDB structures, via SIFTS
- Address PDB residues by their real label_seq_id, and detect the file format
- Serve both context-menu shapes, keeping the released one, and read whichever
  track lookup the host has
- Stop translating through the host's codon table, and gate the candidate build
  on real hosts
- Fix chain-correct confidence and isoform matching, the dark theme, and
  alignment paste
- Fix structure handle binding, bound the pairwise DP, and handle interior stop
  codons
- Say something when the host has workspaces but not the move, rather than
  silently not splitting
- Make the puppeteer suite able to fail, and enforce formatting in CI

## [0.8.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.7.0...v0.8.0) (2026-07-24)

- Scope the UniProt gene-name lookup to the assembly's organism
- Accept a uniprotId/pdbId structure shorthand, and extract pure URL builders

## [0.7.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.6.0...v0.7.0) (2026-07-24)

- Declarative view setup and reactive superposition
- Fix coordinate off-by-ones, stale-state bugs, and adapter duplication

## [0.6.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.5.8...v0.6.0) (2026-07-24)

- Content-hash the molstar chunk, so a stale cache can't serve the old one
- Centralize the highlight coordinate math to mirror core's getHighlightCoords

## [0.5.8](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.5.7...v0.5.8) (2026-07-04)

- Re-release

## [0.5.7](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.5.6...v0.5.7) (2026-07-04)

- Report the true Foldseek hit count instead of the truncated total
- Make the launch-view result tables theme-aware
- Centralize the 1D/MSA launch availability gating and error handling

## [0.5.6](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.5.5...v0.5.6) (2026-07-04)

- Lane-pack the protein feature tracks, with expandable rows
- Scroll a newly-selected feature into view, and only autoscroll the alignment
  on a large jump rather than on continuous sweeps

## [0.5.5](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.5.4...v0.5.5) (2026-07-02)

- Scroll the alignment into view instead of re-centering it on every hover

## [0.5.4](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.5.3...v0.5.4) (2026-07-01)

- Map exon-boundary codons correctly in protein->genome, and shift that
  navigation's locString to 1-based
- Assert the genome<->protein hover directions are mutual inverses

## [0.5.3](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.5.2...v0.5.3) (2026-06-27)

- Resolve the connected MsaView through the shared genome view on hover
- Map the transcript's entity rather than blindly entity 0
- Pass colorSchemeName as a native MsaView prop, not inside init
- Add the harness app that exercises PDB/AlphaFold structure mapping, deployed
  to GitHub Pages
- Consolidate id patterns and isoform ranking in LaunchProteinView

## [0.5.2](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.5.1...v0.5.2) (2026-06-27)

- Scroll the alignment to the persistent selection on first load

## [0.5.1](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.5.0...v0.5.1) (2026-06-27)

- Add a declarative initialSelection, to pre-light a domain on load

## [0.5.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.4.14...v0.5.0) (2026-06-26)

- Read label_seq_id, not auth_seq_id, on molstar hover and click
- Make ResidueSpec speak native 0-based coordinates, and unify
  highlight/select behind setMolstarLoci
- Fix the ProteinFeatureTrack unhide dead-end, hover marker, and geometry
- Make the 1D launch capability a type requirement

## [0.4.14](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.4.13...v0.4.14) (2026-06-21)

- Add data-testid/data-feature-\* hooks to FeatureBar

## [0.4.13](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.4.12...v0.4.13) (2026-06-21)

- Default a connected protein view to a side-by-side split, plus launch settings
- Tolerance-based stable screenshots in the E2E and docs suites

## [0.4.12](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.4.11...v0.4.12) (2026-06-19)

- Add request cancellation, fix SWR staleness, and rework the structure loader
- Switch the version tooling to sync-version.mjs, which stamps the distconfig
  plugin url

## [0.4.11](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.4.10...v0.4.11) (2026-06-19)

- Add a short-form declarative launch (uniprotId + transcriptId) and a
  connectedView launch param
- Compactify the protein view header, and add a compact-tracks toggle
- Stop genome hover echoing the codon highlight back onto the LGV
- Dedupe the launch dialog's transcript/isoform and structure-file hooks
- Free the WebGL context, and drop the dead alignment loader
- Fix dead AlphaFold URLs

## [0.4.10](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.4.9...v0.4.10) (2026-06-04)

- Default the AlphaFold lookup to auto rather than the feature's first
  recognized id

## [0.4.9](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.4.8...v0.4.9) (2026-06-03)

- Type fixes

## [0.4.8](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.4.7...v0.4.8) (2026-06-03)

- Add structure color schemes (pLDDT and friends), with a header selector and
  per-residue tracks
- Introduce branded coordinate types and a unified CoordinateMapper
- Make MSA<->structure hover sync gap-aware, on react-msaview's real model API
- Simplify the ProteinView menu: promote the common actions, add an Advanced
  submenu
- Always pair console.error with setError, so a failure is user-visible
- Split the components into smaller files, and add a primaryStructure getter

## [0.4.7](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.4.6...v0.4.7) (2026-05-29)

- Improve fetch and feature typing, dropping casts and a ts-expect-error
- Dedupe the loci interactivity helpers, and unify clear behavior

## [0.4.6](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.4.5...v0.4.6) (2026-05-29)

- Gate the selectors on the chosen lookup mode, and drop the hooks that gating
  left dead

## [0.4.5](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.4.4...v0.4.5) (2026-05-28)

- Simplifications, type fixes, and one bug fix
- Bump puppeteer, and refresh the snapshots

## [0.4.4](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.4.3...v0.4.4) (2026-05-24)

- Snapshot the coordinate mappings

## [0.4.3](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.4.2...v0.4.3) (2026-05-21)

- Fix the launch path for the Foldseek and protein view action menus
- Stop shipping source maps

## [0.4.2](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.4.1...v0.4.2) (2026-05-21)

- Dependency bumps

## [0.4.1](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.4.0...v0.4.1) (2026-05-21)

- Unify the protein view launch handlers, and dedupe the display-name logic
- Surface launch and lookup errors, and debounce manual UniProt input

## [0.4.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.3.5...v0.4.0) (2026-05-14)

- Make the highlight system declarative, fixing several bugs along the way
- Separate the alignment and feature visibility toggles in the header
- Fix the feature-track genome highlight, and simplify the highlight state
- Consolidate loci interactivity into applyLociInteractivity helpers
- Add follow-cursor genome auto-scroll, then remove it again in favor of the
  explicit toggles
- Fix the E2E tests, and remove dead code and debug logging

## [0.3.5](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.3.4...v0.3.5) (2026-05-05)

- Re-release

## [0.3.4](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.3.3...v0.3.4) (2026-05-05)

- Fix hover sync bugs, and add tests for them

## [0.3.3](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.3.2...v0.3.3) (2026-05-03)

- Dependency bumps

## [0.3.2](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.3.1...v0.3.2) (2026-05-03)

- Show the protein view menu item on canvas-based LinearBasicDisplay gene
  tracks, and guard it on having a launch path
- Migrate to pnpm, and ESLint to flat config with import-x
- Reduce useEffect usage

## [0.3.1](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.3.0...v0.3.1) (2026-04-16)

- Publish with --provenance

## [0.3.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.2.0...v0.3.0) (2026-04-16)

- Publish from CI with npm trusted publishing
- Deduplicate the highlight components, mapping functions and structure
  handling (#34)
- Replace the useEffect anti-patterns with autorun-based MobX tracking
- Add tests for selectBestTranscript
- Run the snapshot tests on a nightly cron job

## [0.2.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.1.0...v0.2.0) (2026-03-03)

- Lazy load protein3d (#31)
- Move the mappings into a global coordinate space
- Fix the tooltip and the pink mouseover on feature tracks
- Fetch the molstar css periodically

## [0.1.0](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.0.19...v0.1.0) (2026-01-29)

- Read the version from a generated `version.ts`
- Extract a stripStopCodon util, and improve the UI

## [0.0.19](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.0.18...v0.0.19) (2026-01-25)

- Simplifications, and fold the lookup into a single hook

## [0.0.18](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.0.17...v0.0.18) (2026-01-25)

- Dialog styling

## [0.0.17](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.0.16...v0.0.17) (2026-01-25)

- Query Foldseek (#25), search AlphaFold's API (#26), and use UniProt's ID
  mapping API instead of mygene.info (#27)
- Add a simple 1D viewer embedded in the 3D protein viewer (#24)
- Improve the mouseover behavior from protein3d to the MSA view (#28)
- Add an extension point for launching a protein view from e.g. the URL bar
  (#23)
- Add puppeteer-based tests that run against several JBrowse versions (#29)
- Add local alignment options, so less depends on the REST API

## [0.0.16](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.0.15...v0.0.16) (2025-12-04)

- Fix a bug in the featureUniprotId logic

## [0.0.15](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.0.14...v0.0.15) (2025-11-20)

- Let a GFF name its uniprotId fields in column 9 (#22)

## [0.0.14](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.0.13...v0.0.14) (2025-10-25)

- Fix an off-by-one
- Dependency updates

## [0.0.13](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.0.12...v0.0.13) (2025-10-14)

- Rework ProteinAlignment, and drop the dead structureModel code

## [0.0.12](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.0.11...v0.0.12) (2025-10-14)

- Remove the mode selector for now
- Stop the SWR lookups revalidating on focus, reconnect, or staleness

## [0.0.11](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.0.10...v0.0.11) (2025-10-14)

- Dependency updates

## [0.0.10](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.0.9...v0.0.10) (2025-10-13)

- Simplify proteinToGenomeMapping

## [0.0.9](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.0.8...v0.0.9) (2025-10-13)

- Report a 1-based position in the structure tooltip

## [0.0.8](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.0.7...v0.0.8) (2025-10-09)

- Allow selecting an isoform
- Auto-scroll to the selection
- Add the confidence URL, and a generic assembly name

## [0.0.7](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.0.6...v0.0.7) (2025-10-07)

- Bump molstar to v5, and add the geo export plugin
- Fix the missing UniProt ID error
- Modularize and simplify the lookup logic

## [0.0.6](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.0.5...v0.0.6) (2025-05-19)

- Flip the coloring
- Split the watch script

## [0.0.5](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.0.4...v0.0.5) (2024-11-04)

- Manually supply a UniProt ID
- Unique-ify the trackId and displayIds

## [0.0.4](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.0.3...v0.0.4) (2024-08-26)

- Launch a protein view from any gene
- Add adapters for UniProt AlphaFold data (#14)
- Convert to mobx-state-tree autoruns instead of useEffect, opening the way to
  displaying multiple structures (#13)
- Only generate tracks for the GFF fields that are available

## [0.0.3](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.0.2...v0.0.3) (2024-07-16)

- Skip the pairwise alignment when the sequences match exactly, and don't show
  a highlight or alignment for an exact match
- Remove the preloaded concept

## [0.0.2](https://github.com/GMOD/jbrowse-plugin-protein3d/compare/v0.0.2...v0.0.2) (2024-07-08)

- Initial release: open the AlphaFold or PDB structure for a gene, with the
  structure, the genome and the pairwise alignment linked by mouseover
- Load a structure from a local file
- Report whether a structure exists on AlphaFoldDB
- Build with esbuild for production and development (#9)
- MIT license
