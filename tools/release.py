"""버전을 새로 매긴다: 파일 내용으로 해시를 만들어 index.html, version.json, sw.js 에 넣는다."""
import hashlib, json, pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent
def h(files):
    d = hashlib.sha256()
    for f in sorted(files):
        d.update(f.relative_to(R).as_posix().encode()); d.update(f.read_bytes())
    return d.hexdigest()[:10]
art = h((R / 'a').iterdir())
ix = R / 'index.html'
s = ix.read_text(encoding='utf-8')
s = re.sub(r'(<html lang="ko")( data-v="[^"]*")?', r'\1', s)
s = re.sub(r'(src="js/[\w.]+\.js)(\?v=\w+)?"', r'\1"', s)
ix.write_text(s, encoding='utf-8')
v = hashlib.sha256((h([ix, *(R / 'js').iterdir()]) + art).encode()).hexdigest()[:10]
s = s.replace('<html lang="ko"', f'<html lang="ko" data-v="{v}"', 1)
s = re.sub(r'(src="js/[\w.]+\.js)"', rf'\1?v={v}"', s)
ix.write_text(s, encoding='utf-8')
(R / 'version.json').write_text(json.dumps({'v': v}) + '\n')
sw = R / 'sw.js'
sw.write_text(re.sub(r"sky-art-\w+", 'sky-art-' + art, sw.read_text(encoding='utf-8')), encoding='utf-8')
print(v, art)
