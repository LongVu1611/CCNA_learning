# Dựng src/roadmap.json từ 4 file docx giai đoạn. Chạy: python3 build_roadmap.py <thư_mục_chứa_docx>
import re,sys,json,copy,html,subprocess
from diagrams import REG,PLACE
from bs4 import BeautifulSoup,Tag
D=sys.argv[1] if len(sys.argv)>1 else '/mnt/user-data/uploads'
STAGES=[
 (1,'ccna-giai-doan-1-nen-tang','Tư duy phân tầng, giao vận & hạ tầng truyền dẫn','Slide 1–4 · OSI/TCP-IP, TCP/UDP, IPv4, Data Link & Physical'),
 (2,'ccna-giai-doan-2-lam-chu-thiet-bi-cli','Làm chủ Router, Switch & Cisco IOS CLI','Slide 5–6 · Lab 1–3 (EVE-NG): IOS CLI, CDP/Telnet/SSH, bảng MAC'),
 (3,'ccna-giai-doan-3-arp-dinh-tuyen-tinh','ARP, Default Gateway & định tuyến tĩnh','Slide 7, 9, 10 · Lab 4: ARP, Static & Default Routing'),
 (4,'ccna-giai-doan-4-dhcp-icmp-nat-internet','DHCP, ICMP, NAT & kết nối Internet','Slide 8, 11 · Lab 5–6: DHCP/Relay, Ping/Traceroute, NAT Overload')]
REFS={'1-1':['s2','s3'],'1-2':['s5','s38'],'1-3':['s7','s8','s39'],'1-4':['s6','s4'],'1-5':['s34','s47'],
 '2-1':['s27'],'2-2':['s27'],'2-3':['s27','s44'],'2-4':['s10','s41'],'2-5':['s34','s35'],
 '3-1':['s16','s46'],'3-2':['s16','s17','s42'],'3-3':['s17'],'3-4':['s17','s16'],'3-5':['s34','s35'],
 '4-1':['s22','s43'],'4-2':['s34','s46'],'4-3':['s17','s22'],'4-4':['s23','s17'],'4-5':['s34','s35']}
PROMPT=re.compile(r'^[A-Za-z][\w.\-]*(\([\w\-/]+\))?[#>]\s*\S')
CMD=re.compile(r'^\s*(ip|show|interface|no|hostname|enable|line|router|ping|traceroute|ssh|crypto|service|banner|copy|write|end|exit|access-list|username|description|shutdown|configure|erase|reload|debug|clear|telnet|login|password|transport|exec-timeout|logging|cdp|vlan|switchport|network|clock|boot|config-register|dir|delete|terminal|do|!)\b')
def kind(t,ch):
    if re.search(r'Ví dụ Doanh nghiệp',t,re.I): return 'example'
    if re.search(r'Cheat Sheet|Câu Lệnh Vàng|Quy Tắc Vàng',t,re.I): return 'cheat'
    if re.search(r'Trắc nghiệm|Câu hỏi|Tự luận',t,re.I): return 'quiz'
    if re.search(r'Case Study|Sự cố|Tình huống|Troubleshoot',t,re.I): return 'trouble'
    if re.search(r'Lab|Thực hành|Bước \d',t,re.I) or re.search(r'THỰC HÀNH',ch): return 'lab'
    return 'theory'
def lines_of(cell):
    c=copy.copy(cell)
    for br in c.find_all('br'): br.replace_with('\n')
    ps=c.find_all('p')
    raw=[p.get_text() for p in ps] if ps else [c.get_text()]
    return [l.rstrip() for r in raw for l in r.split('\n')]
