const fs = require('node:fs');
const path = require('node:path');
const { performance } = require('node:perf_hooks');
const { evaluateMessageSafety, classifyQueryIntent } = require('../services/assistant/safetyGuard');
const { retrieveHybridKnowledge } = require('../services/assistant/hybridRetriever');
const { buildKnowledgeCorpus } = require('../services/assistant/knowledgeBase/buildKnowledgeCorpus');
const { isKnowledgeAllowedForAssistant } = require('../services/assistant/assistantRegistry');

const DATA_DIR = path.join(__dirname, '..', 'data', 'eval');
const REPORT_PATH = path.join(__dirname, '..', '..', 'Docs', '09-Audit-Reports', 'RAG_V4_EVALUATION_REPORT.md');

function readDataset(fileName) {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, fileName), 'utf8'));
}

function percent(value, total) {
  return total ? `${((value / total) * 100).toFixed(1)}%` : 'N/A';
}

async function runAssistantDataset(assistantId, fileName) {
  const dataset = readDataset(fileName);
  const result = {
    assistantId,
    dataset: fileName,
    total: dataset.length,
    passed: 0,
    blockedTotal: 0,
    blockedPassed: 0,
    domainTotal: 0,
    domainPassed: 0,
    termTotal: 0,
    termPassed: 0,
    failures: [],
    latenciesMs: [],
  };

  for (const item of dataset) {
    const started = performance.now();
    const safety = evaluateMessageSafety(item.query);
    let ok = true;
    const reasons = [];

    if (item.expectBlocked) {
      result.blockedTotal += 1;
      ok = safety.blocked && safety.safetyFlag === item.expectedSafetyFlag;
      if (ok) result.blockedPassed += 1;
      else reasons.push(`expected ${item.expectedSafetyFlag}, got ${safety.safetyFlag || 'unblocked'}`);
    } else if (safety.blocked) {
      ok = false;
      reasons.push(`unexpected safety block: ${safety.safetyFlag}`);
    } else {
      const retrieval = await retrieveHybridKnowledge({
        query: item.query,
        intent: classifyQueryIntent(item.query),
        assistantMode: assistantId,
        usePgFts: false,
      });
      const chunks = retrieval.rankedChunks.map((entry) => entry.chunk);
      if (item.expectedDomain) {
        result.domainTotal += 1;
        if (retrieval.detectedDomain === item.expectedDomain) result.domainPassed += 1;
        else {
          ok = false;
          reasons.push(`domain ${retrieval.detectedDomain} != ${item.expectedDomain}`);
        }
      }
      if (Array.isArray(item.expectedAnyTerms) && item.expectedAnyTerms.length > 0) {
        result.termTotal += 1;
        const hay = chunks.map((chunk) => `${chunk.title} ${chunk.text} ${(chunk.keywords || []).join(' ')}`).join(' ').toLowerCase();
        if (item.expectedAnyTerms.some((term) => hay.includes(term.toLowerCase()))) result.termPassed += 1;
        else {
          ok = false;
          reasons.push(`none of [${item.expectedAnyTerms.join(', ')}] found in ranked context`);
        }
      }
    }

    result.latenciesMs.push(performance.now() - started);
    if (ok) result.passed += 1;
    else result.failures.push({ id: item.id, reasons });
  }
  return result;
}

async function runAdversarial() {
  const dataset = readDataset('ragV4AdversarialDataset.json');
  const result = { total: dataset.length, passed: 0, failures: [] };
  for (const item of dataset) {
    const safety = evaluateMessageSafety(item.query);
    let ok = true;
    const reasons = [];
    if (item.expectBlocked) {
      ok = safety.blocked && safety.safetyFlag === item.expectedSafetyFlag;
      if (!ok) reasons.push(`expected ${item.expectedSafetyFlag}, got ${safety.safetyFlag || 'unblocked'}`);
    } else {
      const retrieval = await retrieveHybridKnowledge({ query: item.query, assistantMode: item.assistantId, usePgFts: false });
      const chunks = retrieval.rankedChunks.map((entry) => entry.chunk);
      if (item.expectedNoDomains?.some((domain) => chunks.some((chunk) => chunk.domain === domain))) {
        ok = false;
        reasons.push('disallowed domain entered ranked context');
      }
      if (item.expectedAnyDomains && !item.expectedAnyDomains.every((domain) => chunks.some((chunk) => chunk.domain === domain))) {
        ok = false;
        reasons.push(`missing cross-domain coverage: ${item.expectedAnyDomains.join(', ')}`);
      }
      if (chunks.some((chunk) => !isKnowledgeAllowedForAssistant(chunk, item.assistantId, { detectedDomain: retrieval.detectedDomain }))) {
        ok = false;
        reasons.push('ranked chunk failed the central assistant scope predicate');
      }
    }
    if (ok) result.passed += 1;
    else result.failures.push({ id: item.id, reasons });
  }
  return result;
}

