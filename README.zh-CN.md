<a href="https://daisysimspace.github.io/orbit/zh/"><img src="https://raw.githubusercontent.com/DaisySimSpace/orbit/main/demo/public/logo-light.png" width="100" height="100" alt="DaisySpace"></a>

# @daisyspace/orbit

**[打开交互演示 · 回放国际空间站经过北京的过程](https://daisysimspace.github.io/orbit/zh/)**

**预测卫星何时经过地面站上空、天线该指向哪里，以及卫星能在地平线上方停留多久。**

Orbit 是面向 JavaScript 和 TypeScript 的卫星跟踪与过境预测工具包。输入 TLE 或 OMM 轨道数据、观测站位置和 UTC 时间范围，就能计算卫星位置和可见窗口。Orbit 使用 [satellite.js](https://github.com/shashwatak/satellite-js) 进行 SGP4 轨道传播，并完成坐标转换、星历采样和过境搜索。

[English](README.md) · [快速上手](#快速上手) · [TypeScript](#typescript) · [API 索引](#全部导出-api) · [精度说明](ACCURACY.md)

| 应用场景 | 调用方法 | 计算结果 |
| --- | --- | --- |
| 地面站排班 | `findTransits` | 卫星升至指定仰角和降回该仰角的时刻、过境时长、最大仰角 |
| 天线指向显示 | `observeAt` | 指定时刻的方位角、仰角和斜距 |
| 卫星地图 | `ephemeris` | 带时间戳的经纬度和高度序列 |
| 视线遮挡分析 | `visibilityWindows`、`satelliteVisibilityWindows` | 卫星在地平线上方的时间段，或两颗卫星之间未被地球遮挡的时间段 |

## 快速上手

**在 2026 年 4 月 21 日这一天（UTC），从北京观测国际空间站，第一次仰角超过 10° 是什么时候？** 下面的示例使用固定轨道数据，安装依赖后即可离线复现。

在应用项目中安装 [npm 包](https://www.npmjs.com/package/@daisyspace/orbit)。

```bash
npm install @daisyspace/orbit
```

### JavaScript（ES 模块）

将代码保存为项目中的 `passes.mjs`，运行 `node passes.mjs`。地面站数组依次为纬度（度）、经度（度）和海拔（千米）。最后两个参数指定最低仰角为 10°，只取第一次过境。

```js
import orbit from '@daisyspace/orbit'

const tle = [
  '1 25544U 98067A   26111.20666667  .00010600  00000+0  19000-3 0  9999',
  '2 25544  51.6416 160.4574 0004684  38.4897 102.1035 15.50271675444747',
].join('\n')
const beijing = [39.9042, 116.4074, 0.05]
const start = '2026-04-21T00:00:00Z'
const end = '2026-04-22T00:00:00Z'

const [pass] = orbit.findTransits(tle, beijing, start, end, 10, 1)
if (pass) {
  console.log(new Date(pass.start).toISOString(), new Date(pass.end).toISOString())
  console.log(pass.maxElevation.toFixed(1) + '°')
}
```

```text
2026-04-21T15:21:35.156Z 2026-04-21T15:28:13.125Z
74.5°
```

国际空间站在 10° 仰角以上停留约 6 分 38 秒。这里计算的是几何可见性。实际能否目视观测，还受日照、云层和地面遮挡等因素影响。

### TypeScript

在这次过境期间，地面站测得的仰角和斜距是多少？将下方代码保存为 `observe.mts`。包内已附带类型声明，使用默认导入获取 SDK，用 `type` 导入数据类型。传播失败时可能返回 `null`，观测站相关字段也可能为空。

```ts
import orbit, { type ObserverLocation, type ObserveResult } from '@daisyspace/orbit'

const tle = [
  '1 25544U 98067A   26111.20666667  .00010600  00000+0  19000-3 0  9999',
  '2 25544  51.6416 160.4574 0004684  38.4897 102.1035 15.50271675444747',
].join('\n')
const station: ObserverLocation = [39.9042, 116.4074, 0.05]
const time = '2026-04-21T15:24:51.025Z'
const point: ObserveResult | null = orbit.observeAt(tle, station, time)

if (point?.elevation == null || point.rangeSat == null) {
  throw new Error('Station observation unavailable')
}
console.log(point.elevation.toFixed(1) + '°', point.rangeSat.toFixed(1) + ' km')
```

```bash
npx tsc --strict --target ES2022 --module NodeNext observe.mts
node observe.mjs
```

```text
74.3° 431.1 km
```

### CommonJS

将代码保存为 `period.cjs`，运行 `node period.cjs`，估算距地心 7,000 千米的圆轨道周期。

```js
const orbit = require('@daisyspace/orbit')

const seconds = orbit.orbitalPeriodFromCartesian3([7000, 0, 0])
console.log((seconds / 60).toFixed(1) + ' min')
```

```text
97.1 min
```

### 从源码构建

```bash
git clone https://github.com/DaisySimSpace/orbit.git
cd orbit
npm ci --replace-registry-host=always
npm run build
```

在仓库根目录运行 `npm pack --ignore-scripts`，然后在应用项目中运行 `npm install /path/to/daisyspace-orbit-1.0.0.tgz`，把路径换成实际生成的文件路径。安装后即可使用以上导入方式。浏览器通过普通脚本加载 `dist/orbit.umd.js` 后，可使用全局变量 `DaisySpaceOrbit`。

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

下列方法用于统一输入格式或读取轨道数据。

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

前两个方法计算地面观测窗口，第三个方法计算星间互见窗口。星间采样步长以秒为单位，必须是大于零的有限数。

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

`findTransits`、`transits` 和 `findTransitsDebug` 默认使用 `DEFAULT_MAX_TRANSITS = 100`。`maxTransits` 应为非负整数。传入零时，即使过境正在进行也不返回记录。传入小数会抛出 `RangeError`。只有持续时间大于零的过境才计入上限。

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

## 验证与许可

[测试说明](TESTING.md)和[精度说明](ACCURACY.md)列出了参考数据、误差范围及采样假设。预测当前轨道时，请使用近期轨道根数。

[BSD-3-Clause](LICENSE) · [第三方许可](THIRD_PARTY_NOTICES.md) · [来源记录](PROVENANCE.md)
