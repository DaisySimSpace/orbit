[English](README.md) | 中文

# @daisyspace/orbit

`@daisyspace/orbit` 延续 jspredict-dc v3，基于 [`satellite.js`](https://github.com/shashwatak/satellite-js) 提供卫星轨道传播与可见性计算。

新包从 **1.0.0** 开始独立编号，保留 jspredict-dc v3 的 32 个导出和原构建文件名。当前为待审查版本，npm 发布仍处于禁用状态。参见[来源记录](PROVENANCE.md)、[测试说明](TESTING.md)和[精度范围](ACCURACY.md)。

从 `jspredict-dc@3.0.2` 迁移时，改用 `import orbit from '@daisyspace/orbit'` 或 `const orbit = require('@daisyspace/orbit')`。请检查无效 TLE 和搜索失败时的异常处理。有效查询没有过境时返回空数组，过境搜索中传播失败会抛出异常。

## 这个包能做什么

- 按 UTC 时刻传播卫星位置
- 按时间窗采样星历
- 预测地面观测者的过境和可见窗口
- 根据轨道源或笛卡尔半径估算轨道周期
- 接受 TLE/2LE/3LE、OMM XML、OMM KVN、CSV、JSON GP 或已构建好的 `satrec` 输入
- 提供统一的轨道元数据与轨道根数解析接口

## 快速上手

```bash
npm ci --replace-registry-host=always
npm run build
```

```js
// 构建后在仓库根目录运行。
const jspredict = require('@daisyspace/orbit');

const tle = `ISS (ZARYA)
1 25544U 98067A   26111.20666667  .00010600  00000+0  19000-3 0  9999
2 25544  51.6416 160.4574 0004684  38.4897 102.1035 15.50271675444747`;

const observer = [39.9042, 116.4074, 0.05];
const time = new Date('2026-04-20T08:27:14Z');

const observation = jspredict.observeAt(tle, observer, time);
const ephemeris = jspredict.ephemeris(tle, observer, time, new Date('2026-04-20T09:27:14Z'), { minutes: 5 });
const transits = jspredict.findTransits(tle, observer, time, new Date('2026-04-23T08:27:14Z'), 0);
const debug = jspredict.findTransitsDebug(tle, observer, time, new Date('2026-04-23T08:27:14Z'), 0, 20, { scanStepMs: { minutes: 1 } });
```

## 历史演示

- 这里保留了 jspredict-dc 的原始演示，新包尚无在线演示。
- 仓库根目录演示页：[`index.html`](./index.html)

演示页基于 Cesium，用来做浏览器里的快速可视化验证，包含：

- 实时轨道渲染
- 2D 星下点轨迹查看
- UTC 时间轴拖动
- 采样预览面板
- 纯文本数据页，用于检查原始输出

## 继承的 API 历史（jspredict-dc v3 与 2.0）

### 改动重点

- v3 基于 `satellite.js` 6.x
- v3 不再把独立传播内核作为公共设计的一部分
- v3 接受统一后的轨道源输入，而不是只接受一种固定格式
- v3 使用原生 `Date`，不再依赖 moment 风格时间层

旧的 2.0 风格名称仍可作为兼容别名使用。新代码建议采用下表中的主 API。

## 支持的轨道输入

`@daisyspace/orbit` 支持以下输入：

- TLE 字符串，包括 `2LE` 和 `3LE`
- OMM XML 字符串
- OMM KVN 字符串
- 单记录 CSV 字符串
- JSON GP 对象
- JSON 字符串，包括 CelesTrak 的单记录数组返回
- 已经构建好的 `satrec` 对象

当前对 CelesTrak “Obtain GP Data” 的兼容目标是单记录载荷。多记录 catalog/feed 目前还没有单独的批量解析 API。

推荐使用的 v3 新入口：

- `normalizeOrbitSource(source)`
- `parseOrbitMetadata(source)`
- `parseOrbitElements(source)`
- `parseTle(source)`
- `fromTle(line1, line2)`
- `fromJsonGp(record)`
- `fromOmmXml(xml)`

## 主要 API

### 观测

- `observeAt(source, observerLocation?, time?)`

返回某个 UTC 时刻的单次观测结果。传入观测者位置后，还会附带方位角、仰角、斜距和多普勒相关信息。
`observerLocation` 对象输入额外支持 `altMeters` / `altitudeMeters` / `heightMeters`（米制高度）。

### 星历

- `ephemeris(source, observerLocation, start, end, interval?)`

在时间窗内按固定步长采样，返回一组观测结果。

星历步长和诊断参数 `scanStepMs` 换算后必须是至少 1 毫秒的有限时长，否则抛出 `RangeError`。建议用整数毫秒对齐采样时刻。星历每步转为 Date，不含终点。诊断扫描累加小数步长，恰好到达终点时包含该点。

### 过境预测

- `findTransits(source, observerLocation, start, end, minElevation?, maxTransits?)`
- `findTransitsDebug(source, observerLocation, start, end, minElevation?, maxTransits?, options?)`
- `transitSegment(source, observerLocation, start, end)`

用于搜索地面观测者的可见过境窗口。

`minElevation` 默认为 4 度，支持有限负数。非有限数值和数字字符串会抛出 `RangeError`。

`findTransitsDebug` 返回过境搜索和诊断采样中观测到的最高仰角。`sampledPoints` 仅统计按 `scanStepMs` 进行的诊断采样。搜索会在 30 秒粗采样点之间细查局部极大值和极小值，假定每个细查区间只有一个极值，无法保证检出所有擦地平线过境或短暂遮挡。

### 可见窗口

- `visibilityWindows(source, observerLocation, start, end)`
- `groundVisibilityWindows(source, observerLocation, start, end)`
- `satelliteVisibilityWindows(source1, source2, start, end, stepSeconds?)`

前者计算地面观测窗口，后者计算两颗卫星之间的互见窗口。

过境和可见窗口查询中，必要的传播计算失败会抛出 `Error`，诊断采样也遵循这一规则。成功查询但没有过境时，`findTransits` 返回空数组，`transitSegment` 返回 `null`。单时刻 `observeAt` 在传播失败时仍返回 `null`。

### 轨道周期

- `orbitalPeriodFromOrbitSource(source)`
- `orbitalPeriodFromCartesian3([x, y, z])`

根据轨道源或笛卡尔半径估算轨道周期。

### 运行时配置

- `setIterationLimit(max)`
- `printIntervalInfo(open)`

调用 `setIterationLimit('auto')` 可恢复地面和星间窗口的自动预算（最多 100 万次扫描），其他搜索恢复默认的 99,999 次。无参数读取始终返回数字。写回 `99999` 会启用显式限额，即使该数字来自默认配置。`setMax` 别名行为相同。

用于控制搜索算法的最大迭代次数和调试日志输出。
数值限额必须是大于等于 1 的有限数，小数向下取整。无效限额会抛出 `RangeError` 并保留原设置。

`findTransits`、`transits` 和 `findTransitsDebug` 默认使用 `DEFAULT_MAX_TRANSITS = 100`。`maxTransits` 应为非负整数。传入零时，即使过境正在进行也不返回记录。旧版对小数的实际效果是向上取整，现在会抛出 `RangeError`。只有持续时间大于零的过境才计入上限。

## 全部导出 API

| API | 说明 |
| --- | --- |
| `DEFAULT_MAX_TRANSITS` | `findTransits` / `findTransitsDebug` 默认使用的过境条目上限。 |
| `normalizeOrbitSource(source)` | 将任意支持的轨道输入归一化为标准内部结构。 |
| `parseOrbitMetadata(source)` | 返回统一后的身份信息、历元、轨道根数和派生轨道分类信息。 |
| `parseOrbitElements(source)` | 只返回统一后的轨道根数字段。 |
| `parseTle(source)` | 解析 TLE 专有元数据，如 NORAD 编号、国际代号、历元、圈次等。 |
| `fromTle(line1, line2)` | 从 TLE 两行文本构建标准轨道源。 |
| `fromJsonGp(record)` | 从 JSON GP 对象构建标准轨道源。 |
| `fromOmmXml(xml)` | 从 OMM XML 构建标准轨道源。 |
| `observeAt(source, observerLocation?, time?)` | 计算单个时刻的卫星观测结果。 |
| `getPositionByTime(...)` | 兼容别名，调用 `observeAt`。 |
| `ephemeris(source, observerLocation, start, end, interval?)` | 按时间步长采样星历。 |
| `getEphemeris(...)` | 兼容别名，调用 `ephemeris`。 |
| `findTransits(...)` | 搜索可见过境窗口。 |
| `transits(...)` | 兼容别名，调用 `findTransits`。 |
| `findTransitsDebug(...)` | 搜索过境并返回诊断信息，便于排查无过境原因。 |
| `transitSegment(...)` | 搜索单个过境窗口。 |
| `getTransitSegment(...)` | 兼容别名，调用 `transitSegment`。 |
| `visibilityWindows(...)` | 返回地面观测窗口，格式为 `[startMs, endMs]`。 |
| `getVisibilityWindows(...)` | 兼容别名，调用 `visibilityWindows`。 |
| `groundVisibilityWindows(...)` | 语义更明确的地面可见窗口接口（与 `visibilityWindows` 等价）。 |
| `getGroundVisibilityWindows(...)` | 兼容别名，调用 `groundVisibilityWindows`。 |
| `satelliteVisibilityWindows(...)` | 返回两颗卫星之间的互见窗口。 |
| `getSatelliteVisibilityWindows(...)` | 兼容别名，调用 `satelliteVisibilityWindows`。 |
| `orbitalPeriodFromOrbitSource(source)` | 从轨道源估算轨道周期。 |
| `orbitalPeriodFromTle(...)` | 兼容别名，调用 `orbitalPeriodFromOrbitSource`。 |
| `getOrbitalPeriodByTle(...)` | 兼容别名，调用 `orbitalPeriodFromOrbitSource`。 |
| `orbitalPeriodFromCartesian3([x, y, z])` | 从笛卡尔半径估算轨道周期。 |
| `getOrbitalPeriodByCartesian3(...)` | 兼容别名，调用 `orbitalPeriodFromCartesian3`。 |
| `setIterationLimit(max)` | 设置搜索算法允许的最大迭代次数。 |
| `setMax(max)` | 兼容别名，调用 `setIterationLimit`。 |
| `printIntervalInfo(open)` | 开关调试日志输出。 |
| `setDebugIntervalLogging(open)` | 兼容别名，调用 `printIntervalInfo`。 |

## 示例

```js
const jspredict = require('@daisyspace/orbit');

const tle = `STARLINK-1008
1 44714U 19074B   26109.91670139  .01912102  00000+0  47462-1 0  9994
2 44714  53.1550 346.4090 0001914  94.7468 310.9927 15.36899644  5865`;

const observer = [39.9042, 116.4074, 0.05];
const start = new Date('2026-04-20T08:00:00Z');
const end = new Date('2026-04-20T09:00:00Z');

const current = jspredict.observeAt(tle, observer, new Date('2026-04-20T08:27:14Z'));
const samples = jspredict.ephemeris(tle, observer, start, end, { minutes: 5 });
const passes = jspredict.findTransits(tle, observer, start, end, 0, 5);
const windows = jspredict.visibilityWindows(tle, observer, start, end);
const metadata = jspredict.parseOrbitMetadata(tle);
const elements = jspredict.parseOrbitElements(tle);
```

## 格式覆盖

仓库测试当前已经验证以下 CelesTrak GP 单记录格式都可以被归一化、解析并用于传播：

- `TLE` / `3LE`
- `2LE`
- `OMM XML`
- `OMM KVN`
- `JSON` 单记录数组返回
- `CSV`

## 依赖说明

### 运行时依赖

- [`satellite.js`](https://github.com/shashwatak/satellite-js) `^6.0.1`

### 开发依赖

- Rollup
- Jest
- CommonJS / JSON / Node resolve / 压缩等 Rollup 插件

### Demo 依赖

仓库根目录的演示页在浏览器里使用 Cesium，但 Cesium 不是这个包的运行时 npm 依赖。

## 协议

[BSD-3-Clause](LICENSE)。打包的 satellite.js 授权信息见[第三方许可说明](THIRD_PARTY_NOTICES.md)。
