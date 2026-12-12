import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { reviewedPrivacyProofs } from './typography-ledger-continuation.mjs';
import test from 'node:test';
import { createHash } from 'node:crypto';
import postcss from 'postcss';
import { contentReorganizationProofs } from './typography-intelligence-ui-delta.mjs';
import { reviewedGlobalEmphasisTypography } from './typography-ledger-continuation.mjs';
import { verifyAppendOnlyArticleTypography, verifyReviewedUiAndArticleTypography, verifySealedProofWithEditorialAnonymization, verifyReviewedSourceContinuation, reviewedReaderGuideTypography, reviewedFlowDisclosureTypography, reviewedSharedTypographyRows, reviewedHomeDeadTypographyRetirement, reviewedHomeScopedLinkFocusContinuation, reviewedHomeAnswerSpacingContinuation, reviewedHomeNextStepOrderContinuation, verifyReviewedHomeDeadTypographyRetirement } from './typography-ledger-continuation.mjs';

test('privacy continuations accept only exact reviewed source pairs', () => {
  assert.equal(Object.keys(reviewedPrivacyProofs).length, 4);
  for (const [file, pair] of Object.entries(reviewedPrivacyProofs)) {
    const bytes = readFileSync(new URL(`../../${file}`, import.meta.url));
    const proof = { file, sha256: pair.before };
    assert.deepEqual(verifySealedProofWithEditorialAnonymization(proof, bytes), { editorialPrivacyOnly: true });
    assert.throws(() => verifySealedProofWithEditorialAnonymization(proof, Buffer.concat([bytes, Buffer.from(' ')])));
    assert.throws(() => verifySealedProofWithEditorialAnonymization({ ...proof, sha256: '0'.repeat(64) }, bytes));
  }
});

const baseline = { file: 'src/styles/old.css', selector: '.reader', contexts: [], property: 'font-size', value: 'var(--type-body)' };

test('spacing bindings and explicit paragraph/shell changes reconstruct the exact sealed CSS',()=>{
  const file='src/styles/site.css';
  const review=contentReorganizationProofs[file];
  const bytes=readFileSync(new URL('../../'+file,import.meta.url));
  const values=new Map();
  postcss.parse(readFileSync(new URL('../../src/styles/tokens.css',import.meta.url),'utf8'))
    .walkDecls(declaration=>{if(/^--space-/.test(declaration.prop))values.set(declaration.prop,declaration.value);});
  const restored=postcss.parse(bytes.toString('utf8')
    .replace('strong, b { font-weight: var(--type-weight-strong); }\n','')
    .replace('/* Page shell geometry is owned by components/global-shell.css. */','.shell { width: min(1160px, calc(100% - 40px)); margin: 0 auto; }')
    .replace('p { margin-bottom: var(--rhythm-prose); max-width: var(--reading-width); }\nul, ol { margin-block: var(--rhythm-prose); padding-inline-start: var(--rhythm-list); }\n','')
    .replace('@media (max-width: 560px) { .hero','@media (max-width: 560px) { .shell { width: min(100% - 28px, 1160px); } .hero'));
  let references=0;
  restored.walkDecls(declaration=>{
    if(!/^(?:margin|padding)(?:-|$)|^(?:row-|column-)?gap$/.test(declaration.prop))return;
    declaration.value=declaration.value.replace(/var\((--space-\d+)\)/g,(_match,token)=>{references++;assert(values.has(token));return values.get(token);});
  });
  assert.equal(references,91);
  assert.equal(createHash('sha256').update(restored.toString()).digest('hex'),review.priorSourceSha256);
  const proof={file,sha256:review.priorSourceSha256};
  assert.equal(verifySealedProofWithEditorialAnonymization(proof,bytes,review).historicalObservationInvalidated,true);
  assert.throws(()=>verifySealedProofWithEditorialAnonymization(proof,Buffer.from(bytes.toString('utf8').replace('var(--space-5)','25px')),review),/beyond the reviewed source/);
});

test('ordinary emphasis has one exact shared-token continuation, not a new arbitrary weight allowance',()=>{
  const approved=reviewedSharedTypographyRows(reviewedGlobalEmphasisTypography);
  assert.equal(approved.length,1);
  assert.deepEqual(verifyAppendOnlyArticleTypography([baseline],[baseline,...approved],approved),{newTokenDeclarations:1,newFiles:['src/styles/site.css']});
  assert.throws(()=>verifyAppendOnlyArticleTypography([baseline],[baseline,{...approved[0],value:'700'}],approved),/new classification/);
});

