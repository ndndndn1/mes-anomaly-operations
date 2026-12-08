/* Fab Signal Triage: original, dependency-free synthetic demo, 2026-12-08. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.FabTriage = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const TRAINING = [
    ['measurement', 'optical sensor signal flatlined while reference gauge stayed stable'],
    ['measurement', 'thermocouple reading spikes but redundant probe remains steady'],
    ['measurement', 'camera calibration offset makes image measurement inconsistent'],
    ['measurement', 'pressure transducer reports impossible values after calibration'],
    ['measurement', 'metrology gauge repeatability degraded across repeated readings'],
    ['measurement', 'sensor channel noise increased without matching process trend'],
    ['process', 'recipe temperature setpoint changed and film thickness drifted'],
    ['process', 'etch rate shifted after gas flow recipe adjustment'],
    ['process', 'lot yield declined with chamber pressure process drift'],
    ['process', 'deposition uniformity worsened after recipe step change'],
    ['process', 'wafer thickness gradient tracks altered process duration'],
    ['process', 'gas mixture shift caused etch profile variation'],
    ['equipment', 'transfer robot arm stalled with motor vibration alarm'],
    ['equipment', 'vacuum pump bearing fault triggered equipment shutdown'],
    ['equipment', 'robot gripper jam prevented wafer handoff'],
    ['equipment', 'chamber valve actuator failed to open during cycle'],
    ['equipment', 'cooling fan motor overheated and stopped'],
    ['equipment', 'load lock door interlock fault blocked transfer']
  ];
  const LABELS = ['measurement', 'process', 'equipment'];
  const STOP = new Set('a an and are as at be but by for from in into is it of on or the to was were with while without after during across'.split(' '));
  function tokenize(text) {
    return (text.toLowerCase().match(/[a-z][a-z0-9]*/g) || []).filter(w => w.length > 2 && !STOP.has(w));
  }
  function train(rows) {
    const counts = Object.fromEntries(LABELS.map(l => [l, Object.create(null)]));
    const totals = Object.fromEntries(LABELS.map(l => [l, 0]));
    const documents = Object.fromEntries(LABELS.map(l => [l, 0]));
    const vocabulary = new Set();
    for (const [label, text] of rows) {
      if (!LABELS.includes(label)) throw new Error('Unknown label');
      documents[label]++;
      for (const token of tokenize(text)) {
        vocabulary.add(token);
        counts[label][token] = (counts[label][token] || 0) + 1;
        totals[label]++;
      }
    }
    return { counts, totals, documents, vocabulary, size: rows.length };
  }
  function predict(model, text) {
    const known = tokenize(text).filter(t => model.vocabulary.has(t));
    if (!known.length) return { abstain: true, label: null, scores: {}, evidence: [] };
    const unique = [...new Set(known)];
    const logScores = {};
    for (const label of LABELS) {
      let log = Math.log(model.documents[label] / model.size);
      for (const token of known) {
        log += Math.log(((model.counts[label][token] || 0) + 1) / (model.totals[label] + model.vocabulary.size));
      }
      logScores[label] = log;
    }
    const max = Math.max(...Object.values(logScores));
    const exponentials = Object.fromEntries(LABELS.map(l => [l, Math.exp(logScores[l] - max)]));
    const denominator = Object.values(exponentials).reduce((a, b) => a + b, 0);
    const scores = Object.fromEntries(LABELS.map(l => [l, exponentials[l] / denominator]));
    const label = LABELS.reduce((a, b) => scores[a] >= scores[b] ? a : b);
    const others = LABELS.filter(l => l !== label);
    const evidence = unique.map(token => ({ token, weight: Math.log(((model.counts[label][token] || 0) + 1) / (model.totals[label] + model.vocabulary.size)) - Math.max(...others.map(other => Math.log(((model.counts[other][token] || 0) + 1) / (model.totals[other] + model.vocabulary.size)))) })).filter(x => x.weight > 0).sort((a, b) => b.weight - a.weight).slice(0, 4).map(x => x.token);
    return { abstain: false, label, scores, evidence, knownTokens: known.length };
  }
  return { TRAINING, LABELS, tokenize, train, predict };
});
