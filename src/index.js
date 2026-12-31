const runtime = require('./runtime');
const core = require('./core');

// 运行时开关只保留最小表面，避免把内部状态暴露给调用方。
function setMax(max) {
  if (max == null) {
    return runtime.maxIterations;
  }
  if (max === 'auto') {
    runtime.maxIterations = runtime.DEFAULT_MAX_ITERATIONS;
    runtime.windowIterationLimit = null;
    return runtime.maxIterations;
  }

  if (!Number.isFinite(max) || max < 1) {
    throw new RangeError('max must be a finite number of at least 1 or "auto"');
  }

  runtime.maxIterations = Math.floor(max);
  runtime.windowIterationLimit = runtime.maxIterations;
  return runtime.maxIterations;
}

// 兼容 2.x 的调试开关：保留旧名字，同时让新代码可以统一用更直观的 API。
function printIntervalInfo(open) {
  runtime.printIntervalInfo = Boolean(open);
  return runtime.printIntervalInfo;
}

const api = {
  // 运行时配置。
  printIntervalInfo,
  setDebugIntervalLogging: printIntervalInfo,
  setMax,
  setIterationLimit: setMax,

  // 轨道输入归一化。
  DEFAULT_MAX_TRANSITS: core.DEFAULT_MAX_TRANSITS,
  normalizeOrbitSource: core.normalizeOrbitSource,
  parseOrbitMetadata: core.parseOrbitMetadata,
  parseOrbitElements: core.parseOrbitElements,
  parseTle: core.parseTle,
  fromTle: core.fromTle,
  fromJsonGp: core.fromJsonGp,
  fromOmmXml: core.fromOmmXml,

  // 单时刻观测与星历。
  observeAt: core.observeAt,
  getPositionByTime: core.observeAt,

  ephemeris: core.ephemeris,
  getEphemeris: core.ephemeris,

  // 过境与可见性。
  findTransits: core.findTransits,
  transits: core.findTransits,
  findTransitsDebug: core.findTransitsDebug,

  transitSegment: core.transitSegment,
  getTransitSegment: core.transitSegment,

  visibilityWindows: core.visibilityWindows,
  getVisibilityWindows: core.visibilityWindows,
  groundVisibilityWindows: core.groundVisibilityWindows,
  getGroundVisibilityWindows: core.groundVisibilityWindows,

  satelliteVisibilityWindows: core.satelliteVisibilityWindows,
  getSatelliteVisibilityWindows: core.satelliteVisibilityWindows,

  // 轨道周期。
  orbitalPeriodFromOrbitSource: core.orbitalPeriodFromOrbitSource,
  orbitalPeriodFromTle: core.orbitalPeriodFromOrbitSource,
  getOrbitalPeriodByTle: core.orbitalPeriodFromOrbitSource,

  orbitalPeriodFromCartesian3: core.orbitalPeriodFromCartesian3,
  getOrbitalPeriodByCartesian3: core.orbitalPeriodFromCartesian3,
};

module.exports = api;