test('spacing roles and the winning reading width preserve the sealed typography source',()=>{
  const file='src/styles/tokens.css',review=contentReorganizationProofs[file];
  const source=readFileSync(new URL('../../'+file,import.meta.url),'utf8');
  const restored=source.replace(/  --space-half:[\s\S]*?(?=\n  \/\* Only three ordinary radius levels)/,'')
    .replace('--reading-width: 68ch','--reading-width: 720px')
    .replace('--type-reading-measure: var(--reading-width)','--type-reading-measure: 70ch');
  assert.equal(createHash('sha256').update(restored).digest('hex'),review.priorSourceSha256);
  assert.equal(createHash('sha256').update(source).digest('hex'),review.currentSourceSha256);
  const upgrade=readFileSync(new URL('../../src/styles/visual-upgrade.css',import.meta.url),'utf8');
  const upgradeReview=contentReorganizationProofs['src/styles/visual-upgrade.css'];
  assert.equal(createHash('sha256').update(upgrade.replace(':root {\n',':root {\n  --reading-width: 72ch;\n')).digest('hex'),upgradeReview.priorSourceSha256);
});
const newArticle = { file: 'src/pages/research/new/index.astro', selector: '.question', contexts: [], property: 'font-size', value: 'var(--type-meta)' };

for (const [name, restore] of [
  ['OpenEvoSuccessorExplorationMap.astro', source => source.replace("/* Desktop overview: title and explanation share a row; the five fields\n   retain their text and type roles, with the existing panel/inline density. */\n@media(min-width:901px){\n  .explore-map.evo-reading-overview{padding-block-start:var(--space-panel);--article-intro-columns:minmax(0,.9fr) minmax(0,1.1fr);--article-orientation-field-padding:var(--rhythm-inline) var(--rhythm-heading)}\n}\n", '')],
  ['ResearchOrientation.astro', source => source.replace('padding:var(--article-orientation-field-padding,.72rem .8rem);border-right:1px', 'padding:.72rem .8rem;border-right:1px')],
  ['OpenEvoExperimentArchive.astro', source => source.replace('gap:.6rem 1.5rem;align-items:start;padding:1.25rem', 'gap:.6rem 1.5rem;align-items:end;padding:1.25rem')],
  ['OpenEvoMechanismMap.astro', source => source.replace('/* The overview retains its five visible fields at short desktop heights.\n   Use the existing panel/inline density; text and scientific evidence stay intact. */\n@media(min-width:901px){\n  .mechanism-map.evo-reading-overview{padding-block-start:var(--space-panel);--article-orientation-field-padding:var(--rhythm-inline) var(--rhythm-heading)}\n}\n', '')],
  ['OpenEvoGatedDeltaSdLoraExplainer.astro', source => source.replace('/* The history continuation is a touch target as well as an inline citation. */\n.gds-hero__history a{display:inline-flex;align-items:center;min-block-size:44px}\n','').replace('/* A new derivation chapter uses the shared section break after the introduction. */\n.gds-hero + .gds-section{padding-block-start:var(--space-section)}\n', '')],
]) {
  test('measured first-screen layout correction preserves exact prior source: ' + name, () => {
    const file = 'src/components/research/' + name;
    const review = contentReorganizationProofs[file];
    const bytes = readFileSync(new URL('../../' + file, import.meta.url));
    assert.equal(createHash('sha256').update(restore(bytes.toString('utf8'))).digest('hex'), review.priorSourceSha256);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), review.currentSourceSha256);
    assert.equal(verifySealedProofWithEditorialAnonymization({ file, sha256: review.priorSourceSha256 }, bytes, review).historicalObservationInvalidated, true);
    assert.throws(() => verifySealedProofWithEditorialAnonymization({ file, sha256: review.priorSourceSha256 }, Buffer.concat([bytes, Buffer.from(' ')]), review), /beyond the reviewed source/);
  });
}

