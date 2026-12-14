#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const { foundationSpecs } = require('./foundationCoreBatch.v1');
const { foundationExpansionA } = require('./foundationExpansionA.v1');
const { foundationExpansionB } = require('./foundationExpansionB.v1');
const { beginnerCoreBatch } = require('./beginnerCoreBatch.v1');
const { beginnerCoreBatch2 } = require('./beginnerCoreBatch2.v1');
const { beginnerCoreBatch3 } = require('./beginnerCoreBatch3.v1');
const { beginnerCoreBatch4 } = require('./beginnerCoreBatch4.v1');
const { beginnerCoreBatch5 } = require('./beginnerCoreBatch5.v1');
const { beginnerLegacyRepairBatch6 } = require('./beginnerLegacyRepairBatch6.v1');
const { beginnerLegacyRepairBatch7 } = require('./beginnerLegacyRepairBatch7.v1');
const { intermediateCoreBatch1 } = require('./intermediateCoreBatch1.v1');
const { intermediateCoreBatch2 } = require('./intermediateCoreBatch2.v1');
const { intermediateLegacyRepairBatch3 } = require('./intermediateLegacyRepairBatch3.v1');
const { intermediateLegacyRepairBatch4 } = require('./intermediateLegacyRepairBatch4.v1');
const { intermediateMissingReqBatch5 } = require('./intermediateMissingReqBatch5.v1');
const { intermediateMissingReqBatch6A } = require('./intermediateMissingReqBatch6A.v1');
const { intermediateMissingReqBatch6B } = require('./intermediateMissingReqBatch6B.v1');
const { intermediateMissingReqBatch6C } = require('./intermediateMissingReqBatch6C.v1');
const { intermediateMissingReqBatch7A } = require('./intermediateMissingReqBatch7A.v1');
const { intermediateMissingReqBatch7B } = require('./intermediateMissingReqBatch7B.v1');
const { intermediateLegacyRepairBatch8A } = require('./intermediateLegacyRepairBatch8A.v1');
const { intermediateLegacyRepairBatch8B } = require('./intermediateLegacyRepairBatch8B.v1');
const { intermediateLegacyRepairBatch8C } = require('./intermediateLegacyRepairBatch8C.v1');
const { intermediateLegacyRepairBatch9A } = require('./intermediateLegacyRepairBatch9A.v1');
const { intermediateLegacyRepairBatch9B } = require('./intermediateLegacyRepairBatch9B.v1');
const { intermediateLegacyRepairBatch10A } = require('./intermediateLegacyRepairBatch10A.v1');
const { intermediateLegacyRepairBatch10B } = require('./intermediateLegacyRepairBatch10B.v1');
const { intermediateLegacyRepairBatch10C } = require('./intermediateLegacyRepairBatch10C.v1');
const { legacyRepairBatch10D } = require('./legacyRepairBatch10D.v1');
const { advancedLegacyRepairBatch10E } = require('./advancedLegacyRepairBatch10E.v1');
const { advancedLegacyRepairBatch11A } = require('./advancedLegacyRepairBatch11A.v1');
const { advancedLegacyRepairBatch11B } = require('./advancedLegacyRepairBatch11B.v1');
const { advancedLegacyRepairBatch12A } = require('./advancedLegacyRepairBatch12A.v1');
const { advancedLegacyRepairBatch12B } = require('./advancedLegacyRepairBatch12B.v1');
const { advancedLegacyRepairBatch12C } = require('./advancedLegacyRepairBatch12C.v1');
const { advancedLegacyRepairBatch12D } = require('./advancedLegacyRepairBatch12D.v1');
const { advancedLegacyRepairBatch12E } = require('./advancedLegacyRepairBatch12E.v1');
const { advancedLegacyRepairBatch12F } = require('./advancedLegacyRepairBatch12F.v1');
const { advancedLegacyRepairBatch12G } = require('./advancedLegacyRepairBatch12G.v1');
const { beginnerLegacyRepairBatch13A } = require('./beginnerLegacyRepairBatch13A.v1');
const { beginnerLegacyRepairBatch13B } = require('./beginnerLegacyRepairBatch13B.v1');
const { beginnerLegacyRepairBatch13C } = require('./beginnerLegacyRepairBatch13C.v1');
const { intermediateLegacyRepairBatch14A } = require('./intermediateLegacyRepairBatch14A.v1');
const { intermediateLegacyRepairBatch14B } = require('./intermediateLegacyRepairBatch14B.v1');
const { intermediateLegacyRepairBatch14C } = require('./intermediateLegacyRepairBatch14C.v1');
const { beginnerLegacyRepairBatch13D } = require('./beginnerLegacyRepairBatch13D.v1');
const { intermediateLegacyRepairBatch14D } = require('./intermediateLegacyRepairBatch14D.v1');
const { intermediateLegacyRepairBatch14E } = require('./intermediateLegacyRepairBatch14E.v1');
const { beginnerLegacyRepairBatch13E } = require('./beginnerLegacyRepairBatch13E.v1');
const { intermediateLegacyRepairBatch14F } = require('./intermediateLegacyRepairBatch14F.v1');
const { intermediateLegacyRepairBatch15A } = require('./intermediateLegacyRepairBatch15A.v1');
const { intermediateLegacyRepairBatch15B } = require('./intermediateLegacyRepairBatch15B.v1');
const { intermediateLegacyRepairBatch15C } = require('./intermediateLegacyRepairBatch15C.v1');
const { intermediateLegacyRepairBatch15D } = require('./intermediateLegacyRepairBatch15D.v1');
const { intermediateLegacyRepairBatch15E } = require('./intermediateLegacyRepairBatch15E.v1');
const { intermediateLegacyRepairBatch15F } = require('./intermediateLegacyRepairBatch15F.v1');
const { intermediateLegacyRepairBatch16A } = require('./intermediateLegacyRepairBatch16A.v1');
const { beginnerLegacyRepairBatch13F } = require('./beginnerLegacyRepairBatch13F.v1');
const { intermediateLegacyRepairBatch16B } = require('./intermediateLegacyRepairBatch16B.v1');
const { beginnerLegacyRepairBatch13G } = require('./beginnerLegacyRepairBatch13G.v1');
const { intermediateLegacyRepairBatch16C } = require('./intermediateLegacyRepairBatch16C.v1');
const { beginnerLegacyRepairBatch13H } = require('./beginnerLegacyRepairBatch13H.v1');
const { intermediateLegacyRepairBatch16D } = require('./intermediateLegacyRepairBatch16D.v1');
const { beginnerLegacyRepairBatch13I } = require('./beginnerLegacyRepairBatch13I.v1');
const { intermediateLegacyRepairBatch16E } = require('./intermediateLegacyRepairBatch16E.v1');
const { beginnerLegacyRepairBatch13J } = require('./beginnerLegacyRepairBatch13J.v1');
const { intermediateLegacyRepairBatch16F } = require('./intermediateLegacyRepairBatch16F.v1');
const { intermediateLegacyRepairBatch16G } = require('./intermediateLegacyRepairBatch16G.v1');
const { beginnerLegacyRepairBatch13K } = require('./beginnerLegacyRepairBatch13K.v1');
const { advancedLegacyRepairBatch17A } = require('./advancedLegacyRepairBatch17A.v1');
const { advancedLegacyRepairBatch17B } = require('./advancedLegacyRepairBatch17B.v1');
const { beginnerLegacyRepairBatch13L } = require('./beginnerLegacyRepairBatch13L.v1');
const { beginnerLegacyRepairBatch13M } = require('./beginnerLegacyRepairBatch13M.v1');
const { advancedLegacyRepairBatch17C } = require('./advancedLegacyRepairBatch17C.v1');
const { beginnerLegacyRepairBatch13N } = require('./beginnerLegacyRepairBatch13N.v1');
const { beginnerLegacyRepairBatch13O } = require('./beginnerLegacyRepairBatch13O.v1');
const { beginnerLegacyRepairBatch13P } = require('./beginnerLegacyRepairBatch13P.v1');
const { beginnerLegacyRepairBatch13Q } = require('./beginnerLegacyRepairBatch13Q.v1');
const { intermediateLegacyRepairBatch9C } = require('./intermediateLegacyRepairBatch9C.v1');
const { advancedCoreBatch1 } = require('./advancedCoreBatch1.v1');
const { advancedLegacyRepairBatch2 } = require('./advancedLegacyRepairBatch2.v1');
const { advancedMissingReqBatch3 } = require('./advancedMissingReqBatch3.v1');
const { advancedMissingReqBatch4A } = require('./advancedMissingReqBatch4A.v1');
const { advancedMissingReqBatch4B } = require('./advancedMissingReqBatch4B.v1');
const { quarantineResolutionBatch } = require('./quarantineResolutionBatch.v1');
const { buildCuratedMasterSpecs } = require('./curatedMasterBatch.v1');
const { diagnosticMcqs } = require('./diagnosticMcqs.v1');
const { mcqBankExpansion } = require('./mcqBankExpansion.v1');
const { runMasterImport } = require('../pipeline/masterImportPipeline');
const { normalizeTitle } = require('../core/learningInventory');

