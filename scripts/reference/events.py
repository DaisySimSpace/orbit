"""Build independent ground and inter-satellite references with python-sgp4."""
from math import atan2, cos, degrees, hypot, radians, sin, sqrt
from pathlib import Path
import json
import sgp4
from sgp4.api import Satrec, WGS72

assert sgp4.__version__ == "2.25"
tle = {
    "iss": [
        "1 25544U 98067A   26111.20666667  .00010600  00000+0  19000-3 0  9999",
        "2 25544  51.6416 160.4574 0004684  38.4897 102.1035 15.50271675444747"],
    "geo": [
        "1 36287U 10001A   26109.85363417 -.00000277  00000+0  00000+0 0  9998",
        "2 36287   4.1565  60.5521 0003675 290.8249 304.3778  1.00271515 59584"],
}
sat = {k: Satrec.twoline2rv(*lines, WGS72) for k, lines in tle.items()}
radius = 6378.137
day = 86400000


def position(key, ms):
    days, rest = divmod(ms, day)
    code, xyz, _ = sat[key].sgp4(2440587.5 + days, rest / day)
    assert code == 0
    return xyz


def look(key, site, ms):
    d = ms / day - 10957.5
    t = d / 36525
    theta = radians(280.46061837 + 360.98564736629*d + 0.000387933*t*t - t**3/38710000)
    lat, lon, height = site
    phi, meridian = radians(lat), theta + radians(lon)
    e2 = 1 - (1 - 1 / 298.257223563)**2
    n = radius / sqrt(1 - e2*sin(phi)**2)
    x, y, z = position(key, ms)
    east = y*cos(meridian) - x*sin(meridian)
    radial = x*cos(meridian) + y*sin(meridian) - (n + height)*cos(phi)
    dz = z - (n*(1-e2) + height)*sin(phi)
    north = dz*cos(phi) - radial*sin(phi)
    up = dz*sin(phi) + radial*cos(phi)
    return [round(v, 8) for v in (degrees(atan2(east, north)) % 360,
            degrees(atan2(up, hypot(east, north))), hypot(east, north, up))]


def clearance(ms):
    p, q = position("iss", ms), position("geo", ms)
    delta = [b-a for a, b in zip(p, q)]
    u = -sum(a*b for a, b in zip(p, delta)) / sum(b*b for b in delta)
    u = min(1, max(0, u))
    return hypot(*(a + u*b for a, b in zip(p, delta))) - radius


def intervals(value, start, end):
    # First millisecond on the new side of each crossing.
    visible = value(start) >= 0
    edges = [start] if visible else []
    left = start
    while left < end:
        right = min(left + 1000, end)
        if (value(right) >= 0) != visible:
            lo, hi = left, right
            while hi - lo > 1:
                mid = (lo + hi) // 2
                if (value(mid) >= 0) == visible:
                    lo = mid
                else:
                    hi = mid
            edges.append(hi)
            visible = not visible
        left = right
    if visible:
        edges.append(end)
    return list(zip(edges[::2], edges[1::2]))


def ground(key, site, start, end, mask):
    def elevation(ms):
        return look(key, site, ms)[1]
    samples = [[ms, *look(key, site, ms)] for ms in (start, (start+end)//2, end)]
    passes = []
    for a, b in intervals(lambda ms: elevation(ms) - mask, start, end):
        peak = max(range(a, b, 100), key=elevation)
        peak = max(range(max(a, peak-100), min(b, peak+101)), key=elevation)
        passes.append(dict(start=a, end=b, apexTime=peak, maxElevation=elevation(peak)))
        samples.append([peak, *look(key, site, peak)])
    return dict(key=key, site=site, start=start, end=end, mask=mask, samples=samples, passes=passes)


start = 1776673634000  # 2026-04-20T08:27:14Z
end = start + day
scenarios = [ground("iss", [39.9042, 116.4074, 0.05], start, end, 0),
             ground("iss", [-33.87, 151.21, 0.12], start, end, 10),
             ground("geo", [0, 0, 0], start, end, 0),
             ground("geo", [0, 90, 0], start, start+3600000, 0)]
link = dict(start=start, end=start+21600000, windows=intervals(clearance, start, start+21600000))
data = dict(tle=tle, ground=scenarios, link=link)
out = Path(__file__).resolve().parents[2] / "test" / "reference" / "events.json"
out.write_text(json.dumps(data, indent=2) + "\n", encoding="ascii", newline="\n")
print([len(s["passes"]) for s in scenarios], len(link["windows"]))