for (const [name, anchor] of [
  ['OpenEvoCeilingStrategy.astro', 'ceiling-7b-final-closeout'],
  ['OpenEvoGdrDirectApplyExplainer.astro', 'technical-evidence'],
]) {
  test('only the evidence fragment target changed in ' + name, () => {
    const file = 'src/components/research/' + name;
    const review = contentReorganizationProofs[file];
    const source = readFileSync(new URL('../../' + file, import.meta.url), 'utf8');
    const target = ' id="' + anchor + '"';
    assert.equal(source.split(target).length, 2);
    const prior = createHash('sha256').update(source.replace(target, '')).digest('hex');
    assert.equal(prior, review.priorSourceSha256);
    const proof = { file, sha256: prior };
    assert.equal(verifySealedProofWithEditorialAnonymization(proof, source, review).historicalObservationInvalidated, true);
    assert.throws(() => verifySealedProofWithEditorialAnonymization(proof, source + ' ', review), /beyond the reviewed source/);
  });
}

test('unchanged historical declarations remain valid', () => {
  assert.deepEqual(verifyAppendOnlyArticleTypography([baseline], [baseline]), { newTokenDeclarations: 0, newFiles: [] });
});
test('token-backed declarations may be added only in a new article route', () => {
  assert.deepEqual(verifyAppendOnlyArticleTypography([baseline], [baseline, newArticle]), {
    newTokenDeclarations: 1,
    newFiles: ['src/pages/research/new/index.astro'],
  });
});
test('historically classified declarations cannot silently disappear', () => {
  assert.throws(() => verifyAppendOnlyArticleTypography([baseline], [newArticle]), /disappeared or changed/);
});
test('a new hardcoded type size is rejected', () => {
  assert.throws(() => verifyAppendOnlyArticleTypography([baseline], [baseline, { ...newArticle, value: '12px' }]), /semantic type token/);
});
test('new global or shared typography requires explicit classification', () => {
  assert.throws(() => verifyAppendOnlyArticleTypography([baseline], [baseline, { ...newArticle, file: 'src/styles/app.css' }]), /outside page-local Astro/);
});

test('one reviewed reader guide adds only its exact semantic typography declarations', () => {
  const reviewed = reviewedSharedTypographyRows(reviewedReaderGuideTypography);
  assert.equal(reviewed.length, 8);
  assert.deepEqual(verifyAppendOnlyArticleTypography([baseline], [baseline, ...reviewed], reviewed), {
    newTokenDeclarations: 8, newFiles: [reviewedReaderGuideTypography.file],
  });
  assert.throws(() => verifyAppendOnlyArticleTypography([baseline], [baseline, ...reviewed.slice(1)], reviewed), /missing from current source/);
  assert.throws(() => verifyAppendOnlyArticleTypography([baseline], [baseline, ...reviewed, { ...reviewed[0], value: '12px' }], reviewed), /outside page-local Astro/);
  assert.throws(() => verifyAppendOnlyArticleTypography([baseline], [baseline, ...reviewed, { ...reviewed[0], file: 'src/styles/app.css' }], reviewed), /outside page-local Astro/);
});

test('Flow native disclosure permits only two exact token-backed summary declarations', () => {
  const approved = reviewedSharedTypographyRows(reviewedFlowDisclosureTypography);
  assert.equal(approved.length, 2);
  const source = readFileSync(new URL('../../src/components/research/SeedOpenEvoResearchHub.astro', import.meta.url), 'utf8');
  assert.match(source, /<details class="flow-learning-disclosure">/);
  assert.match(source, /font-size:\s*var\(--type-body-small\);\s*font-weight:\s*var\(--type-weight-label\)/);
  assert.deepEqual(verifyAppendOnlyArticleTypography([baseline], [baseline, ...approved], approved), {
    newTokenDeclarations: 2, newFiles: [reviewedFlowDisclosureTypography.file],
  });
  assert.throws(() => verifyAppendOnlyArticleTypography([baseline], [baseline, approved[0]], approved), /missing from current source/);
  assert.throws(() => verifyAppendOnlyArticleTypography([baseline], [baseline, ...approved, { ...approved[0], value: '11px' }], approved), /outside page-local Astro/);
  assert.throws(() => verifyAppendOnlyArticleTypography([baseline], [baseline, ...approved, { ...approved[0], selector: '.unrelated-summary' }], approved), /outside page-local Astro/);
});

