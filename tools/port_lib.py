"""조선퇴마록 소스에서 직업 하나에 딸린 덩어리를 꺼내는 도우미 (v0.13 새 퇴마사 옮기기).
조선판 저장소는 읽기만 한다. 꺼낸 글은 tools/port_<직업>.py가 이름표(id)와 글을 바꿔 새 파일로 쓴다."""
import re, pathlib
def block(text, start):
    """start 위치(여는 중괄호가 있는 줄의 처음)에서 시작해 짝이 맞는 닫는 중괄호까지. 문자열·주석 안의 중괄호는 세지 않는다."""
    i = text.index('{', start); depth = 0; j = i; n = len(text); q = None
    while j < n:
        ch = text[j]
        if q:
            if ch == '\\': j += 2; continue
            if ch == q: q = None
            elif q == '`' and ch == '$' and text[j+1] == '{':   # 템플릿 안의 ${ }
                k = block_end_expr(text, j+1); j = k; continue
        else:
            if ch in '\'"`': q = ch
            elif ch == '/' and text[j+1] == '/': j = text.index('\n', j); continue
            elif ch == '/' and text[j+1] == '*': j = text.index('*/', j) + 2; continue
            elif ch == '{': depth += 1
            elif ch == '}':
                depth -= 1
                if depth == 0: return text[start:j+1]
        j += 1
    raise SystemExit('짝이 안 맞는 중괄호')
def block_end_expr(text, i):
    depth = 0; j = i
    while True:
        if text[j] == '{': depth += 1
        elif text[j] == '}':
            depth -= 1
            if depth == 0: return j + 1
        j += 1
def entry(text, key, indent='  '):
    """`<indent>key: {` 로 시작하는 표 항목 하나(정확히 한 번 있어야 함)."""
    pat = re.compile(r'^' + re.escape(indent) + re.escape(key) + r': \{', re.M)
    ms = list(pat.finditer(text))
    if len(ms) != 1: raise SystemExit(f'{key}: {len(ms)}번 나옴(한 번이어야 함)')
    return block(text, ms[0].start())
def rename_ids(code, idmap):
    """낱말 경계로 이름표를 바꾼다(긴 이름부터)."""
    for a in sorted(idmap, key=len, reverse=True):
        code = re.sub(r'(?<![\w가-힣])' + re.escape(a) + r'(?![\w가-힣])', idmap[a], code)
    return code
def swap_text(code, pairs, strict=True):
    for a, b in pairs:
        if strict and a not in code: raise SystemExit('바꿀 글이 없음: ' + a[:40])
        code = code.replace(a, b)
    return code
def korean_strings(code):
    return sorted(set(m.group(0) for m in re.finditer(r"'[^'\n]*[가-힣一-鿿][^'\n]*'|`[^`]*[가-힣一-鿿][^`]*`", code)))
