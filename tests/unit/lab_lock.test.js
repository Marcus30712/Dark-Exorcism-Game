// v0.81 조합 시험장(개발용)은 이 컴퓨터에서 연 게임에서만 열리고, 열려 있어도 완전판을 풀지 않는다
{
  const fails = [], ok = (c, m) => { if (!c) fails.push(m); };
  const has = typeof labOk === 'function';
  ok(has, 'labOk(주소)가 있음');
  const L = (protocol, hostname, search) => ({protocol, hostname, search});
  if (has) {
    for (const [loc, want, m] of [
      [L('https:', 'marcus30712.github.io', '?combo'), false, '공개 사이트 ?combo'],
      [L('https:', 'marcus30712.github.io', '?seed=3&combo=1'), false, '공개 사이트 &combo'],
      [L('http:', 'marcus30712.github.io', '?combo'), false, '공개 사이트 http'],
      [L('https:', 'localhost.example.com', '?combo'), false, 'localhost로 시작하는 남의 주소'],
      [L('https:', '', '?combo'), false, '주인 이름이 빈 주소'],
      [L('blob:', '', '?combo'), false, 'blob 주소'],
      [L('file:', '', '?combo'), true, '파일로 연 게임'],
      [L('http:', 'localhost', '?combo'), true, 'localhost'],
      [L('http:', '127.0.0.1', '?seed=3&combo'), true, '127.0.0.1'],
      [L('http:', '[::1]', '?combo'), true, '[::1]'],
      [L('file:', '', ''), false, '파일이어도 ?combo가 없으면'],
      [L('file:', '', '?combos'), false, '?combos는 다른 낱말'],
      [null, false, '주소를 모를 때']
    ]) ok(labOk(loc) === want, m + ' → ' + want);
  }
  // 시험장이 열려 있어도 완전판은 코드로만 열린다
  const old = LAB;
  LAB = true;
  fullLock();
  ok(!fullOn(), '시험장이라고 완전판이 되지 않음');
  newGame('professor', null, 0, 'normal', 'normal', 7);
  G.queue.length = 0;
  show(null);
  G.stage = TRIAL_END;
  ok(trialStop(), '시험장에서 시작한 판도 체험판의 끝에서 멈춤');
  LAB = old;
  if (fails.length) { console.log('FAIL lab_lock (' + fails.length + ')\n  ' + fails.join('\n  ')); process.exitCode = 1; } else console.log('PASS lab_lock');
}
