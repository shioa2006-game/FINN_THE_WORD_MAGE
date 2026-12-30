"""章と状態を指定して、テスト専用の一時ブラウザーから「つづき」を検査する。

同じ専用 TEMP で tools/play.py main - 40 - natural → free.py → play.py short → play.py alt。
python -B tools/phase51_cases.py --chapter ch01 --state all
--state は short / normal / many / main / alt / 進行ID / 点検番号（例 05-calm）。
--list で入力・期待値だけを確認。--folder で専用の beyond9_ck を指定できる。
第二章の画面・移行処理を模倣しない。10番は別々の実進行で、移行前後の入力候補。
09番は省略項目の補完試験。v0.3.1 で実際に遊んだ記録とは区別する。
"""
import argparse
import json
import re
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PROFILES = {'short':'short_end', 'normal':'main_normal', 'many':'main_free',
            'main':'main_end', 'alt':'alt_end'}
# CHECKS.md の番号、基にする実進行記録。空欄は無加工、補った値はこの辞書と下の prepare で明示。
CASES = {
    '01': ('short', ''), '02': ('short', '決闘未決着'), '03': ('many', '決闘5勝'),
    '04': ('short', '影4件'), '05-win': ('many', ''), '05-calm': ('many', '和解印'),
    '05-none': ('short', ''), '06': ('many', '経験1401'), '07-one': ('short', '履歴1件'),
    '07-full': ('alt', ''), '08': ('k2', ''), '09': ('main', '旧形式・省略項目'),
    '10-before': ('short', ''), '10-after': ('many', ''), '11': ('many', ''),
    '12': ('main', '旧解決語'), '13-10': ('many', '記録10件'), '13-20': ('many', '記録20件'),
    '13-30': ('many', '記録30件'), '14': ('normal', ''),
}

def catalog(chapter):
    # 既存の抽出器・出典・IDを検査する。仮の別章は同じ1行をメモリで採番するだけ。
    anchor=chapter+'-00001'
    result=subprocess.check_output(['node','tools/story.cjs','--chapter',chapter,'--find',anchor],cwd=ROOT)
    assert result.decode().startswith(anchor+' ')
    script = """
      const assert=require('node:assert/strict'), {reconcile}=require('./tools/story/catalog.cjs');
      const H=require('./tools/load.cjs');
      const row={part:'SCRIPT',group:'v1',file:'story',tag:'intro',kind:'操作'};
      const one=reconcile('ch01',[],[row]), two=reconcile('ch02',[],[row]);
      assert.equal(one.rows[0].id,'ch01-00001');
      assert.equal(two.rows[0].id,'ch02-00001');
      assert.throws(()=>reconcile('ch02',[{chapter:'ch02',next:2},...one.rows],[row]),/台帳/);
      console.log(JSON.stringify(H.laws.REC.map(([id])=>id)));
    """
    return json.loads(subprocess.check_output(['node','-e',script],cwd=ROOT))

def expectations():
    text = (ROOT/'story/chapters/ch02/CHECKS.md').read_text(encoding='utf-8').split('<a id="save"></a>')[1]
    rows = {n.zfill(2):expected for n,expected in re.findall(r'^\| (\d+) \| [^|]+ \| (.+) \|$',text,re.M)}
    assert len(rows)==14 and rows.keys()=={name[:2] for name in CASES}
    return rows

def prepare(folder, name, experiments):
    source, change = CASES.get(name,(name,''))
    if not re.fullmatch('[a-z0-9]+',source):
        raise ValueError('未知の検査名 '+name)
    stem = PROFILES.get(source,'main_auto_'+source)
    path=folder/(stem+'.json')
    if not path.is_file():
        raise SystemExit(f'試験記録がありません　{path}。--help の手順で作成してください。')
    s = json.loads(path.read_text(encoding='utf-8'))
    assert s.get('ch',1)==1 and s['v']==1
    assert s['step']==('zz' if source in PROFILES else source), stem
    if source=='short':
        assert set(s['words'])==set('ruf ig ak non sil sana ami vel tor nil'.split())
        assert not s['side'] and not s['shade'] and 'kage' not in s['beasts'] and len(s['white'])==2
    elif source=='normal':
        assert list(s['side'].values()).count(2)==6 and len(s['white'])==4
    elif source=='many':
        assert list(s['side'].values()).count(2)==9 and len(s['shade'])==6 and len(s['white'])==12
        assert s['beasts']['kage']['w'] and s['bag'].count('seven')==1
    if name=='02': s['side']['duel']=1  # 敗北回数を保存しない
    if name=='03': s['f']['duelN']=5
    if name=='04': s['shade']=dict.fromkeys(['brooch','chair','duck','easel'],1)
    if name=='05-calm': s['beasts']['kage']={'w':0,'c':1}
    if name=='06': s['exp']=1401
    if name=='07-one': s['hist']=s['hist'][:1]
    if name=='07-full': assert len(s['hist'])==14
    if name=='08': assert not s['f'].get('tower7')
    if name=='09':
        for k in ['ch','notes','roam']: s.pop(k,None)
    if name=='12': s['f']['kindw']='non'
    if name.startswith('13-'):
        n=int(name[-2:])
        s['rec']=dict.fromkeys(experiments[:n],1)
        for i in (10,20,30):
            if i<=n: s['f']['g'+str(i)]=1
    return s, stem, change

