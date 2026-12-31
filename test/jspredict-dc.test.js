const jspredict = require('../jspredict-dc');

const tle = `STARLINK-1008
1 44714U 19074B   25161.68263397 -.00000019  00000+0  17641-4 0  9993
2 44714  53.0570 327.7014 0001437 100.0759 260.0392 15.06388553307751`;

const issTle = `ISS (ZARYA)
1 25544U 98067A   26111.20666667  .00010600  00000+0  19000-3 0  9999
2 25544  51.6416 160.4574 0004684  38.4897 102.1035 15.50271675444747`;

const beidouGeoTle = `BEIDOU-2 G1
1 36287U 10001A   26109.85363417 -.00000277  00000+0  00000+0 0  9998
2 36287   4.1565  60.5521 0003675 290.8249 304.3778  1.00271515 59584`;

const twoLineIssTle = `1 25544U 98067A   26110.78039753  .00009753  00000+0  18580-3 0  9990
2 25544  51.6325 224.2241 0006701 330.9223  29.1391 15.48857372562858`;

const celestrakJsonArray = `[{"OBJECT_NAME":"ISS (ZARYA)","OBJECT_ID":"1998-067A","EPOCH":"2026-04-20T18:43:46.346592","MEAN_MOTION":15.48857372,"ECCENTRICITY":0.00067015,"INCLINATION":51.6325,"RA_OF_ASC_NODE":224.2241,"ARG_OF_PERICENTER":330.9223,"MEAN_ANOMALY":29.1391,"EPHEMERIS_TYPE":0,"CLASSIFICATION_TYPE":"U","NORAD_CAT_ID":25544,"ELEMENT_SET_NO":999,"REV_AT_EPOCH":56285,"BSTAR":0.00018579997,"MEAN_MOTION_DOT":9.753e-5,"MEAN_MOTION_DDOT":0}]`;

const celestrakCsv = `OBJECT_NAME,OBJECT_ID,EPOCH,MEAN_MOTION,ECCENTRICITY,INCLINATION,RA_OF_ASC_NODE,ARG_OF_PERICENTER,MEAN_ANOMALY,EPHEMERIS_TYPE,CLASSIFICATION_TYPE,NORAD_CAT_ID,ELEMENT_SET_NO,REV_AT_EPOCH,BSTAR,MEAN_MOTION_DOT,MEAN_MOTION_DDOT
ISS (ZARYA),1998-067A,2026-04-20T18:43:46.346592,15.48857372,.00067015,51.6325,224.2241,330.9223,29.1391,0,U,25544,999,56285,.18579997E-3,.9753E-4,0`;

const celestrakKvn = `CCSDS_OMM_VERS = 2.0
CREATION_DATE  =
ORIGINATOR     =

OBJECT_NAME    = ISS (ZARYA)
OBJECT_ID      = 1998-067A
CENTER_NAME    = EARTH
REF_FRAME      = TEME
TIME_SYSTEM    = UTC
MEAN_ELEMENT_THEORY = SGP/SGP4

EPOCH          = 2026-04-20T18:43:46.346592
MEAN_MOTION    = 15.48857372
ECCENTRICITY   = .00067015
INCLINATION    = 51.6325
RA_OF_ASC_NODE = 224.2241
ARG_OF_PERICENTER = 330.9223
MEAN_ANOMALY   = 29.1391

EPHEMERIS_TYPE = 0
CLASSIFICATION_TYPE = U
NORAD_CAT_ID   = 25544
ELEMENT_SET_NO = 999
REV_AT_EPOCH   = 56285
BSTAR          = .18579997E-3
MEAN_MOTION_DOT = .9753E-4
MEAN_MOTION_DDOT = 0`;

