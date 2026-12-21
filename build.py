import json
from pathlib import Path
root=Path(__file__).parent
raw=json.loads((root/'catalog.json').read_text())
assert len({card[0] for card in raw})==len(raw)
assert all(len(x) in (10,11) and 1 <= x[8] <= 5 and 1 <= x[9] <= 5 for x in raw)
script=(root/'app.js').read_text().replace('__DATA__',json.dumps(raw,ensure_ascii=False).replace('<','\\u003c'))
out=(root/'template.html').read_text().replace('__CSS__',(root/'style.css').read_text()).replace('__JS__',script)
(root/'index.html').write_text(out)