/**
 * Generates persistent 25-question batch manifests for the ~2,021 inferred unique
 * master problems recorded in the read-only inventory snapshot.
 */
function buildMasterBacklogBatches(inventoryReport, batchSize = 25) {
  const uniqueMap = new Map();
  const teacherPrivateRows = [];
  for (const row of inventoryReport.questions || []) {
    if (row.masterOverrideStatus === 'teacher_private') {
      teacherPrivateRows.push({ id: row.id, tenantId: row.tenantId, title: row.title, status: row.status });
      continue;
    }
    const key = row.masterQuestionId || normalizeTitle(row.title) || row.id;
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, {
        canonicalKey: key,
        sampleQuestionId: row.id,
        title: row.title,
        slug: row.slug,
        difficulty: row.difficulty,
        suggestedTopics: row.classificationSuggestion?.topicIds || [],
        qualityFlags: row.qualityFlags || [],
        tenantCopyCount: 1,
      });
    } else {
      uniqueMap.get(key).tenantCopyCount += 1;
    }
  }

  const allUnique = [...uniqueMap.values()];
  const batches = [];
  for (let i = 0; i < allUnique.length; i += batchSize) {
    const slice = allUnique.slice(i, i + batchSize);
    batches.push({
      batchId: `master-batch-${String(Math.floor(i / batchSize) + 1).padStart(3, '0')}`,
      index: Math.floor(i / batchSize) + 1,
      count: slice.length,
      status: 'pending_review_and_repair',
      items: slice,
    });
  }
  return {
    generatedAt: new Date().toISOString(),
    reconciliation: {
      totalInstitutionRecords: (inventoryReport.questions || []).length,
      nonTeacherRecords: (inventoryReport.questions || []).length - teacherPrivateRows.length,
      teacherPrivateRecords: teacherPrivateRows.length,
      inferredUniqueMasterProblems: allUnique.length,
    },
    totalUniqueMasterProblems: allUnique.length,
    batchSize,
    totalBatches: batches.length,
    batches,
  };
}