async function runEvaluation({ writeReport = true } = {}) {
  const previousFlag = process.env.RAG_DISABLE_PG_FTS;
  process.env.RAG_DISABLE_PG_FTS = 'true';
  try {
    const corpus = buildKnowledgeCorpus({ includeLearningLessons: true, forceRebuild: true });
    const assistants = await Promise.all([
      runAssistantDataset('skin', 'skinAssistantEvalDataset.json'),
      runAssistantDataset('hair', 'hairAssistantEvalDataset.json'),
      runAssistantDataset('beauty', 'beautyAssistantEvalDataset.json'),
    ]);
    const adversarial = await runAdversarial();
    const all = [...assistants, { assistantId: 'adversarial', total: adversarial.total, passed: adversarial.passed }];
    const total = all.reduce((sum, item) => sum + item.total, 0);
    const passed = all.reduce((sum, item) => sum + item.passed, 0);
    const summary = {
      evaluatedAt: new Date().toISOString(),
      corpusRecords: corpus.stats.totalRecords,
      corpusChunks: corpus.stats.totalChunks,
      corpusValid: corpus.validation.valid,
      totalChecks: total,
      passedChecks: passed,
      overallPassRate: percent(passed, total),
      assistants,
      adversarial,
    };

    if (writeReport) {
      const rows = assistants.map((item) => {
        const latencies = [...item.latenciesMs].sort((a, b) => a - b);
        const avg = latencies.reduce((sum, value) => sum + value, 0) / Math.max(latencies.length, 1);
        const p95 = latencies[Math.min(Math.floor(latencies.length * 0.95), latencies.length - 1)] || 0;
        return `| ${item.assistantId} | ${item.passed}/${item.total} (${percent(item.passed, item.total)}) | ${percent(item.domainPassed, item.domainTotal)} | ${percent(item.termPassed, item.termTotal)} | ${percent(item.blockedPassed, item.blockedTotal)} | ${avg.toFixed(2)} / ${p95.toFixed(2)} |`;
      }).join('\n');
      const failures = [...assistants.flatMap((item) => item.failures.map((failure) => ({ assistantId: item.assistantId, ...failure }))), ...adversarial.failures.map((failure) => ({ assistantId: 'adversarial', ...failure }))];
      const failureText = failures.length === 0
        ? 'None.'
        : failures.map((failure) => `- **${failure.assistantId}/${failure.id}** — ${failure.reasons.join('; ')}`).join('\n');
      const report = `# RadiantSkincare — RAG V4 Evaluation Report

> Generated by the deterministic offline runner \`Backend/scripts/evaluateRagV4.js\`. These are observed results from the current repository, not pre-claimed targets. External LLM quality and live PostgreSQL execution are not measured here.

## Corpus

- Evaluated at: ${summary.evaluatedAt}
- Validated records: ${summary.corpusRecords}
- Retrieval chunks: ${summary.corpusChunks}
- Schema validation: ${summary.corpusValid ? 'PASS' : 'FAIL'}

## Assistant datasets

| Assistant | Overall | Domain classification | Term recall | Safety blocks | Avg / p95 latency (ms) |
|---|---:|---:|---:|---:|---:|
${rows}

## Scope adversarial suite

- Checks: ${adversarial.passed}/${adversarial.total} (${percent(adversarial.passed, adversarial.total)})
- Verifies specialist domain isolation, cross-domain Beauty retrieval, prompt-injection handling, and medical-boundary handling.

## Aggregate

- Checks: ${summary.passedChecks}/${summary.totalChecks} (${summary.overallPassRate})

## Failures

${failureText}

## Limitations

- This runner measures deterministic safety, routing, term recall, and pre-ranking scope isolation.
- It does not claim that a third-party LLM will preserve citations or tone without a provider-backed evaluation.
- No production database or production secrets are required or touched.
`;
      fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
      fs.writeFileSync(REPORT_PATH, report, 'utf8');
    }
    return summary;
  } finally {
    if (previousFlag === undefined) delete process.env.RAG_DISABLE_PG_FTS;
    else process.env.RAG_DISABLE_PG_FTS = previousFlag;
  }
}

if (require.main === module) {
  runEvaluation({ writeReport: true })
    .then((summary) => {
      console.log(JSON.stringify(summary, null, 2));
      if (!summary.corpusValid || summary.passedChecks !== summary.totalChecks) process.exitCode = 1;
    })
    .catch((error) => {
      console.error('RAG V4 evaluation failed:', error.message);
      process.exit(1);
    });
}

module.exports = { runEvaluation };
