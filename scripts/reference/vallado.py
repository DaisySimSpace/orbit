"""Extract numerical verification rows, without running a propagator."""
from datetime import datetime, timezone, timedelta
from hashlib import sha256
from pathlib import Path
import json
import sgp4

assert sgp4.__version__ == "2.25"
folder = Path(sgp4.__file__).parent
out = Path(__file__).resolve().parents[2] / "test" / "reference"
out.mkdir(exist_ok=True)
hashes = {}


def lines(name):
    raw = (folder / name).read_bytes().replace(b"\r\n", b"\n")
    hashes[name] = sha256(raw).hexdigest()
    return raw.decode("ascii").splitlines()


cases = {}
tle = lines("SGP4-VER.TLE")
for key in ["00005", "04632", "06251", "08195", "14128", "24208"]:
    i = next(i for i, line in enumerate(tle) if line.startswith("1 " + key))
    first, second = tle[i][:69], tle[i + 1][:69]
    assert second.startswith("2 " + key)
    year = 2000 + int(first[18:20])
    epoch = datetime(year, 1, 1, tzinfo=timezone.utc) + timedelta(
        days=int(first[20:23]) - 1, microseconds=int(first[24:32]) * 864)
    cases[key] = dict(tle=[first, second], epoch=epoch.isoformat(), vectors=[])

for row in lines("tcppver.out"):
    fields = row.split()
    if fields[1] == "xx":
        case = cases.get(fields[0].zfill(5))
    elif case:
        case["vectors"].append(list(map(float, fields[:7])))

data = dict(sha256LF=hashes, cases=cases)
(out / "vallado.json").write_text(json.dumps(data, indent=2) + "\n", encoding="ascii", newline="\n")
print({key: len(c["vectors"]) for key, c in cases.items()})
