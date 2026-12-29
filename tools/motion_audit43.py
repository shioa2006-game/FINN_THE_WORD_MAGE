"""Phase 4.2 の登録動作を再集計し、本編に合図を足した動作と保留を照合する。"""
import re
import subprocess
from acting43 import BASE, ROOT, ADOPTED


def source(path):
    return subprocess.check_output(['git','show',BASE+':'+path],cwd=ROOT).decode()


def inventory():
    motion=source('lab/character-motion-phase2-10/motion.js')
    troupe=source('lab/character-motion-phase2-11/register.js')
    reg=dict(re.findall(r"(\w+):'(idle [^']+)'",motion)+
             re.findall(r"add\('(\w+)','(idle [^']+)'",troupe))
    cast=source('js/cast.js')
    story=source('js/story.js')+source('js/sides.js')
    # 当時の performanceOf の共通分岐・反応表情と、個別の合図。登場頻度を数えるものではない。
    common=set('idle talk walk run cast hit float land stop calm wow laugh smile think'.split())
    specific=dict(mokujin='thrust finish windup bow',hokori='ram look',shimi='eat search',
                  shika='bolt charge limp',yoroi='strike windup',cow='chew moo',lotta='raise',
                  uncle='strike',brun='strike',nils='hug',morten='eat')
    aliases=dict(happy='joy',cry='worry',smug='comb',pain='hit',brave='serious',sad='worry')
    candidates={}
    for k,v in reg.items():
        line=re.search(r'^    '+k+r': \[(.*)$',cast,re.M)
        direct=set(re.findall(r"/,'(\w+)'",line[1])) if line else set()
        moods={aliases.get(m,m) for m in re.findall(r'\b'+k+r':(\w+)[:|]',story)}
        missing=set(v.split())-common-direct-moods-set(specific.get(k,'').split())
        candidates[k]=missing
    return reg,candidates


if __name__=='__main__':
    reg,candidates=inventory()
    total=sum(len(v.split()) for v in reg.values())
    missing={k+'.'+a for k,v in candidates.items() for a in v}
    adopted={k+'.'+a for k,v in ADOPTED.items() for a in v.split()}
    assert len(reg)==19 and total==222 and len(missing)==53
    assert adopted<=missing and missing-adopted=={'fin.chant','nils.carry','morten.upside'}
    for k in reg:
        print(k,reg[k],'/ 新たに接続',ADOPTED[k])
    print('既存',total,'未接続',len(missing),'採用',len(adopted),'保留',sorted(missing-adopted))