def resume(browser, name, s):
    # CONT・localStorage とも、この入力だけの使い捨てコンテキスト。
    context = browser.new_context(viewport={'width':1280,'height':720})
    errors=[]
    try:
        p=context.new_page()
        p.on('pageerror',lambda e: errors.append(str(e)))
        raw=json.dumps(s,ensure_ascii=False,separators=(',',':'))
        p.add_init_script("localStorage.setItem('opw.beyond9.finn.v1',"+json.dumps(raw)+")")
        p.goto((ROOT/'index.html').as_uri())
        p.evaluate("HV.auto=1; HV.autoPick=0; HV.speed=40")
        loaded=p.evaluate("HV.load()")
        assert loaded['ch']==1 and all(loaded[k]==v for k,v in s.items()),name
        if name=='09': assert loaded['notes']==loaded['roam']=={}
        p.locator('[data-g=cont]').click(timeout=5000)
        p.wait_for_function("!document.querySelector('.ttl') && !HV.busy() && !!HV.world.place",timeout=9500)
        assert p.evaluate('localStorage.getItem(HV.SAVE_KEY)')==raw, name
        # 段の開始直後は印が増えることがある。場所・進行・所持品などは再開元と照合。
        actual=p.evaluate('HV.S')
        for k in ('step','place','phase','exp','coin','words','bag','eq','items','hist','white','shade','rec','side','wins'):
            assert actual[k]==s[k],(name,k,actual[k],s[k])
        if name=='06': assert p.evaluate('HV.gear.lvOf(HV.S.exp)')==10
        if name=='11':
            p.evaluate("HV.give('seven')")
            assert p.evaluate("HV.S.bag.filter(k=>k==='seven').length")==1
        if name.startswith('13-'):
            p.evaluate('HV.sides.after([],{},[])')
            after=p.evaluate('HV.S')
            for k in ('exp','coin','bag','items'): assert actual[k]==after[k],(name,k)
        if s['step']=='zz':
            p.locator('[data-sw=sel]').click(timeout=3000)
            assert p.evaluate('Array.isArray(HV.sp.who.sel)')
        assert not errors,(name,errors)
    finally:
        context.close()

def main():
    parser=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--folder',type=Path,default=Path(tempfile.gettempdir())/'beyond9_ck')
    parser.add_argument('--chapter',choices=['ch01'],default='ch01')
    parser.add_argument('--state',default='all')
    parser.add_argument('--list',action='store_true')
    args=parser.parse_args()
    experiments=catalog(args.chapter)
    expected=expectations()
    ids=sorted(p.stem.removeprefix('main_auto_') for p in args.folder.glob('main_auto_*.json'))
    if args.state=='all' and not set('v1 v2 a1 k2 l2 i3 b2 zz'.split()).issubset(ids):
        parser.error('第一章の記録が不足しています。専用 TEMP で play.py main - 40 - natural を実行してください。')
    names=[*PROFILES,*CASES,*ids] if args.state=='all' else [args.state]
    cases={}
    for name in names:
        s,stem,change=prepare(args.folder,name,experiments)
        cases[name]=s
        print(name,stem,change or '実進行',s['place'],s['step'],'経験',s['exp'],'語',len(s['words']),
              '依頼済',list(s['side'].values()).count(2))
        if args.list and name in CASES: print('  未実装の期待値　'+expected[name[:2]])
    if args.list: return
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='msedge')
        for name,s in cases.items():
            resume(browser,name,s)
            print('再開 OK',name,flush=True)
        browser.close()
    print('第一章',len(cases),'件。第二章の期待値は未検証。')

if __name__=='__main__': main()
