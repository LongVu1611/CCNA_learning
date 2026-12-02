import re,json,sys
from bs4 import BeautifulSoup,NavigableString
from glossary import G
src=sys.argv[1]
s=open(src,encoding='utf-8').read()
k=s.rfind('const CM=');e=s.find('];',k);CM=json.loads(s[k+9:e+1])
soup=BeautifulSoup(s,'html.parser')
CS,CI={},{}
for key,al,*_ in G:
    for a in al:
        if a.isupper() or re.search(r'[\d/+]',a) or a.startswith('RJ'): CS[a]=key
        else: CI[a.lower()]=key
alts=sorted(set(CS)|set(CI),key=len,reverse=True)
PAT=re.compile(r'(?<!\w)('+'|'.join(re.escape(a) for a in alts)+r')(?!\w)',re.I)
SKIP={'pre','code','button','a','h1','h2','h3','h4','th','script','style'}
def wrap(x):
    used=[]
    for t in list(x.find_all(string=True)):
        if any(p.name in SKIP for p in t.parents) or isinstance(t,type(soup.new_string('')).__mro__[1]) and False: continue
        txt=str(t);parts=[];pos=0
        for m in PAT.finditer(txt):
            w=m.group(0);key=CS.get(w) or CI.get(w.lower())
            if not key or key in used: continue
            used.append(key)
            parts.append(NavigableString(txt[pos:m.start()]))
            sp=soup.new_tag('span');sp['class']='term';sp['data-k']=key;sp.string=w;parts.append(sp);pos=m.end()
        if parts:
            parts.append(NavigableString(txt[pos:]));t.replace_with(*parts)
    return used
chs=[]
for c in soup.select('section.chap'):
    secs=[]
    for x in c.select('div.sec'):
        text=x.get_text(' ',strip=True).lower()
        h3=[h.get_text(' ',strip=True) for h in x.find_all('h3')]
        for pre in x.find_all('pre'):
            b=soup.new_tag('button');b['class']='cp';b.string='Sao chép';pre.insert(0,b)
        terms=wrap(x)
        secs.append(dict(id=x['id'],title=x['data-t'],h3=h3,text=text,terms=terms,html=x.decode_contents()))
    chs.append(dict(id=c['id'],short=c['data-t'],title=c.h1.get_text(strip=True),sub=(c.find('p',class_='sub') or soup.new_tag('p')).get_text(strip=True),sections=secs))
gl={k:dict(k=k,n=n,full=f,d=d,note=nt,a=al) for k,al,n,f,d,nt in G}
json.dump(dict(chapters=chs,commands=CM,glossary=gl),open('src/data.json','w',encoding='utf-8'),ensure_ascii=False)
from collections import Counter
cnt=Counter(t for c in chs for x in c['sections'] for t in x['terms'])
print('terms in glossary',len(gl),'| used in doc',len(cnt),'| spans',sum(cnt.values()))
print('top',cnt.most_common(8));print('unused',[k for k in gl if k not in cnt])
