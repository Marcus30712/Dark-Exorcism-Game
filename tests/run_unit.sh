#!/usr/bin/env bash
# 단위 시험 전부 실행: bash tests/run_unit.sh [게임.html]
# SHARD=1/2 · SHARD=2/2: 두 대가 나눠 돌릴 때 제 몫만(v0.80, GitHub가 씀). LIST=1: 돌리지 않고 이름만 적는다
cd "$(dirname "$0")/.." || exit 1
G=${1:-index.html}; fail=0; S=${SHARD:-1/1}; I=${S%/*}; N=${S#*/}; n=0
# 실제로 도는 파이썬을 고른다(윈도에서는 python3가 마이크로소프트 스토어 바로가기라 있어도 돌지 않음)
PY=; for p in python3 python; do "$p" -c '' 2>/dev/null && { PY=$p; break; }; done
if [ -z "$1" ] && [ -z "$LIST" ]; then
  if [ -n "$PY" ]; then "$PY" build.py --check || fail=1; else echo "FAIL build --check: 파이썬(python3·python)을 찾지 못함"; fail=1; fi
fi   # v18.0: src/ 를 고친 뒤 index.html 을 다시 만들었는지
# t 시험 [이름=값 …]: 차례대로 번호를 매겨 제 몫만 돌린다
t() {
  local f=tests/unit/$1.test.js; shift
  n=$((n + 1)); [ $((n % N)) = $((I % N)) ] || return 0
  if [ -n "$LIST" ]; then echo "$f $*"; else env "$@" node tests/harness.js "$G" "$f" || fail=1; fi
}
for f in tests/unit/*.test.js; do
  case "$f" in *fx_alpha_save*|*tale_save*|*save_guard*) continue;; esac
  f=${f##*/}; t "${f%.test.js}"
done
F=tests/fixtures
t fx_alpha_save SAVE=$F/save_fxA_bad.json WANT=1
t fx_alpha_save SAVE=$F/save_fxA_mid.json WANT=0.7
t diag DIAG_SAVE=$F/diag_unclean.json WANT=unclean
t diag DIAG_SAVE=$F/diag_hidden.json WANT=hidden
t ent_size SAVE=$F/save_ent_bad.json
t save_guard   # v19.8 저장 지키기·저장 코드
t save_guard SAVE=$F/save_v12.json
t save_guard SAVE=$F/save_broken.txt SAVE_BAK=$F/save_bak_ok.json WANT=rescue
t save_guard SAVE=$F/save_broken.txt WANT=none
t save_guard SAVE=$F/save_empty.txt WANT=empty   # v20.4 빈 저장
t save_guard SAVE=$F/save_blank.txt WANT=empty
t unlock_all SAVE=$F/save_t5_photographer.json   # v0.81 이미 이룬 과업의 상이 늘어난 것
[ -n "$LIST" ] && exit 0
[ $fail = 0 ] && echo "ALL PASS" || { echo "SOME FAILED"; exit 1; }