test('later hero layout review keeps the original approved source SHA as evidence', () => {
  const file = 'src/components/research/SeedOpenEvoMissionHero.astro';
  const bytes = readFileSync(new URL(`../../${file}`, import.meta.url));
  const currentSha = createHash('sha256').update(bytes).digest('hex');
  const prior = { currentSourceSha256: 'ed53ab3bc49083fc41ec3c4bee432ab20ee335be4d9a0f54adcdbc1f74e7c1e6' };
  const review = { [file]: { priorReviewedSourceSha256: prior.currentSourceSha256, currentSourceSha256: currentSha, reason: 'Exact later reader-path layout review' } };
  assert.deepEqual(verifyReviewedSourceContinuation(file, bytes, prior, review), { subsequentReview: true });
  assert.throws(() => verifyReviewedSourceContinuation(file, Buffer.concat([bytes, Buffer.from(' ')]), prior, review), /differs from its exact subsequent review/);
  assert.throws(() => verifyReviewedSourceContinuation(file, bytes, prior, { [file]: { ...review[file], priorReviewedSourceSha256: '0'.repeat(64) } }), /preserve the original approved SHA/);
});

test('Results first-screen height review preserves historical proof and rejects unreviewed changes', () => {
  const file = 'src/components/research/OpenEvoWebShopResultsHero.astro';
  const bytes = readFileSync(new URL(`../../${file}`, import.meta.url));
  const prior = { currentSourceSha256: 'cd5b2feb3d4aef5591990c66e3c6377f4688111289e4c1bc370e1e6a1bd2621b' };
  const currentSha = createHash('sha256').update(bytes).digest('hex');
  // The original 1edf01e6 source identity is retained in the reviewed ledger;
  // #1011 adds a route-local native-anchor scroll correction, not a new typography scale.
  assert.equal(currentSha, '935850b568d630fb8ca28dc1f6af66e57eabd48ae8ff7f8f53129013459e96b1');
  const source = bytes.toString('utf8');
  assert.match(source, /\.results-first-screen\s*\{\s*min-height:\s*0\s*\}/);
  assert.match(source, /统计范围也仍然包含“没有差异”/);
  assert.match(source, /class="progress-detail"/);
  const previousSource = source
    .replace('  /* The shared reading-overview article already owns the outer inset.\n     Keep this nested introduction on its reading column without a second gutter. */\n', '')
    .replace('padding:0 0 var(--space-heading)', 'padding:36px 24px 12px')
    .replace('max-width:800px;margin:var(--space-prose) 0 0', 'max-width:800px;margin:22px 0 0')
    .replace('max-width:820px;margin-top:var(--space-prose);padding:var(--space-heading) 0', 'max-width:820px;margin-top:24px;padding:18px 0')
    .replace('.results-hero{padding-block-end:var(--space-inline)}', '.results-hero{padding:24px 18px 8px}');
  assert.equal(createHash('sha256').update(previousSource).digest('hex'), 'f528f47299f2dc95c6c73c63a860174fea79be594938a75ed7f250e79d6a0043');

  assert.match(source, /:global\(html:has\(\.results-hero \.paper-nav\)\)\s*\{\s*scroll-behavior:\s*auto;?\s*\}/);
  assert.deepEqual(verifyReviewedSourceContinuation(file, bytes, prior), { subsequentReview: true });
  assert.throws(() => verifyReviewedSourceContinuation(file, Buffer.concat([bytes, Buffer.from(' ')]), prior), /differs from its exact subsequent review/);
  assert.throws(() => verifyReviewedSourceContinuation(file, bytes, { currentSourceSha256: '0'.repeat(64) }), /preserve the original approved SHA/);
});


test('Flow accessible landmark continuation preserves the original reviewed source and rejects silent drift', () => {
  const file = 'src/components/research/SeedOpenEvoResearchHub.astro';
  const bytes = readFileSync(new URL(`../../${file}`, import.meta.url));
  const source = bytes.toString('utf8');
  const prior = { currentSourceSha256: 'ab1a3ca61ee15c7d0b2195bf873381a5866760715a8f0628c628f3409a39edbc' };
  assert.match(source, /id="site-map" aria-labelledby="site-map-title"/);
  assert.match(source, /id="evidence" aria-labelledby="evidence-title"/);
  assert.match(source, /<h2 id="site-map-title">/);
  assert.match(source, /<h2 id="evidence-title">/);
  // Preserve the prior reviewed Flow source in the continuation evidence; this
  // exact new source binds the already-existing model setup link to its owner.
  assert.match(source, /title:'Qwen2\.5-3B-Instruct'[^\n]*href:p\('\/models\/qwen2-5-3b-instruct\/#experiment-setup'\)/);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), 'fe3b44b31588c89239067a589d2603982292beaabf61366a55c975146f14d645');
  assert.deepEqual(verifyReviewedSourceContinuation(file, bytes, prior), { subsequentReview: true });
  assert.throws(() => verifyReviewedSourceContinuation(file, Buffer.concat([bytes, Buffer.from(' ')]), prior), /differs from its exact subsequent review/);
  assert.throws(() => verifyReviewedSourceContinuation(file, bytes, { currentSourceSha256: '0'.repeat(64) }), /preserve the original approved SHA/);
});