function getAllFoundationMasterItems() {
  return [...foundationSpecs, ...foundationExpansionA, ...foundationExpansionB];
}

function getAllBeginnerMasterItems() {
  return [...beginnerCoreBatch, ...beginnerCoreBatch2, ...beginnerCoreBatch3, ...beginnerCoreBatch4, ...beginnerCoreBatch5, ...beginnerLegacyRepairBatch6, ...beginnerLegacyRepairBatch7];
}

function getAllIntermediateMasterItems() {
  return [...intermediateCoreBatch1, ...intermediateCoreBatch2, ...intermediateLegacyRepairBatch3, ...intermediateLegacyRepairBatch4, ...intermediateMissingReqBatch5, ...intermediateMissingReqBatch6A, ...intermediateMissingReqBatch6B, ...intermediateMissingReqBatch6C, ...intermediateMissingReqBatch7A];
}

function getAllAdvancedMasterItems() {
  return [...advancedCoreBatch1, ...advancedLegacyRepairBatch2, ...advancedMissingReqBatch3, ...advancedMissingReqBatch4A, ...advancedMissingReqBatch4B];
}

function getAllMcqMasterItems() {
  return [...diagnosticMcqs, ...mcqBankExpansion];
}

function getAllAuthoredMasterItems() {
  const curated = buildCuratedMasterSpecs();
  const seen = new Set(curated.map(c => c.masterQuestionId));
  const combined = [...curated];
  const orderedPools = [
    ...getAllFoundationMasterItems(),
    ...getAllBeginnerMasterItems(),
    ...getAllIntermediateMasterItems(),
    ...intermediateMissingReqBatch7B,
    ...intermediateLegacyRepairBatch8A,
    ...intermediateLegacyRepairBatch8B,
    ...intermediateLegacyRepairBatch8C,
    ...intermediateLegacyRepairBatch9A,
    ...intermediateLegacyRepairBatch9B,
    ...intermediateLegacyRepairBatch9C,
    ...intermediateLegacyRepairBatch10A,
    ...intermediateLegacyRepairBatch10B,
    ...intermediateLegacyRepairBatch10C,
    ...legacyRepairBatch10D,
    ...getAllAdvancedMasterItems(),
    ...advancedLegacyRepairBatch10E,
    ...advancedLegacyRepairBatch11A,
    ...advancedLegacyRepairBatch11B,
    ...advancedLegacyRepairBatch12A,
    ...advancedLegacyRepairBatch12B,
    ...advancedLegacyRepairBatch12C,
    ...advancedLegacyRepairBatch12D,
    ...advancedLegacyRepairBatch12E,
    ...advancedLegacyRepairBatch12F,
    ...advancedLegacyRepairBatch12G,
    ...beginnerLegacyRepairBatch13A,
    ...beginnerLegacyRepairBatch13B,
    ...beginnerLegacyRepairBatch13C,
    ...intermediateLegacyRepairBatch14A,
    ...intermediateLegacyRepairBatch14B,
    ...intermediateLegacyRepairBatch14C,
    ...beginnerLegacyRepairBatch13D,
    ...intermediateLegacyRepairBatch14D,
    ...intermediateLegacyRepairBatch14E,
    ...beginnerLegacyRepairBatch13E,
    ...intermediateLegacyRepairBatch14F,
    ...intermediateLegacyRepairBatch15A,
    ...intermediateLegacyRepairBatch15B,
    ...intermediateLegacyRepairBatch15C,
    ...intermediateLegacyRepairBatch15D,
    ...intermediateLegacyRepairBatch15E,
    ...intermediateLegacyRepairBatch15F,
    ...intermediateLegacyRepairBatch16A,
    ...beginnerLegacyRepairBatch13F,
    ...intermediateLegacyRepairBatch16B,
    ...beginnerLegacyRepairBatch13G,
    ...intermediateLegacyRepairBatch16C,
    ...beginnerLegacyRepairBatch13H,
    ...intermediateLegacyRepairBatch16D,
    ...beginnerLegacyRepairBatch13I,
    ...intermediateLegacyRepairBatch16E,
    ...beginnerLegacyRepairBatch13J,
    ...intermediateLegacyRepairBatch16F,
    ...intermediateLegacyRepairBatch16G,
    ...beginnerLegacyRepairBatch13K,
    ...advancedLegacyRepairBatch17A,
    ...advancedLegacyRepairBatch17B,
    ...beginnerLegacyRepairBatch13L,
    ...beginnerLegacyRepairBatch13M,
    ...advancedLegacyRepairBatch17C,
    ...beginnerLegacyRepairBatch13N,
    ...beginnerLegacyRepairBatch13O,
    ...beginnerLegacyRepairBatch13P,
    ...beginnerLegacyRepairBatch13Q,
    ...quarantineResolutionBatch,
    ...getAllMcqMasterItems(),
  ];
  for (const item of orderedPools) {
    if (!seen.has(item.masterQuestionId)) {
      seen.add(item.masterQuestionId);
      combined.push(item);
    }
  }
  return combined;
}

