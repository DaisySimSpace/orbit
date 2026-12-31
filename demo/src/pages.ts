export const site = 'https://daisysimspace.github.io'
export const pages = [
  {
    key: 'passes',
    path: '',
    name: ['Passes', '过境预测'],
    title: ['ISS pass prediction over Beijing', '国际空间站过境预测与北京站仰角曲线'],
    description: [
      'Replay an ISS pass over Beijing on April 21, 2026. Choose a minimum elevation and compare rise time, peak elevation, set time and duration with Orbit for JavaScript.',
      '回放 2026 年 4 月 21 日国际空间站飞越北京的过程。调整最低仰角，比较每次过境的开始时间、峰值、结束时间与持续时长，查看 JavaScript 和 TypeScript 示例。',
    ],
    question: ['When should the station start tracking the ISS?', '北京站应该在什么时候开始跟踪国际空间站？'],
    answer: [
      'With a 10° minimum elevation, the first pass on April 21, 2026 starts at 15:21:35 UTC and ends at 15:28:13 UTC. That gives the antenna about 6 minutes and 38 seconds. Raise the mask to 30° to see how an obstructed horizon shortens the window. These times describe a recorded orbit, not a forecast for today.',
      '按 10° 最低仰角计算，2026 年 4 月 21 日第一次满足条件的过境从 UTC 15:21:35 持续到 15:28:13，天线可跟踪约 6 分 38 秒。把仰角提高到 30°，就能比较地面遮挡对可用时长的影响。这里回放的是固定历元的轨道样例。',
    ],
    call: 'orbit.findTransits(source, station, start, end, 10)',
  },
  {
    key: 'observer',
    path: 'observer/',
    name: ['Observer', '卫星观测'],
    title: ['Satellite azimuth, elevation and range calculator', '卫星方位角、仰角与斜距计算'],
    description: [
      'Read ISS antenna pointing angles on a sky plot for Beijing, Tokyo, London or Sydney. Change the UTC time to calculate azimuth, elevation and slant range.',
      '切换北京、东京、伦敦或悉尼地面站，指定 UTC 时刻，计算国际空间站的方位角、仰角和斜距。在天空图中查看天线指向。',
    ],
    question: ['How do I read the sky plot?', '怎样根据天空图调整天线指向？'],
    answer: [
      'Read azimuth clockwise from true north. East is 90°. Elevation increases from 0° at the outer ring to 90° at the center. A negative elevation places the ISS below the horizon. Slant range measures the distance from the antenna to the ISS, while altitude is measured above the reference ellipsoid.',
      '方位角从正北开始顺时针增加，90° 指向正东。天空图外圈为地平线，中心是仰角 90° 的天顶。仰角为负时，国际空间站位于地平线下。斜距从天线量到卫星，高度则以参考椭球面为基准。',
    ],
    call: "orbit.observeAt(source, station, '2026-04-21T15:24:54Z')",
  },
  {
    key: 'visibility',
    path: 'visibility/',
    name: ['Visibility', '可见窗口'],
    title: ['Ground station and inter-satellite visibility windows', '地面站可见窗口与卫星间视线分析'],
    description: [
      'Compare ISS visibility from four ground stations with line of sight between the ISS and BeiDou-2 G1. Explore 6, 12 and 24 hour windows and contact durations.',
      '计算地面站与国际空间站之间的几何可见窗口，或分析国际空间站与北斗二号 G1 的星间视线遮挡。按 6、12 或 24 小时查询开始、结束与持续时间。',
    ],
    question: ['Why do ground and satellite contact windows differ?', '为什么地面和星间的可见窗口不同？'],
    answer: [
      'For a ground station, Orbit checks whether the ISS is above the local horizon. For two satellites, it checks whether Earth blocks the line joining them. The inter-satellite example uses a 30-second step, so treat its boundaries as estimates. Neither calculation accounts for weather or radio link quality.',
      '地面站模式检查卫星是否升到当地地平线以上。星间模式检查两颗卫星之间的连线是否被地球遮挡。星间样例使用 30 秒步长，窗口边界为近似值。两种结果都没有计入天气和无线电链路质量。',
    ],
    call: 'orbit.visibilityWindows(source, station, start, end)',
  },
  {
    key: 'ephemeris',
    path: 'ephemeris/',
    name: ['Ephemeris', '星历采样'],
    title: ['ISS ephemeris generator and CSV download', '国际空间站星历生成与 CSV 导出'],
    description: [
      'Generate time-stamped latitude, longitude, altitude and elevation samples from an ISS TLE. Choose a sampling interval and export the resulting ephemeris as CSV.',
      '根据国际空间站 TLE 生成星历，按 5 至 60 秒的间隔采样 UTC 时间、经纬度、高度和北京站仰角，并下载 CSV 文件。',
    ],
    question: ['How many points will the CSV contain?', '如何确定导出的星历有多少条记录？'],
    answer: [
      'Sampling every 30 seconds from 15:20 to 15:30 UTC produces 20 rows. The first sample is at 15:20:00 and the last at 15:29:30. The end time is excluded so successive intervals can be joined without a duplicate row. Pass the interval to ephemeris in milliseconds.',
      '从 UTC 15:20 到 15:30，每 30 秒采样一次，可得到 20 条记录。第一条为 15:20:00，最后一条为 15:29:30。结束时刻不参与采样，因此可以直接拼接相邻的时间段。调用 ephemeris 时，间隔使用毫秒。',
    ],
    call: "orbit.ephemeris(source, station, '2026-04-21T15:20:00Z', '2026-04-21T15:30:00Z', 30000)",
  },
  {
    key: 'data',
    path: 'orbit-data/',
    name: ['Orbit data', '轨道数据'],
    title: [
      'TLE and OMM parser for XML, KVN, CSV and JSON GP',
      'TLE 与 OMM 在线解析工具，支持 XML、KVN、CSV 和 JSON GP',
    ],
    description: [
      'Paste a TLE or OMM record and inspect its NORAD ID, epoch, orbital period, inclination and eccentricity in your browser. Compare the same ISS orbit in five formats.',
      '在浏览器中解析 TLE、OMM XML、KVN、CSV 和 JSON GP 数据，查看 NORAD 编号、历元、轨道周期、轨道倾角与偏心率。可直接对比同一轨道的五种格式。',
    ],
    question: [
      'How can I check that two records describe the same orbit?',
      '如何判断两条记录描述的是不是同一组轨道根数？',
    ],
    answer: [
      'Compare the NORAD catalog number and epoch first. Records for the same satellite can represent different times. Then compare inclination, eccentricity and mean motion. The five samples describe the ISS on April 20, 2026. TLE fields have fixed widths, so the final digits can differ from OMM.',
      '先对照 NORAD 目录编号和历元。同一颗卫星在不同时间可能有多组轨道根数。再比较倾角、偏心率和平均运动。这里的五份样例都描述 2026 年 4 月 20 日的国际空间站。TLE 字段宽度固定，末位数字可能与 OMM 存在差异。',
    ],
    call: 'orbit.parseOrbitMetadata(orbit.normalizeOrbitSource(source))',
  },
] as const
export type Page = (typeof pages)[number]
export const href = (page: Page, zh: boolean) => import.meta.env.BASE_URL + (zh ? 'zh/' : '') + page.path