test('reviewed UI replacement and later page-local semantic tokens reconcile against one sealed ledger', () => {
  const old = { file: 'src/components/research/Example.astro', selector: '.old', contexts: [], property: 'font-size', value: 'var(--type-meta)' };
  const replacement = { ...old, selector: '.new', value: 'var(--type-body-small)' };
  const review = {
    owner: old.file,
    removed: { '.old': { 'font-size': old.value } },
    added: { '.new': { role: 'Readable replacement', properties: { 'font-size': replacement.value } } },
    removedReason: 'The former component was replaced',
  };
  const combined = [baseline, replacement, newArticle];
  assert.deepEqual(verifyReviewedUiAndArticleTypography([baseline, old], combined, review), {
    reviewedRemoved: 1,
    reviewedAdded: 1,
    appendOnly: { newTokenDeclarations: 1, newFiles: [newArticle.file] },
  });
  assert.throws(() => verifyReviewedUiAndArticleTypography([baseline, old], [baseline, newArticle], review), /disappeared or changed/);
  assert.throws(() => verifyReviewedUiAndArticleTypography([baseline, old], [...combined, { ...newArticle, file: 'src/styles/app.css' }], review), /outside page-local Astro/);
  assert.throws(() => verifyReviewedUiAndArticleTypography([baseline, old], [...combined, { ...newArticle, value: '12px' }], review), /semantic type token/);
  assert.throws(() => verifyReviewedUiAndArticleTypography([baseline], combined, review), /removal is absent/);
});


test('dead Home-scoped typography has an eight-tuple exact-source retirement receipt', () => {
  const review = reviewedHomeDeadTypographyRetirement;
  const bytes = readFileSync(new URL('../../src/pages/_bodies/home-v2.astro', import.meta.url));
  const text = bytes.toString('utf8');
  const blob = createHash('sha1').update(`blob ${bytes.byteLength}\0`).update(bytes).digest('hex');
  assert.equal(blob, reviewedHomeNextStepOrderContinuation.currentBlobSha, 'Home action-order source must match its exact reviewed Git blob');
  assert.equal(reviewedHomeNextStepOrderContinuation.priorBlobSha, reviewedHomeAnswerSpacingContinuation.currentBlobSha, 'the reviewed answer-spacing predecessor remains pinned');
  assert.equal(reviewedHomeAnswerSpacingContinuation.priorBlobSha, reviewedHomeScopedLinkFocusContinuation.currentBlobSha, 'the earlier focus review remains pinned');
  assert.equal(reviewedHomeScopedLinkFocusContinuation.priorBlobSha, review.currentBlobSha, 'the old retirement receipt must remain pinned');
  assert.equal(review.retired.length, 8);
  const rows = review.retired.map(({ selector, contexts = [], property, value }) =>
    ({ file: review.file, selector, contexts, property, value }));
  const result = verifyReviewedHomeDeadTypographyRetirement(rows, [], text);
  assert.deepEqual(result, { retainedRows: [], retiredCount: 8, retiredOwner: review.file });
  assert.throws(() => verifyReviewedHomeDeadTypographyRetirement(rows.slice(1), [], text), /once in sealed historical ledger/);
  assert.throws(() => verifyReviewedHomeDeadTypographyRetirement(rows, [rows[0]], text), /unexpectedly remains/);
  assert.throws(() => verifyReviewedHomeDeadTypographyRetirement(rows, [], text + ' '), /source changed beyond/);
  assert.throws(() => verifyReviewedHomeDeadTypographyRetirement(rows, [], text, { ...review, currentBlobSha: '0'.repeat(40) }), /must start from the sealed/);
  assert.throws(() => verifyReviewedHomeDeadTypographyRetirement(rows, [], text, review, { ...reviewedHomeScopedLinkFocusContinuation, currentBlobSha: '0'.repeat(40) }), /preserve its reviewed focus predecessor/);
  assert.throws(() => verifyReviewedHomeDeadTypographyRetirement(rows, [], text, review, reviewedHomeScopedLinkFocusContinuation, { ...reviewedHomeAnswerSpacingContinuation, currentBlobSha: '0'.repeat(40) }), /preserve its reviewed answer predecessor/);
  assert.throws(() => verifyReviewedHomeDeadTypographyRetirement(rows, [], text, review, reviewedHomeScopedLinkFocusContinuation, { ...reviewedHomeAnswerSpacingContinuation, priorBlobSha: '0'.repeat(40) }), /preserve its reviewed focus predecessor/);
  assert.throws(() => verifyReviewedHomeDeadTypographyRetirement(rows, [], text, review, reviewedHomeScopedLinkFocusContinuation, { ...reviewedHomeAnswerSpacingContinuation, snippets: ['nonexistent answer spacing rule'] }), /answer cue is absent/);
  assert.throws(() => verifyReviewedHomeDeadTypographyRetirement(rows, [], text, review, reviewedHomeScopedLinkFocusContinuation, reviewedHomeAnswerSpacingContinuation, { ...reviewedHomeNextStepOrderContinuation, priorBlobSha: '0'.repeat(40) }), /preserve its reviewed answer predecessor/);
  assert.throws(() => verifyReviewedHomeDeadTypographyRetirement(rows, [], text, review, reviewedHomeScopedLinkFocusContinuation, reviewedHomeAnswerSpacingContinuation, { ...reviewedHomeNextStepOrderContinuation, currentBlobSha: '0'.repeat(40) }), /source changed beyond/);
  assert.throws(() => verifyReviewedHomeDeadTypographyRetirement(rows, [], text, review, reviewedHomeScopedLinkFocusContinuation, reviewedHomeAnswerSpacingContinuation, { ...reviewedHomeNextStepOrderContinuation, sectionOrder: ['home-answer', 'home-challenges', 'home-next'] }), /reading order review must remain bounded/);
  assert.throws(() => verifyReviewedHomeDeadTypographyRetirement(rows, [], text, review, { ...reviewedHomeScopedLinkFocusContinuation, snippets: ['nonexistent focus rule'] }), /cue is absent/);
  assert.throws(() => verifyReviewedHomeDeadTypographyRetirement(rows, [], text, { ...review, absentClasses: ['home-research'] }), /remains a source consumer/);
  assert.throws(() => verifyAppendOnlyArticleTypography(rows, []), /disappeared or changed/);
});