const celestrakXml = `<?xml version="1.0" encoding="UTF-8"?>
<ndm xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="https://sanaregistry.org/r/ndmxml_unqualified/ndmxml-2.0.0-master-2.0.xsd">
<omm id="CCSDS_OMM_VERS" version="2.0">
<header><CREATION_DATE/><ORIGINATOR/></header><body><segment><metadata><OBJECT_NAME>ISS (ZARYA)</OBJECT_NAME><OBJECT_ID>1998-067A</OBJECT_ID><CENTER_NAME>EARTH</CENTER_NAME><REF_FRAME>TEME</REF_FRAME><TIME_SYSTEM>UTC</TIME_SYSTEM><MEAN_ELEMENT_THEORY>SGP4</MEAN_ELEMENT_THEORY></metadata><data><meanElements><EPOCH>2026-04-20T18:43:46.346592</EPOCH><MEAN_MOTION>15.48857372</MEAN_MOTION><ECCENTRICITY>.00067015</ECCENTRICITY><INCLINATION>51.6325</INCLINATION><RA_OF_ASC_NODE>224.2241</RA_OF_ASC_NODE><ARG_OF_PERICENTER>330.9223</ARG_OF_PERICENTER><MEAN_ANOMALY>29.1391</MEAN_ANOMALY></meanElements><tleParameters><EPHEMERIS_TYPE>0</EPHEMERIS_TYPE><CLASSIFICATION_TYPE>U</CLASSIFICATION_TYPE><NORAD_CAT_ID>25544</NORAD_CAT_ID><ELEMENT_SET_NO>999</ELEMENT_SET_NO><REV_AT_EPOCH>56285</REV_AT_EPOCH><BSTAR>.18579997E-3</BSTAR><MEAN_MOTION_DOT>.9753E-4</MEAN_MOTION_DOT><MEAN_MOTION_DDOT>0</MEAN_MOTION_DDOT></tleParameters></data></segment></body></omm>
</ndm>`;

const ommJson = {
  OBJECT_NAME: 'STARLINK-1008',
  OBJECT_ID: '2025-001A',
  CENTER_NAME: 'EARTH',
  REF_FRAME: 'TEME',
  TIME_SYSTEM: 'UTC',
  MEAN_MOTION: '15.06388553307751',
  ECCENTRICITY: '0.0001437',
  INCLINATION: '53.0570',
  RA_OF_ASC_NODE: '327.7014',
  ARG_OF_PERICENTER: '100.0759',
  MEAN_ANOMALY: '260.0392',
  EPHEMERIS_TYPE: '0',
  CLASSIFICATION_TYPE: 'U',
  NORAD_CAT_ID: '44714',
  ELEMENT_SET_NO: '999',
  REV_AT_EPOCH: '30775',
  BSTAR: '0.000017641',
  MEAN_MOTION_DOT: '-0.00000019',
  MEAN_MOTION_DDOT: '0',
  EPOCH: '2025-06-10T00:00:00.000Z',
};

const ommXml = `
<OMM>
  <OBJECT_NAME>STARLINK-1008</OBJECT_NAME>
  <OBJECT_ID>2025-001A</OBJECT_ID>
  <CENTER_NAME>EARTH</CENTER_NAME>
  <REF_FRAME>TEME</REF_FRAME>
  <TIME_SYSTEM>UTC</TIME_SYSTEM>
  <MEAN_MOTION>15.06388553307751</MEAN_MOTION>
  <ECCENTRICITY>0.0001437</ECCENTRICITY>
  <INCLINATION>53.0570</INCLINATION>
  <RA_OF_ASC_NODE>327.7014</RA_OF_ASC_NODE>
  <ARG_OF_PERICENTER>100.0759</ARG_OF_PERICENTER>
  <MEAN_ANOMALY>260.0392</MEAN_ANOMALY>
  <EPHEMERIS_TYPE>0</EPHEMERIS_TYPE>
  <CLASSIFICATION_TYPE>U</CLASSIFICATION_TYPE>
  <NORAD_CAT_ID>44714</NORAD_CAT_ID>
  <ELEMENT_SET_NO>999</ELEMENT_SET_NO>
  <REV_AT_EPOCH>30775</REV_AT_EPOCH>
  <BSTAR>0.000017641</BSTAR>
  <MEAN_MOTION_DOT>-0.00000019</MEAN_MOTION_DOT>
  <MEAN_MOTION_DDOT>0</MEAN_MOTION_DDOT>
  <EPOCH>2025-06-10T00:00:00.000Z</EPOCH>
</OMM>`;

const observerLocation = [39.9042, 116.4074, 0.05];
const observationTime = new Date('2025-06-10T12:00:00Z');

