"""C04。第二章の任意戦で道具を使い、タブ非表示・再開・勝敗を本編の画面で検証。"""
import argparse
import os
import subprocess
import sys
from pathlib import Path
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'lab/visual-phase5-3-a2/tools'))
from room import local

ap = argparse.ArgumentParser()
ap.add_argument('--size', default='1366x768')
ap.add_argument('--before', action='store_true', help='修正前に消費が残ることを再現する')
args = ap.parse_args()
out = Path(os.environ['TMPDIR'])
a, b = map(int, args.size.split('x'))
seed = """() => {
  const H=HV,C=Ch2,autumn={...H.newState(),place:'court',phase:'free',step:'zz',
    words:H.WORD_ORDER.filter(k=>k!=='mira'),exp:900,f:{sel:1,tower7:1,in_zz:1}};
  const s=C.carry(autumn);
  Object.assign(s,{step:'xx',phase:'after',place:'hill',exp:1930,words:H.WORD_ORDER.slice(),
    tags:['pupilA','lotta','fin','nils'],slots:['pupilA']});
  Object.assign(s.f,{in_xx:1,cleared:1,day:12,in_m2:1,in_w2:1,tagbook:1,watchTip:1,selAsk:1});
  for(const [id,f] of Object.entries(C.fights))if(f.must)s.f['f_'+id]=1;
  s.items.pan=3;
  const k='opw.beyond9.finn.';
  localStorage[k+'set']='a';localStorage[k+'a.now']=JSON.stringify(s);
  localStorage[k+'a.ch1']=JSON.stringify(autumn);
}"""
waiting = 'HV.world.fighting && HV.bt && !HV.busy() && !HV.bt.over'
def press(selector):
    button=p.locator(selector).first
    if a<=1180:
        button.tap()
    else:
        button.click()

def shot(name):
    p.screenshot(path=out/(f'save-{args.size}-{name}.jpg'), quality=86)

def resume(reopen=False):
    global p
    if reopen:
        p.close()
        p=ctx.new_page()
        p.goto(urljoin(url,'../../'))
    else:
        p.reload()
    p.evaluate("HV.speed=80; HV.auto=1; HV.autoPick=0; HV.opts.fast=1")
    press('[data-g=cont]')
    p.wait_for_function("HV.S.ch===2 && HV.S.step==='xx' && !HV.busy()")
    assert p.evaluate("HV.world.place==='hill' && !HV.world.fighting")

def check(count):
    data=p.evaluate("[HV.S.items.pan,HV.store.read().state.items.pan]")
    assert data==[count,count],data

def start(id):
    p.evaluate("id=>HV.onStage(HV.world.get(id))",id)
    press('[data-a=fight_'+id+']')
    p.wait_for_function(waiting)
    press('[data-s=item]')
    press('[data-i=pan]')
    p.wait_for_function(waiting+" && HV.S.items.pan===2")

def hide():
    # ヘッドレスの非表示だけを模擬。そのまま実際にタブを閉じ、同じ保存面で開き直す。
    p.evaluate("""() => {
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
    }""")
    return p.evaluate("HV.store.read().state.items.pan")

with local() as url,sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',args=['--disable-gpu'])
    ctx=browser.new_context(viewport={'width':a,'height':b},has_touch=a<=1180)
    errors=[]
    ctx.on('weberror',lambda e: errors.append(str(e.error)))
    ctx.set_default_timeout(18000)
    if args.before:
        def old(body):
            return lambda r:r.fulfill(body=body,content_type='text/javascript;charset=utf-8')
        for filename in ('js/main.js','js/ch2-battle.js'):
            src=subprocess.check_output(['git','show',f'4ab5fdf:{filename}'],cwd=ROOT)
            ctx.route(f'**/{filename}*',old(src))
    p=ctx.new_page()
    try:
        p.goto(urljoin(url,'../../'))
        p.evaluate(seed)
        resume()
        check(3)
        start('korobi')
        previous=p.evaluate('HV.store.read().raw')
        saved=hide()
        print('非表示時の手元・保存面',p.evaluate('HV.S.items.pan'),saved)
        assert saved==(2 if args.before else 3)
        if not args.before:
            assert p.evaluate('HV.store.read().raw')==previous
        resume(reopen=True)
        check(saved)
        start_count=p.evaluate("HV.S.items.pan")
        p.evaluate("HV.onStage(HV.world.get('korobi'))")
        press('[data-a=fight_korobi]')
        p.wait_for_function(waiting)
        press('[data-s=item]')
        p.wait_for_timeout(350)
        shot('resume')
        print('再開後の次の戦い',start_count)
        if not args.before:
            press('[data-i=pan]')
            p.wait_for_function(waiting+" && HV.S.items.pan===2")
            press('[data-s=flee]')
            press('[data-y]')
            p.wait_for_function('!HV.world.fighting && !HV.busy()')
            check(3)
            resume()
            check(3)
            print('逃走・再読込 OK')
            start('fubuki')
            # 敗北の準備だけを固定。敵の攻撃・決着・引き返す操作は本編に任せる。
            for i in range(9):
                if p.locator('[data-r="2"]').count():break
                p.evaluate("HV.battle.get(HV.bt,'fin').hp=1")
                press('[data-s=breath]')
                p.wait_for_function(f"({waiting}) || document.querySelector('[data-r]')")
            press('[data-r="2"]')
            p.wait_for_function('!HV.world.fighting && !HV.busy()')
            check(3)
            resume()
            check(3)
            assert p.evaluate("HV.F('l_fubuki')")
            print('敗北・再読込 OK')
            start('korobi')
            p.add_script_tag(path=ROOT/'tools/auto53battle.js')
            p.evaluate('auto53battle()')
            p.wait_for_function('!HV.world.fighting && !HV.busy()')
            check(2)
            resume()
            check(2)
            assert p.evaluate("HV.F('f_korobi')")
            print('勝利・再読込 OK')
        assert not errors,errors
    except Exception:
        shot('failure')
        print(errors,p.evaluate("[HV.world.place,HV.S.step,HV.S.items,HV.store.read().kind,HV.bt?.turn,HV.lock,document.querySelector('#over.on')?.innerText.slice(0,130)]"))
        raise
    finally:
        browser.close()