stats={'code':0,'callout':0}
def fix_tables(root,soup):
    for t in list(root.find_all('table')):
        if t.find_parent('table'): continue
        cells=t.find_all(['td','th'])
        if len(cells)==1:
            ls=[l for l in lines_of(cells[0]) if l.strip()]
            hit=sum(1 for l in ls if PROMPT.match(l) or CMD.match(l))
            if ls and (any(PROMPT.match(l) for l in ls) or hit/len(ls)>=.6) and not t.find('strong',string=re.compile(r'^(MỤC|VỊ TRÍ|LỘ TRÌNH|BẢNG|LƯU Ý|GHI NHỚ)')):
                pre=soup.new_tag('pre');b=soup.new_tag('button');b['class']='cp';b.string='Sao chép';pre.append(b)
                cap=None
                if len(ls)>1 and not (PROMPT.match(ls[0]) or CMD.match(ls[0]) or ls[0].startswith('!')): cap=ls.pop(0)
                code=soup.new_tag('code');code.string='\n'.join(ls);pre.append(code)
                if cap:
                    d=soup.new_tag('div');d['class']='cap';d.string=cap;t.insert_before(d)
                t.replace_with(pre);stats['code']+=1;continue
            d=soup.new_tag('div');d['class']='note'
            for ch in list(cells[0].children): d.append(ch.extract())
            t.replace_with(d);stats['callout']+=1;continue
        for cg in t.find_all('colgroup'): cg.decompose()
        w=soup.new_tag('div');w['class']='tw';t.replace_with(w);w.append(t)
    for e in root.find_all(True):
        for a in ('id','style','class'):
            if a in e.attrs:
                cl=e.attrs[a];cl=' '.join(cl) if isinstance(cl,list) else cl
                if not (a=='class' and cl in ('note','tw','cp','cap')): del e.attrs[a]
def render(els):
    soup=BeautifulSoup('<div></div>','html.parser');root=soup.div
    for e in els: root.append(copy.copy(e))
    fix_tables(root,soup);return root.decode_contents()
def textlen(els): return sum(len(e.get_text(' ',strip=True)) for e in els)
out=[]
for no,f,title,sub in STAGES:
    html_=subprocess.check_output(['pandoc','-f','docx','-t','html','--wrap=none',f'{D}/{f}.docx']).decode('utf-8')
    soup=BeautifulSoup(html_,'html.parser')
    intro=[];chs=[];ch=None;sec=None;skip=False
    for e in [x for x in soup.children if isinstance(x,Tag)]:
        if e.name=='h1':
            t=e.get_text(' ',strip=True)
            if re.match(r'^M[ỤU]C L[ỤU]C',t,re.I): ch=None;sec=None;skip=True;continue
            skip=False;ch={'title':t,'pre':[],'secs':[]};chs.append(ch);sec=None;continue
        if skip: continue
        if e.name=='h2' and ch is not None:
            sec={'title':e.get_text(' ',strip=True),'els':[]};ch['secs'].append(sec);continue
        (sec['els'] if sec else ch['pre'] if ch else intro).append(e)
    chap=[]
    for ci,c in enumerate(chs,1):
        secs=[]
        if textlen(c['pre'])>60: c['secs'].insert(0,{'title':'Giới thiệu chương','els':c['pre']})
        for si,s in enumerate(c['secs'],1):
            words=len(' '.join(e.get_text(' ',strip=True) for e in s['els']).split())
            body=render(s['els']);figs=[]
            for (a,b,pre),keys in PLACE.items():
                if (a,b)==(no,ci) and s['title'].startswith(pre): figs=keys
            if figs:
                svg=''.join(REG[k]() for k in figs);j=body.find('</p>')
                body=(body[:j+4]+svg+body[j+4:]) if j>=0 else svg+body;stats['fig']=stats.get('fig',0)+len(figs)
            secs.append(dict(id=f'r{no}-{ci}-{si}',title=s['title'],kind=kind(s['title'],c['title']),min=max(1,round(words/200)),fig=len(figs),html=body))
        chap.append(dict(id=f'{no}-{ci}',no=ci,title=c['title'],refs=REFS.get(f'{no}-{ci}',[]),sections=secs))
    out.append(dict(no=no,title=title,sub=sub,intro=render(intro),chapters=chap))
json.dump(dict(stages=out),open('src/roadmap.json','w',encoding='utf-8'),ensure_ascii=False)
from collections import Counter
k=Counter(s['kind'] for st in out for c in st['chapters'] for s in c['sections'])
print('stages',len(out),'chapters',sum(len(s['chapters']) for s in out),'sections',sum(k.values()),dict(k),stats)
for st in out:
    print(st['no'],[ (c['no'],len(c['sections'])) for c in st['chapters']],'intro chars',len(st['intro']))