describe('jspredict-dc v3', () => {
  test('legacy API and new API share the same observation path', () => {
    const legacy = jspredict.getPositionByTime(tle, observerLocation, observationTime);
    const modern = jspredict.observeAt(tle, observerLocation, observationTime);

    expect(modern).toBeDefined();
    expect(legacy).toBeDefined();
    expect(modern.latitude).toBeCloseTo(legacy.latitude, 10);
    expect(modern.longitude).toBeCloseTo(legacy.longitude, 10);
    expect(modern.altitude).toBeCloseTo(legacy.altitude, 10);
  });

  test('JSON GP input is normalized and propagated', () => {
    const source = jspredict.fromJsonGp(ommJson);
    expect(source.kind).toBe('omm');

    const result = jspredict.observeAt(ommJson, observerLocation, observationTime);
    expect(result).toBeDefined();
    expect(result.eci).toHaveProperty('position');
  });

  test('OMM XML input is normalized and propagated', () => {
    const source = jspredict.fromOmmXml(ommXml);
    expect(source.kind).toBe('omm');

    const result = jspredict.observeAt(ommXml, observerLocation, observationTime);
    expect(result).toBeDefined();
    expect(result.sunlit).toEqual(expect.any(Boolean));
  });

  test('ephemeris and transit helpers still work', () => {
    const start = new Date('2025-06-10T00:00:00Z');
    const end = new Date('2025-06-10T02:00:00Z');

    const ephemeris = jspredict.ephemeris(tle, observerLocation, start, end, { minutes: 5 });
    expect(Array.isArray(ephemeris)).toBe(true);

    const transits = jspredict.transits(tle, observerLocation, start, end, 0, 5);
    expect(Array.isArray(transits)).toBe(true);

    const windows = jspredict.getVisibilityWindows(tle, observerLocation, start, end);
    expect(Array.isArray(windows)).toBe(true);
  });

  test('orbital period helpers return finite values', () => {
    const observation = jspredict.observeAt(tle, observerLocation, observationTime);
    const fromTle = jspredict.getOrbitalPeriodByTle(tle);
    const fromVector = jspredict.getOrbitalPeriodByCartesian3([
      observation.eci.position.x,
      observation.eci.position.y,
      observation.eci.position.z,
    ]);

    expect(Number.isFinite(fromTle)).toBe(true);
    expect(Number.isFinite(fromVector)).toBe(true);
  });

  test('satellite-to-satellite visibility helper returns windows', () => {
    const windows = jspredict.getSatelliteVisibilityWindows(tle, tle, new Date('2025-06-10T00:00:00Z'), new Date('2025-06-10T01:00:00Z'));
    expect(Array.isArray(windows)).toBe(true);
  });

  test('findTransits respects maxTransits=0', () => {
    const start = new Date('2025-06-10T00:00:00Z');
    const end = new Date('2025-06-11T00:00:00Z');
    const transits = jspredict.findTransits(tle, observerLocation, start, end, 0, 0);
    expect(transits).toEqual([]);
  });

  test('DEFAULT_MAX_TRANSITS is exposed as 100', () => {
    expect(jspredict.DEFAULT_MAX_TRANSITS).toBe(100);
  });

  test('observer-required APIs throw explicit errors when observer is missing', () => {
    const start = new Date('2025-06-10T00:00:00Z');
    const end = new Date('2025-06-11T00:00:00Z');

    expect(() => jspredict.findTransits(tle, null, start, end)).toThrow('findTransits requires observerLocation');
    expect(() => jspredict.visibilityWindows(tle, null, start, end)).toThrow('visibilityWindows requires observerLocation');
    expect(() => jspredict.transitSegment(tle, null, start, end)).toThrow('transitSegment requires observerLocation');
  });

  test('GEO propagation works for Beidou sample', () => {
    const time = new Date('2026-04-20T08:27:14Z');
    const observer = [39.9042, 116.4074, 0.05];
    const result = jspredict.observeAt(beidouGeoTle, observer, time);
    const period = jspredict.orbitalPeriodFromOrbitSource(beidouGeoTle);
    const windows = jspredict.visibilityWindows(beidouGeoTle, observer, time, new Date('2026-04-20T12:27:14Z'));

    expect(result).toBeDefined();
    expect(result.altitude).toBeGreaterThan(35000);
    expect(result.altitude).toBeLessThan(37000);
    expect(period).toBeGreaterThan(85000);
    expect(period).toBeLessThan(87000);
    expect(Array.isArray(windows)).toBe(true);
  });

  test('ISS baseline should produce at least one visible transit in 72h window', () => {
    const start = new Date('2026-04-20T08:27:14Z');
    const end = new Date('2026-04-23T08:27:14Z');
    const transits = jspredict.findTransits(issTle, observerLocation, start, end, 0, 100);
    expect(transits.length).toBeGreaterThan(0);
    expect(Number.isFinite(transits[0].apexTime)).toBe(true);
  });

  test('high-latitude observer can have no Beidou GEO transit in the window', () => {
    const start = new Date('2026-04-20T08:27:14Z');
    const end = new Date('2026-04-22T08:27:14Z');
    const polarObserver = [88, 116.4074, 0.05];
    const transits = jspredict.findTransits(beidouGeoTle, polarObserver, start, end, 10, 20);
    expect(transits).toEqual([]);
  });

  test('findTransitsDebug returns diagnostics when no transit is found', () => {
    const start = new Date('2026-04-20T08:27:14Z');
    const end = new Date('2026-04-22T08:27:14Z');
    const polarObserver = [88, 116.4074, 0.05];
    const result = jspredict.findTransitsDebug(beidouGeoTle, polarObserver, start, end, 10, 20, {
      scanStepMs: { minutes: 5 },
    });

    expect(Array.isArray(result.transits)).toBe(true);
    expect(result.diagnostics).toBeDefined();
    expect(result.diagnostics.scanStepMs).toBe(5 * 60 * 1000);
    expect(result.diagnostics).toHaveProperty('maxElevationInWindow');
    expect(result.diagnostics).toHaveProperty('closestToHorizonAt');
  });

  test('observer lat/lon swapped input emits warning', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const start = new Date('2026-04-20T08:27:14Z');
    const end = new Date('2026-04-21T08:27:14Z');
    const swappedObserver = [116.4074, 39.9042, 0.05];

    jspredict.findTransits(issTle, swappedObserver, start, end, 0, 5);

    expect(warnSpy).toHaveBeenCalled();
    expect(
      warnSpy.mock.calls.some((args) => String(args[0]).includes('[lon, lat, alt]')),
    ).toBe(true);

    warnSpy.mockRestore();
  });

  test('observer object altMeters is accepted and converted to km', () => {
    const result = jspredict.observeAt(issTle, {
      lat: 39.9042,
      lon: 116.4074,
      altMeters: 50,
    }, new Date('2026-04-20T08:27:14Z'));
    expect(result).toBeDefined();
    expect(Number.isFinite(result.elevation)).toBe(true);
  });

  test('groundVisibilityWindows aliases visibilityWindows', () => {
    const start = new Date('2026-04-20T08:27:14Z');
    const end = new Date('2026-04-20T12:27:14Z');
    const fromLegacy = jspredict.visibilityWindows(issTle, observerLocation, start, end);
    const fromGround = jspredict.groundVisibilityWindows(issTle, observerLocation, start, end);
    expect(fromGround).toEqual(fromLegacy);
  });

  test('parseTle returns normalized TLE metadata and elements', () => {
    const metadata = jspredict.parseTle(issTle);

    expect(metadata.format).toBe('tle');
    expect(metadata.name).toBe('ISS (ZARYA)');
    expect(metadata.noradCatalogNumber).toBe('25544');
    expect(metadata.internationalDesignator).toBe('1998-067A');
    expect(metadata.launchYear).toBe(1998);
    expect(metadata.launchNumberOfYear).toBe(67);
    expect(metadata.launchPiece).toBe('A');
    expect(metadata.epoch).toBe('2026-04-21T04:57:36.000Z');
    expect(metadata.meanMotion).toBeCloseTo(15.50271675, 8);
    expect(metadata.revolutionNumberAtEpoch).toBe(44474);
    expect(metadata.orbitClass).toBe('LEO');
  });

  test('parseOrbitMetadata normalizes OMM JSON and OMM XML consistently', () => {
    const fromJson = jspredict.parseOrbitMetadata(ommJson);
    const fromXml = jspredict.parseOrbitMetadata(ommXml);

    expect(fromJson.format).toBe('omm');
    expect(fromJson.name).toBe('STARLINK-1008');
    expect(fromJson.noradCatalogNumber).toBe('44714');
    expect(fromJson.meanMotion).toBeCloseTo(15.06388553307751, 12);
    expect(fromJson.epoch).toBe('2025-06-10T00:00:00.000Z');
    expect(fromXml).toMatchObject({
      format: fromJson.format,
      name: fromJson.name,
      noradCatalogNumber: fromJson.noradCatalogNumber,
      epoch: fromJson.epoch,
      meanMotion: fromJson.meanMotion,
      orbitClass: fromJson.orbitClass,
    });
  });

  test('parseOrbitElements returns semantic element fields only', () => {
    const elements = jspredict.parseOrbitElements(issTle);

    expect(Object.keys(elements).sort()).toEqual([
      'argumentOfPerigee',
      'bstar',
      'eccentricity',
      'ephemerisType',
      'epoch',
      'epochDayOfYear',
      'epochMs',
      'epochYear',
      'inclination',
      'meanAnomaly',
      'meanMotion',
      'meanMotionFirstDerivative',
      'meanMotionSecondDerivative',
      'orbitalPeriodSeconds',
      'rightAscensionOfAscendingNode',
      'revolutionNumberAtEpoch',
      'semiMajorAxisKm',
    ].sort());
    expect(elements.meanMotion).toBeGreaterThan(15);
    expect(elements.orbitalPeriodSeconds).toBeGreaterThan(5000);
  });

  test('L1: equivalent OMM representations preserve elements and UTC state vectors', () => {
    const baseline = jspredict.parseOrbitElements(celestrakJsonArray);
    for (const source of [celestrakXml, celestrakKvn, celestrakCsv]) {
      expect(jspredict.parseOrbitElements(source)).toEqual(baseline);
      for (const offset of [-3600000, 0, 86400000]) {
        const time = Date.parse('2026-04-20T18:43:46.346Z') + offset;
        expect(jspredict.observeAt(source, undefined, time).eci)
          .toEqual(jspredict.observeAt(celestrakJsonArray, undefined, time).eci);
      }
    }
  });

  test('all CelesTrak Obtain GP Data single-record formats can be normalized and propagated', () => {
    const formats = [
      { source: issTle, expectedKind: 'tle', expectedEpochPrefix: '2026-04-21T04:57:36', expectedName: 'ISS (ZARYA)' },
      { source: twoLineIssTle, expectedKind: 'tle', expectedEpochPrefix: '2026-04-20T18:43:46', expectedName: null },
      { source: celestrakXml, expectedKind: 'omm', expectedEpochPrefix: '2026-04-20T18:43:46', expectedName: 'ISS (ZARYA)' },
      { source: celestrakKvn, expectedKind: 'omm', expectedEpochPrefix: '2026-04-20T18:43:46', expectedName: 'ISS (ZARYA)' },
      { source: celestrakJsonArray, expectedKind: 'omm', expectedEpochPrefix: '2026-04-20T18:43:46', expectedName: 'ISS (ZARYA)' },
      { source: celestrakCsv, expectedKind: 'omm', expectedEpochPrefix: '2026-04-20T18:43:46', expectedName: 'ISS (ZARYA)' },
    ];

    for (const { source, expectedKind, expectedEpochPrefix, expectedName } of formats) {
      const normalized = jspredict.normalizeOrbitSource(source);
      const metadata = jspredict.parseOrbitMetadata(source);
      const observation = jspredict.observeAt(source, observerLocation, new Date('2026-04-20T20:00:00Z'));

      expect(normalized.kind).toBe(expectedKind);
      expect(metadata.noradCatalogNumber).toBe('25544');
      expect(metadata.epoch.startsWith(expectedEpochPrefix)).toBe(true);
      expect(metadata.name).toBe(expectedName);
      expect(observation).toBeDefined();
      expect(Number.isFinite(observation.latitude)).toBe(true);
    }
  });

  test('positive elevation must be covered by predicted transit window', () => {
    const current = new Date('2026-04-21T15:24:51.025Z');
    const start = new Date('2026-04-21T14:24:51.025Z');
    const end = new Date('2026-04-21T16:24:51.025Z');
    const observation = jspredict.observeAt(issTle, observerLocation, current);
    const transits = jspredict.findTransits(issTle, observerLocation, start, end, 0, 20);

    expect(observation.elevation).toBeGreaterThan(0);
    expect(
      transits.some((transit) => current.getTime() >= transit.start && current.getTime() <= transit.end),
    ).toBe(true);
  });
});