test('exact editorial alias substitutions preserve sealed source owner proofs', () => {
  const role = String.fromCodePoint(0x5b66, 0x957f);
  const before = `const title = '${role}';`;
  const after = `const title = 'L ${role}';`;
  const sha256 = createHash('sha256').update(before).digest('hex');
  const proof = { file: 'src/components/research/OpenEvoExperimentIndex.astro', sha256 };
  assert.deepEqual(verifySealedProofWithEditorialAnonymization(proof, Buffer.from(before)), { editorialAliasOnly: false });
  assert.deepEqual(verifySealedProofWithEditorialAnonymization(proof, Buffer.from(after)), { editorialAliasOnly: true });
  assert.throws(() => verifySealedProofWithEditorialAnonymization(proof, Buffer.from(after + '/* font-size: 4px */')), /beyond the exact/);
  assert.throws(() => verifySealedProofWithEditorialAnonymization({ ...proof, file: 'src/styles/tokens.css' }, Buffer.from(after)), /Sealed typography owner changed/);
});

test('reviewed content changes invalidate observations and remain pinned to exact bytes', () => {
  const before = Buffer.from('<p>Old directory</p>');
  const after = Buffer.from('<p>Canonical directory</p>');
  const hash = bytes => createHash('sha256').update(bytes).digest('hex');
  const proof = { file: 'src/components/research/OpenEvoExperimentIndex.astro', sha256: hash(before) };
  const review = { priorSourceSha256: hash(before), currentSourceSha256: hash(after), reason: 'Remove duplicate entries; retain all typography declarations' };
  assert.deepEqual(verifySealedProofWithEditorialAnonymization(proof, after, review),
    { editorialAliasOnly: false, historicalObservationInvalidated: true });
  assert.throws(() => verifySealedProofWithEditorialAnonymization(proof, Buffer.from('unreviewed change'), review), /beyond the reviewed source/);
  assert.throws(() => verifySealedProofWithEditorialAnonymization(proof, after, { ...review, reason: '' }), /semantic reason/);
  assert.throws(() => verifySealedProofWithEditorialAnonymization(proof, after), /No supported editorial anonymization/);
});
