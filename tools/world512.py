"""第二章の進行操作。舞台と札はブラウザーのクリック・タップで選び、判定を直接呼ばない。"""
from contextlib import contextmanager


# 進行ID → 対象、カードの操作、会話で確認するか、確定時の記録
CHOICES = {
    'w3c': ('morten', None, True, 'lessonDone'),
    'w5d': ('lotta', 'talk', True, 'signal'),
    'o1c': ('towerdoor', 'doorOpen', False, 'doorOpen'),
    'o2c': ('lostsock', 'packed', False, 'packed'),
    'm1': ('star1', 'stars', False, 'stars'),
    'j3b': ('nils', 'talk', True, 'depart'),
    'j5b': ('guestbook', 'signed', False, 'signed'),
    'y2': ('einar', 'talk', True, 'leaveHome'),
    'x1': ('fireplace', 'lastDay', True, 'lastDay'),
    'x1b': ('pupilB', 'talk', True, 'wroteArm'),
}


def press(page, selector, touch):
    button = page.locator(selector)
    if touch:
        button.tap(timeout=10000)
    else:
        button.click(timeout=10000)


def stage(page, who, touch):
    # 頭上のしるしや手前の物を押さない。縦画面では #app の回転も考慮する。
    point = page.wait_for_function("""([id,touch])=>{
      const G=HV.stage,e=HV.world.get(id),v=G.view;
      if(!e || HV.busy() || !v) return false;
      const b=G.box(e);
      for(const i of [0,2,-2,4,-4])for(const j of [5,7,3,9,1]){
        const x=b.x+b.w*i/10, y=b.y-b.h*j/10, p=G.screen(x,y);
        if(p.y<0 || p.y>=v.h-G.ph)continue;
        const pt=v.port?[innerWidth-p.y,p.x]:[p.x,p.y];
        if(document.elementFromPoint(...pt)===HV.$('#view') && G.pick(x,y,touch?14:6)===e)
          return pt;
      }
      return false;
    }""", arg=[who, touch], timeout=9000).json_value()
    if touch:
        page.touchscreen.tap(*point)
    else:
        page.mouse.click(*point)


def card(page, who, action, touch):
    stage(page, who, touch)
    page.locator('#card').wait_for(state='visible', timeout=6000)
    actual = page.evaluate('HV.ui.cardOf?.id')
    assert actual == who, (who, actual)
    option = '#card [data-a="' + action + '"]'
    if not page.locator(option).is_visible() and page.locator('#card [data-a="more"]').is_visible():
        press(page, '#card [data-a="more"]', touch)
    page.locator(option).wait_for(state='visible', timeout=6000)
    assert not page.locator('#toast .tst:visible').count(), (who, '調査中の通知')
    return option


@contextmanager
def manual(page):
    # 通常の会話は自動送り。進行の問いだけは自動回答を止め、選択肢そのものを押す。
    old = page.evaluate('()=>{const n=HV.autoPick;HV.autoPick=undefined;return n;}')
    try:
        yield
    finally:
        page.evaluate('n=>{HV.autoPick=n??undefined}', old)


def answer(page, advance, touch, shot=None):
    buttons = page.locator('#talk:not([hidden]) .ch [data-c]')
    buttons.first.wait_for(state='visible', timeout=18000)
    labels = buttons.all_inner_texts()
    assert len(labels) == 2 and all(labels) and labels[0] != labels[1], labels
    if shot:
        shot()
    press(page, '#talk .ch [data-c="' + str(int(advance)) + '"]', touch)


def choose(page, step, touch, *, advance, who=None, shot=None):
    target, action, ask, _ = CHOICES[step]
    who = who or target
    assert page.locator('#winterAction').count() == 0
    assert page.evaluate('HV.S.step') == step
    with manual(page):
        if action:
            option = card(page, who, action, touch)
            if shot and not ask:
                shot()
            if not ask and not advance:
                option = '#card [data-a="x"]'
            press(page, option, touch)
        else:
            stage(page, who, touch)
        if ask:
            answer(page, advance, touch, shot)
    print('進行確認', step, who, '確定へ' if advance else '続ける・取消', flush=True)


def progress(page, step):
    # 取消・再開で変わってはいけない状態。会話履歴や表示の時刻は含めない。
    return page.evaluate("""flag=>{
      const w=HV.winter.world(),s=HV.store.read().state;
      const state=a=>[a.step,a.place,a.phase,a.exp,a.f[flag]??null];
      const art=w.step==='w5d'?Ch2.lights(w):w.step==='m1'?
        Ch2.stars.map(id=>[!!w.s(id).light,!!w.s(id).up]):null;
      return [state(HV.S),state(s),art];
    }""", CHOICES[step][3])
