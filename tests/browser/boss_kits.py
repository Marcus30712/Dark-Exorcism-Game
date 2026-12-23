"""막 보스 고유 공격을 진짜 브라우저에서 한 장씩 찍는다 (v0.7). 쓰는 법: python3 tests/browser/boss_kits.py 그림폴더"""
import sys, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[2]
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
SHOTS = [(0, 'dokchief', 'caneFlurry', 600), (0, 'dokchief', 'potion', 700), (1, 'gumiho', 'prowl', 700), (1, 'gumiho', 'threeNames', 500), (2, 'gangcheol', 'huntHorn', 1050),
         (3, 'imugi', 'straightPass', 1300), (5, 'bulgasari', 'whistle', 400), (6, 'jiha', 'trollSwarm', 1400), (6, 'jiha', 'hallCollapse', 900), (7, 'samdu', 'boulderDrop', 900),
         (7, 'samdu', 'mate', 1150), (8, 'saja', 'cart', 1050), (8, 'saja', 'turningHead', 900), (9, 'geuseunde', 'batSwarm', 1150),
         # v0.22 새 그림과 기술
         (3, 'imugi', 'humps', 950), (3, 'imugi', 'tailWave', 1500), (4, 'eoduk', 'impLeap', 900), (4, 'eoduk', 'curtains', 1900), (7, 'samdu', 'shadowTalon', 800), (7, 'samdu', 'wreck', 1220), (9, 'geuseunde', 'soilBox', 900), (9, 'geuseunde', 'wingSweep', 1300),
         # v0.26 2페이즈
         (0, 'dokchief', 'wallThrow', 1000), (0, 'dokchief', 'roofLeap', 1000), (0, 'dokchief', 'rampage', 1700), (1, 'gumiho', 'hairLash', 700), (1, 'gumiho', 'bloodPool', 2300), (1, 'gumiho', 'bloodRing', 1300),
         (2, 'gangcheol', 'thunderSpear', 900), (2, 'gangcheol', 'deadRiders', 1050), (2, 'gangcheol', 'stormEye', 2300), (3, 'imugi', 'finSpray', 1300), (3, 'imugi', 'maelstrom', 2000), (3, 'imugi', 'seaMaw', 1400),
         (4, 'eoduk', 'dreamFire', 2400), (4, 'eoduk', 'manyEyes', 900), (4, 'eoduk', 'wakeless', 2300),
         (5, 'bulgasari', 'moltenSpill', 2300), (5, 'bulgasari', 'pistonFist', 800), (5, 'bulgasari', 'furnaceBurst', 1300), (6, 'jiha', 'iceSpikes', 1100), (6, 'jiha', 'rockRoll', 1100), (6, 'jiha', 'avalanche', 1400),
         (7, 'samdu', 'boltFeather', 900), (7, 'samdu', 'thunderDive', 1100), (7, 'samdu', 'tempest', 900), (8, 'saja', 'twinScythe', 1000), (8, 'saja', 'soulHands', 1300), (8, 'saja', 'lastHarvest', 900),
         (9, 'geuseunde', 'giantBat', 1250), (9, 'geuseunde', 'rendingCry', 700), (9, 'geuseunde', 'endlessNight', 2600),
         # v0.28 3단계
         (0, 'dokchief', 'doctorScream', 1800), (0, 'dokchief', 'fourLegRush', 900), (0, 'dokchief', 'tornApart', 900), (1, 'gumiho', 'beastPounce', 1000), (1, 'gumiho', 'tailSweep', 900), (1, 'gumiho', 'redHunt', 1200),
         (2, 'gangcheol', 'headCharge', 900), (2, 'gangcheol', 'thunderClap', 800), (2, 'gangcheol', 'skyFall', 1500), (3, 'imugi', 'toothJaw', 800), (3, 'imugi', 'gazeSweep', 1500), (3, 'imugi', 'abyssSwallow', 1600),
         (4, 'eoduk', 'curtainFall', 800), (4, 'eoduk', 'eyeRain', 2200), (4, 'eoduk', 'eternalSleep', 1200),
         (5, 'bulgasari', 'sixLegs', 1300), (5, 'bulgasari', 'railRush', 1200), (5, 'bulgasari', 'runawayTrain', 1200), (6, 'jiha', 'mountainFist', 900), (6, 'jiha', 'caveBreath', 900), (6, 'jiha', 'mountainKneel', 1000),
         (7, 'samdu', 'boneWhirl', 2200), (7, 'samdu', 'boltEye', 900), (7, 'samdu', 'fourWings', 1100), (8, 'saja', 'boneCart', 900), (8, 'saja', 'fourArms', 900), (8, 'saja', 'soulMarch', 2300),
         (9, 'geuseunde', 'batTide', 2000), (9, 'geuseunde', 'shadowHand', 900), (9, 'geuseunde', 'foreverNight', 2900),
         # v0.9 중간 보스
         (0, 'yagwang', 'blueFlame', 700), (1, 'jangsan', 'howl', 500), (2, 'geumdwaeji', 'sevenPiglets', 1000), (3, 'geodaeha', 'scissor', 500),
         (4, 'yeommae', 'wail', 900), (5, 'yeoksin', 'sevenRooms', 1500), (6, 'baekdusan', 'torch', 1500), (7, 'bulgae', 'moonChaser', 1100),
         (8, 'jigwi', 'roomBurns', 800), (9, 'jangjamari', 'lastJest', 1700)]
MIDS = {'yagwang', 'jangsan', 'geumdwaeji', 'geodaeha', 'yeommae', 'yeoksin', 'baekdusan', 'bulgae', 'jigwi', 'jangjamari'}
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(locale='ko-KR', viewport={"width": 640, "height": 400}); pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(root.as_uri() + "/index.html"); pg.wait_for_timeout(500)
    pg.add_style_tag(content=".achv{display:none!important}")  # 막을 건너뛰어 뜨는 과업 알림은 가린다
    for st, bid, sk, wait in SHOTS:
        pg.evaluate("""([st,bid,sk,mid])=>{meta.set.story=false;newGame('professor',null,0,'normal','normal',7);G.queue.length=0;show(null);G.stage=st;stageToast();
          G.enemies.length=0;G.weapons.length=0;G.P.hp=G.P.maxHp=1e9;spawnBoss(bid,mid);const e=mid?G.mid:G.boss;e.x=G.P.x+70;e.y=G.P.y-30;e.hp=e.maxHp=1e12;e.ults=[];
          const D2=!mid&&BOSS[bid].p2;if(D2&&(D2.add.includes(sk)||D2.ults[0].sk===sk))e.p2=1;const D3=!mid&&BOSS[bid].p3;if(D3&&(D3.add.includes(sk)||D3.ults[0].sk===sk))e.p2=2;e.act=sk;BSK[sk].start(e);document.querySelector('#toast').innerHTML='';}""", [st, bid, sk, bid in MIDS])
        pg.wait_for_timeout(wait)
        pg.screenshot(path=str(out / f"boss_{st+1:02d}_{bid}_{sk}.png"))
        print(bid, sk, pg.evaluate("G.warns.length+G.ebul.length+G.ezones.length"))
    b.close()
print("오류", len(errs), errs[:2]); sys.exit(1 if errs else 0)