async function runBatchCheckpoint({ inventoryPath, manifestOutPath, mongoose, mode = 'dry_run', validate = false }) {
  if (inventoryPath && fs.existsSync(inventoryPath) && manifestOutPath) {
    const inv = JSON.parse(fs.readFileSync(inventoryPath, 'utf8'));
    const backlog = buildMasterBacklogBatches(inv, 25);
    fs.mkdirSync(path.dirname(manifestOutPath), { recursive: true, mode: 0o700 });
    fs.writeFileSync(manifestOutPath, JSON.stringify(backlog, null, 2) + '\n', { mode: 0o600 });
    return {
      backlogSummary: {
        ...backlog.reconciliation,
        totalUniqueMasterProblems: backlog.totalUniqueMasterProblems,
        totalBatches: backlog.totalBatches,
      },
    };
  }

  const items = getAllAuthoredMasterItems();
  const importRes = await runMasterImport(items, {
    mode,
    sourceName: 'authored:foundation80_beginner87_curated39_int25_adv25_mcqs60',
    batchSize: 25,
    runValidation: validate,
    requireJudge0: false,
  });
  return { itemsCount: items.length, importRes };
}

module.exports = {
  buildMasterBacklogBatches,
  getAllFoundationMasterItems,
  getAllBeginnerMasterItems,
  getAllIntermediateMasterItems,
  getAllAdvancedMasterItems,
  getAllMcqMasterItems,
  getAllAuthoredMasterItems,
  runBatchCheckpoint,
};
