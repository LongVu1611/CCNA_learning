# Vẽ sơ đồ SVG (theo nội dung 4 file giai đoạn). Màu lấy từ CSS (.dg) nên tự đổi theo chế độ sáng/tối.
import html as H,math
_c=[0]
class S:
    def __init__(s,w,h): _c[0]+=1; s.i=_c[0]; s.w=w; s.h=h; s.o=[]
    def t(s,x,y,txt,cls='',a='middle'): s.o.append(f'<text x="{x}" y="{y}" text-anchor="{a}" class="{cls}">{H.escape(str(txt),quote=False)}</text>')
    def tl(s,x,y,ls,cls='mt',a='middle',lh=15):
        for k,l in enumerate(ls): s.t(x,y+k*lh,l,cls,a)
    def box(s,x,y,w,h,cls='bx',rx=8,dash=False): s.o.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" class="{cls}{" dsh" if dash else ""}"/>')
    def line(s,x1,y1,x2,y2,cls='ln'): s.o.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" class="{cls}"/>')
    def arrow(s,x1,y1,x2,y2,k=1,dash=False): s.o.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" class="ar ar{k}{" dsh" if dash else ""}" marker-end="url(#m{s.i}_{k})"/>')
    def badge(s,x,y,n,k=1): s.o.append(f'<circle cx="{x}" cy="{y}" r="10" class="bd bd{k}"/>'); s.t(x,y+4,n,'bt')
    def card(s,x,y,w,h,title,ls,cls='bx',lh=16):
        s.box(x,y,w,h,cls); s.t(x+w/2,y+20,title,'tt'); s.tl(x+w/2,y+40,ls,'mt','middle',lh)
    def label(s,cx,y,name,ls=()): s.t(cx,y,name,'tt'); s.tl(cx,y+15,ls,'mt')
    def host(s,cx,cy,name,ls=()):
        s.box(cx-22,cy-24,44,30,'bx',4); s.line(cx-12,cy+14,cx+12,cy+14); s.line(cx,cy+6,cx,cy+14); s.label(cx,cy+36,name,ls)
    def router(s,cx,cy,name,ls=(),side=False):
        s.o.append(f'<circle cx="{cx}" cy="{cy}" r="22" class="bx"/>'); s.line(cx-12,cy-12,cx+12,cy+12); s.line(cx-12,cy+12,cx+12,cy-12)
        s.t(cx+32,cy+5,name,'tt','start') if side else s.label(cx,cy+42,name,ls)
    def switch(s,cx,cy,name,ls=(),side=False):
        s.box(cx-30,cy-14,60,28,'bx',6); s.line(cx-18,cy-4,cx+18,cy-4); s.line(cx-18,cy+4,cx+18,cy+4)
        s.t(cx+40,cy+5,name,'tt','start') if side else s.label(cx,cy+34,name,ls)
    def par(s,a,b,off,k,dash=False,trim=14):
        dx,dy=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dy);ux,uy=dx/L,dy/L;nx,ny=-uy,ux
        s.arrow(a[0]+ux*trim+nx*off,a[1]+uy*trim+ny*off,b[0]-ux*trim+nx*off,b[1]-uy*trim+ny*off,k,dash)
        return ((a[0]+b[0])/2+nx*(off+13),(a[1]+b[1])/2+ny*(off+13))
    def svg(s,cap):
        mk=''.join(f'<marker id="m{s.i}_{k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="mk{k}"/></marker>' for k in (1,2,3,4))
        return f'<figure class="dg"><svg viewBox="0 0 {s.w} {s.h}" style="width:100%;max-width:{s.w}px" role="img" aria-label="{H.escape(cap)}"><defs>{mk}</defs>{"".join(s.o)}</svg><figcaption>{H.escape(cap)}</figcaption></figure>'

HALF={'host':22,'router':22,'switch':30}
def chain(items,links,w,h,cy=80,mx=90):
    s=S(w,h);n=len(items);step=(w-2*mx)/(n-1);xs=[mx+i*step for i in range(n)]
    for i,l in enumerate(links):
        x1=xs[i]+HALF[items[i][0]];x2=xs[i+1]-HALF[items[i+1][0]]
        s.line(x1,cy,x2,cy,'ln lk');s.t((x1+x2)/2,cy-10,l,'net')
    for x,(k,name,ls,*rest) in zip(xs,items):
        getattr(s,k)(x,cy,name,ls)
        if rest and rest[0]: s.box(x-62,cy+(78 if k!='host' else 72)+len(ls)*15,124,20,'tg',10); s.t(x,cy+(92 if k!='host' else 86)+len(ls)*15,rest[0],'tgt')
    return s,xs

def pdu():
    s=S(830,330);y=[20,80,140,200,260];c=lambda x,yy,w,t,cl='bx2':(s.box(x,yy,w,38,cl,4),s.t(x+w/2,yy+24,t,'tt'))
    c(330,y[0],200,'DATA','bxg')
    c(260,y[1],70,'L4 HDR','bxb');c(330,y[1],200,'DATA','bxg')
    c(190,y[2],70,'L3 HDR','bxo');c(260,y[2],70,'L4 HDR','bxb');c(330,y[2],200,'DATA','bxg')
    c(110,y[3],80,'L2 HDR','bxp');c(190,y[3],70,'L3 HDR','bxo');c(260,y[3],70,'L4 HDR','bxb');c(330,y[3],200,'DATA','bxg');c(530,y[3],60,'FCS','bxp')
    s.box(110,y[4],480,38,'bx2',4,True);s.t(350,y[4]+24,'1 0 1 1 0 0 1 0 1 1 1 0 0 1 0 1 0 1 1 0 …','mono')
    for yy,a,b in [(y[0],'Data','L7–L5 · dữ liệu người dùng'),(y[1],'Segment / Datagram','L4 · Port nguồn/đích (TCP/UDP)'),(y[2],'Packet','L3 · IP nguồn/đích'),(y[3],'Frame','L2 · MAC nguồn/đích + FCS'),(y[4],'Bits','L1 · tín hiệu trên cáp')]:
        s.t(610,yy+17,a,'tt','start');s.t(610,yy+33,b,'mt','start')
    for k in range(4): s.arrow(60,y[k]+19,60,y[k+1]+19,3) if False else None
    s.t(55,150,'Đóng gói ↓','mt');s.arrow(55,160,55,250,2)
    return s.svg('Đóng gói (Encapsulation): mỗi tầng thêm header, tầng 2 thêm cả FCS; bên nhận mở gói theo chiều ngược lại')

def handshake():
    s=S(640,330);cx,sx=140,500
    s.box(cx-50,10,100,30,'bx');s.t(cx,30,'Client','tt');s.box(sx-50,10,100,30,'bx');s.t(sx,30,'Server','tt')
    s.line(cx,40,cx,320,'ln dsh');s.line(sx,40,sx,320,'ln dsh')
    for y,a,b,l,sub,k in [(90,cx,sx,'SYN','seq = x',2),(165,sx,cx,'SYN + ACK','seq = y, ack = x + 1',3),(240,cx,sx,'ACK','ack = y + 1',2)]:
        s.arrow(a+(4 if a<b else -4),y-14,b+(-4 if a<b else 4),y+14,k);s.t((a+b)/2,y-22,l,'tt');s.t((a+b)/2,y+30,sub,'mt')
    s.t(cx-10,95,'SYN-SENT','mt','end');s.t(cx-10,250,'ESTABLISHED','mt','end');s.t(sx+10,60,'LISTEN','mt','start');s.t(sx+10,170,'SYN-RCVD','mt','start');s.t(sx+10,250,'ESTABLISHED','mt','start')
    s.badge(cx+40,100,1);s.badge(sx-40,170,2);s.badge(cx+40,245,3)
    return s.svg('Bắt tay 3 bước (Three-Way Handshake) để thiết lập kết nối TCP')

def andmask():
    ip=[192,168,10,77];m=[255,255,255,192];n=[a&b for a,b in zip(ip,m)]
    b=lambda v:format(v,'08b');s=S(780,300);xs=[250,350,450,550]
    rows=[('IP: 192.168.10.77',ip,60),('Mask /26: 255.255.255.192',m,110),('AND → Network ID: 192.168.10.64',n,160)]
    s.box(570,36,80,150,'bxo',6)
    for lab,v,y in rows:
        s.t(20,y+5,lab,'tt','start')
        for x,o in zip(xs,v): s.o.append(f'<text x="{x}" y="{y+5}" class="mono" textLength="80" lengthAdjust="spacing">{b(o)}</text>')
    s.line(570,36,570,186,'ln dsh');s.t(520,28,'26 bit mạng','mt');s.t(610,28,'6 bit host','mt');s.t(610,135,'AND','mt')
    for x,o in zip(xs,n): s.t(x+40,198,str(o),'tt')
    s.t(20,240,'Broadcast = giữ 26 bit mạng, 6 bit host toàn 1 → 192.168.10.127','mt','start');s.t(20,262,'Dải host hợp lệ: 192.168.10.65 – 192.168.10.126 (2⁶ − 2 = 62 host)','mt','start')
    return s.svg('Phép AND giữa địa chỉ IP và Subnet Mask cho ra Network ID (ví dụ 192.168.10.77/26)')

def domains():
    s=S(720,345)
    s.box(20,102,310,205,'bxg',14,True);s.box(390,102,310,205,'bxb',14,True);s.t(175,124,'Broadcast domain 1','tt');s.t(545,124,'Broadcast domain 2','tt')
    R,A,B=(360,45),(175,190),(545,190);P=[(95,265),(255,265),(465,265),(625,265)]
    for p,sw in zip(P,[A,A,B,B]): s.line(p[0],p[1]-24,sw[0],sw[1]+14,'ln')
    s.line(A[0]+30,A[1],R[0]-20,R[1]+14);s.line(B[0]-30,B[1],R[0]+20,R[1]+14)
    s.router(*R,'Router',side=True);s.switch(*A,'Switch 1',side=True);s.switch(*B,'Switch 2',side=True)
    for x,y,n in [(135,235,1),(215,235,2),(255,110,3),(465,110,4),(505,235,5),(585,235,6)]: s.badge(x,y,n,2)
    for p,nm in zip(P,['PC1','PC2','PC3','PC4']): s.host(p[0],p[1],nm)
    s.t(360,336,'Số cam = collision domain (mỗi cổng switch/router): 6 · broadcast domain: 2 (router chia cắt)','mt')
    return s.svg('Collision domain và Broadcast domain: switch tách collision domain, chỉ router/VLAN mới tách broadcast domain')

def memory():
    s=S(820,255);d=[(10,'ROM','good',['POST · Bootstrap','ROMMON (mini-IOS)','Chỉ đọc'],'show version'),(230,'Flash','good',['File Cisco IOS (.bin)','Giữ khi tắt máy'],'show flash'),(450,'RAM','vol',['running-config','ARP cache','Bảng định tuyến'],'show running-config'),(670,'NVRAM','good',['startup-config','Config register 0x2102'],'show startup-config')]
    for x,n,k,ls,c in d:
        s.box(x,30,140,150,'bxg' if k=='good' else 'bxo',10);s.t(x+70,56,n,'tt');s.tl(x+70,84,ls,'mt','middle',17);s.t(x+70,166,c,'mono2')
    s.arrow(372,105,448,105,1);s.t(410,96,'nạp IOS','mt');s.arrow(668,105,592,105,3);s.t(630,96,'nạp cấu hình','mt')
    s.box(10,205,14,14,'bxg',3);s.t(30,217,'Không mất khi tắt nguồn','mt','start');s.box(260,205,14,14,'bxo',3);s.t(280,217,'Mất khi tắt nguồn (RAM)','mt','start')
    return s.svg('Bốn loại bộ nhớ của Router Cisco: ROM, Flash, RAM, NVRAM và thứ được lưu trong từng loại')

def boot():
    s=S(780,250)
    P=[(10,'1. Phần cứng & Bootstrap',['① ROM: POST (CPU, RAM, cổng)','② ROM: nạp Bootstrap']),
       (270,'2. Tìm & nạp Cisco IOS',['③ Flash (mặc định)','④ TFTP Server (nếu Flash lỗi)','⑤ ROM (Mini-IOS / ROMMON)','theo config-register & boot system']),
       (530,'3. Tìm & nạp cấu hình',['⑥ NVRAM (startup-config)','⑦ TFTP Server','⑧ Setup mode qua Console'])]
    for x,t,ls in P:
        s.box(x,20,240,165,'bx',10);s.t(x+120,44,t,'tt');s.tl(x+120,76,ls,'mt','middle',22)
    s.arrow(250,100,270,100,1);s.arrow(510,100,530,100,1)
    s.t(390,225,'Kết quả: IOS chạy trên RAM, cấu hình thành running-config → Router sẵn sàng định tuyến','mt')
    return s.svg('Quy trình khởi động Router Cisco: 3 giai đoạn, các nguồn tìm kiếm theo thứ tự ưu tiên')

def lab1():
    s,xs=chain([('host','Host1 (VPC)',['eth0 192.168.1.2/24','GW 192.168.1.1']),('router','Router CCNA (IOL)',['E0/0 192.168.1.1/24'])],['192.168.1.0/24'],520,165,70,110)
    return s.svg('Sơ đồ Lab 1: một Router nối trực tiếp với Host1 trong mạng 192.168.1.0/24')
def lab2():
    s,xs=chain([('host','Host1 (IOL Host)',['E0/0 192.168.1.2/24','GW 192.168.1.1']),('router','R1',['E0/0 192.168.1.1/24','E0/1 192.168.12.1/24']),('router','R2',['E0/0 192.168.12.2/24'])],['192.168.1.0/24','192.168.12.0/24'],780,175,70,110)
    return s.svg('Sơ đồ Lab 2: Host1 – R1 – R2 (dùng cho CDP, Telnet, SSH)')
def lab3():
    s,xs=chain([('host','Host1',['192.168.1.1/24','0050.7966.6803']),('switch','SW1',['VLAN1 192.168.1.3/24']),('switch','SW2',['VLAN1 192.168.1.4/24']),('host','Host2',['192.168.1.2/24','0050.7966.6804'])],['E0/0','E0/1 ↔ E0/1','E0/0'],900,320,70,100)
    s.card(xs[1]-112,160,224,92,'MAC table trên SW1',['6803 → Et0/0 (Host1)','6804 → Et0/1 (học qua SW2)','aabb.cc00.2010 → Et0/1 (SW2)'],'bx2');s.card(xs[2]-112,160,224,92,'MAC table trên SW2',['6803 → Et0/1 (học qua SW1)','6804 → Et0/0 (Host2)'],'bx2')
    s.t(450,290,'Cùng một MAC (Host1) nằm ở cổng khác nhau trên mỗi switch: switch học theo cổng nhận frame','mt')
    return s.svg('Lab 3: hai Switch nối nhau và bảng MAC mà mỗi Switch học được')

def arp_same():
    s=S(700,330);SW=(350,62);H=[(110,190),(350,190),(590,190)];nm=[('Host 1',['192.168.1.1','…fd86']),('Host 2',['192.168.1.2','…fd87']),('Host 3',['192.168.1.3','…fd88','→ hủy gói (IP không khớp)'])]
    for p in H: s.line(p[0],p[1]-24,SW[0],SW[1]+14)
    s.switch(*SW,'Switch',side=True)
    for p,(n,l) in zip(H,nm): s.host(p[0],p[1],n,l)
    top=[(h[0],h[1]-26) for h in H];sw=(SW[0],SW[1]+16)
    m1=s.par(top[0],sw,10,2);s.par(top[1],sw,0,0) if False else None
    m2=s.par(sw,top[1],10,2);m3=s.par(sw,top[2],10,2)
    m4=s.par(top[1],sw,10,3);m5=s.par(sw,top[0],10,3)
    s.badge(m1[0]-6,m1[1]-4,1,2);s.badge(m3[0]+6,m3[1]-4,2,2);s.badge(m4[0]+4,m4[1],3,3);s.badge(m5[0]-8,m5[1]+8,4,3)
    s.line(60,312,90,312,'ar ar2');s.t(98,316,'ARP Request – broadcast FF-FF-FF-FF-FF-FF','mt','start');s.line(360,312,390,312,'ar ar3');s.t(398,316,'ARP Reply – unicast về Host 1','mt','start')
    return s.svg('ARP cùng mạng: Host 1 broadcast “ai có 192.168.1.2?”, Host 2 trả lời unicast, Host 3 bỏ qua')

def arp_diff():
    s=S(780,420);y=150
    s.line(112,y,338,y,'ln lk');s.line(422,y,668,y,'ln lk');s.t(225,y+18,'192.168.1.0/24','net');s.t(545,y+18,'192.168.10.0/24','net')
    s.host(90,y,'Host 1',['192.168.1.1','MAC …fd86','GW 192.168.1.254']);s.router(380,y,'R1',['F0/0 192.168.1.254 · …fd89','F0/1 → 192.168.10.0/24']);s.host(690,y,'Host 4',['192.168.10.1'])
    s.arrow(125,y-68,335,y-68,2);s.t(230,y-78,'① ARP Request: ai có 192.168.1.254? (broadcast)','mt')
    s.arrow(335,y-36,125,y-36,3);s.t(230,y-46,'② ARP Reply: MAC gateway = …fd89 (unicast)','mt') if False else s.t(230,y-24,'② ARP Reply: MAC gateway = …fd89 (unicast)','mt')
    s.box(20,270,360,100,'bx2');s.t(200,292,'Chặng 1: Host 1 → R1','tt');s.tl(200,314,['Src MAC …fd86 → Dst MAC …fd89 (gateway)','Src IP 192.168.1.1 → Dst IP 192.168.10.1'],'mt','middle',20)
    s.box(400,270,360,100,'bx2');s.t(580,292,'Chặng 2: R1 → Host 4','tt');s.tl(580,314,['MAC đổi: Src = R1 F0/1 → Dst = Host 4','Src IP 192.168.1.1 → Dst IP 192.168.10.1 (không đổi)'],'mt','middle',20)
    s.t(390,402,'IP giữ nguyên từ đầu đến cuối (end-to-end) · MAC thay đổi ở mỗi chặng (hop-by-hop)','tt')
    return s.svg('ARP khác mạng: Host 1 chỉ ARP hỏi MAC của Default Gateway, không hỏi MAC của máy đích ở xa')

def route():
    s=S(660,430);c=330
    def b(y,t,cl='bx',h=40,w=300): s.box(c-w/2,y,w,h,cl,8);s.t(c,y+h/2+5,t,'tt')
    b(10,'① Nhận Frame, kiểm tra FCS');s.arrow(c,50,c,70)
    b(70,'② Bóc header L2, đọc IP đích');s.arrow(c,110,c,130)
    s.o.append(f'<polygon points="{c},130 {c+150},185 {c},240 {c-150},185" class="bxo"/>');s.t(c,180,'③ Tra bảng định tuyến','tt');s.t(c,198,'khớp prefix dài nhất','mt')
    s.arrow(c-75,212,150,290,3);s.t(150,255,'Có tuyến','mt');s.arrow(c+75,212,510,290,4);s.t(520,250,'Không có tuyến','mt','start')
    s.box(20,290,260,100,'bxg',10);s.tl(150,314,['④ Xác định Next-hop / Out-interface','ARP lấy MAC → đóng Frame mới','→ chuyển ra cổng ra'],'mt','middle',20)
    s.box(380,290,260,100,'bxr',10);s.tl(510,314,['④ Có default route (0.0.0.0/0)?','Có → dùng default route','Không → hủy gói + ICMP Unreachable'],'mt','middle',20)
    s.t(c,418,'Hai chiều đều phải có tuyến đi và tuyến về thì Ping mới thông (định tuyến đối xứng)','mt')
    return s.svg('Quy trình Router ra quyết định chuyển gói: tra bảng định tuyến theo longest prefix match')

def lab4():
    s,xs=chain([('host','Host1',['192.168.1.2/24','GW 192.168.1.1']),('router','R1',['E0/0 192.168.1.1/24','E0/1 192.168.12.1/24']),('router','R2',['E0/0 192.168.12.2/24','E0/1 192.168.23.2/24']),('router','R3',['E0/1 192.168.23.3/24','E0/0 192.168.3.1/24']),('host','Host2',['192.168.3.2/24','GW 192.168.3.1'])],['192.168.1.0/24','192.168.12.0/24','192.168.23.0/24','192.168.3.0/24'],980,260,110,90)
    x=xs[2];s.o.append(f'<circle cx="{x}" cy="38" r="20" class="bx dsh"/>');s.line(x,58,x,88,'ln dsh');s.t(x,42,'Lo0','mt');s.t(x+30,34,'Loopback 0','tt','start');s.t(x+30,50,'192.168.2.1/24','mt','start')
    return s.svg('Lab 4: ba Router nối tiếp, Loopback 0 trên R2 giả lập mạng 192.168.2.0/24 (cấu hình Static Route)')

def floating():
    s=S(780,285)
    s.router(110,140,'Router HQ',['G0/0 · G0/1']);s.box(620,110,140,60,'bx',10);s.tl(690,137,['Chi nhánh Hải Phòng','10.20.0.0/24'],'tt','middle',18)
    s.o.append('<path d="M135 123 C 300 45, 460 45, 620 123" class="ar ar1" marker-end="url(#m%d_1)"/>'%s.i)
    s.o.append('<path d="M135 157 C 300 240, 460 240, 620 157" class="ar ar4 dsh" marker-end="url(#m%d_4)"/>'%s.i)
    s.tl(378,18,['Đường chính: Leased-Line · OSPF (AD 110)','G0/0 → next-hop 172.16.10.2'],'mt','middle',17)
    s.tl(378,228,['Đường dự phòng: 4G/VPN · Floating Static (AD 115)','G0/1 → ip route 10.20.0.0 255.255.255.0 172.16.20.2 115'],'mt','middle',17)
    s.t(390,277,'Bình thường chỉ thấy OSPF (110 < 115) · Leased-Line đứt → static AD 115 tự vào bảng định tuyến','tt')
    return s.svg('Floating Static Route: AD cao hơn đường chính nên chỉ “nổi lên” khi đường chính mất')

def dora():
    s=S(680,380);cx,sx=130,550
    s.box(cx-50,8,100,30,'bx');s.t(cx,28,'Client','tt');s.box(sx-50,8,100,30,'bx');s.t(sx,28,'DHCP Server','tt')
    s.line(cx,38,cx,370,'ln dsh');s.line(sx,38,sx,370,'ln dsh')
    for y,a,b,l,sub,k in [(80,cx,sx,'1 · DHCPDISCOVER','Broadcast: 0.0.0.0 → 255.255.255.255 · UDP 67',2),(160,sx,cx,'2 · DHCPOFFER','Đề xuất IP + mask, gateway, DNS, lease · UDP 68',3),(240,cx,sx,'3 · DHCPREQUEST','Broadcast: chấp nhận Offer đã chọn',2),(320,sx,cx,'4 · DHCPACK','Xác nhận, ghi bảng DHCP Binding',3)]:
        s.arrow(a+(4 if a<b else -4),y,b+(-4 if a<b else 4),y+22,k);s.t((a+b)/2,y-10,l,'tt');s.t((a+b)/2,y+40,sub,'mt')
    return s.svg('Tiến trình D.O.R.A của DHCP: Discover – Offer – Request – Acknowledge')

def relay():
    s=S(880,270)
    s.line(130,90,375,90,'ln lk');s.line(425,90,700,90,'ln lk');s.t(250,80,'LAN 192.168.3.0/24','net');s.t(560,80,'192.168.23.0/30','net')
    s.host(100,90,'Host2 (DHCP Client)',['chưa có IP']);s.router(400,90,'R3 – Relay Agent',['E0/0 192.168.3.1','ip helper-address 192.168.23.1']);s.router(730,90,'R2 – DHCP Server',['E0/1 192.168.23.1/30','pool LAN 3'])
    s.arrow(130,52,372,52,2);s.t(250,42,'① DHCPDISCOVER (broadcast)','mt');s.arrow(428,52,700,52,1);s.t(565,42,'② Unicast + GIADDR 192.168.3.1','mt')
    s.arrow(700,196,428,196,3);s.t(565,216,'③ DHCPOFFER (unicast về Relay)','mt');s.arrow(372,196,130,196,3);s.t(250,216,'④ Relay phát xuống Client','mt')
    s.t(440,258,'Server đọc GIADDR để chọn đúng pool của subnet Client (Router mặc định không chuyển broadcast)','mt')
    return s.svg('DHCP Relay Agent: ip helper-address đổi broadcast thành unicast gửi tới DHCP Server khác subnet')

def trace():
    s=S(900,380);X=[70,270,470,670,830];nm=['Host','R1','R2','R3','Đích']
    for x,n in zip(X,nm): s.box(x-34,8,68,28,'bx');s.t(x,27,n,'tt');s.line(x,36,x,370,'ln dsh')
    for k,(y,dst) in enumerate([(70,1),(150,2),(230,3),(310,4)],1):
        s.arrow(X[0]+4,y,X[dst]-4,y+14,2);s.t(X[0]+14,y-8,f'Probe TTL = {k}','mt','start')
        if dst<4: s.arrow(X[dst]-4,y+36,X[0]+4,y+50,3,True);s.t(X[dst]+10,y+32,'TTL = 0 → ICMP Time Exceeded','mt','start')
        else: s.arrow(X[4]-4,y+36,X[0]+4,y+50,3);s.t(X[4]-10,y+62,'đích trả lời','mt','end')
    return s.svg('Traceroute: tăng TTL từng bước, mỗi Router làm TTL về 0 rồi gửi ICMP Time Exceeded để lộ địa chỉ của nó')

def lab5():
    s,xs=chain([('host','Host1',['DHCP (.11–.199)','GW 192.168.1.1'],'DHCP Client'),('router','R1',['E0/0 192.168.1.1/24','E0/1 192.168.12.1/30'],'DHCP Server LAN 1'),('router','R2',['E0/0 192.168.12.2/30','E0/1 192.168.23.1/30'],'DHCP Server LAN 3'),('router','R3',['E0/1 192.168.23.2/30','E0/0 192.168.3.1/24'],'Relay → 192.168.23.1'),('host','Host2',['DHCP (.11–.199)','GW 192.168.3.1'],'DHCP Client')],['192.168.1.0/24','192.168.12.0/30','192.168.23.0/30','192.168.3.0/24'],980,260,70,90)
    return s.svg('Lab 5: Static Routing + DHCP Server (R1, R2) + DHCP Relay Agent (R3)')

def lab6():
    s=S(860,440)
    HQ=(310,190);s.line(112,190,288,190,'ln lk');s.t(200,178,'10.1.1.0/24','net')
    s.line(330,168,505,92,'ln lk');s.t(392,126,'192.168.1.0/30','net','end');s.line(330,212,505,288,'ln lk');s.t(395,300,'192.168.1.4/30','net','start')
    s.line(334,190,525,190,'ln lk');s.t(430,180,'100.0.0.0/30','net')
    s.line(547,80,725,80,'ln lk');s.t(636,68,'10.1.2.0/24','net');s.line(547,300,725,300,'ln lk');s.t(636,288,'10.1.3.0/24','net')
    s.host(90,190,'Host1',['DHCP']);s.router(*HQ,'HQ',['E0/0 10.1.1.1 · E0/1 192.168.1.1','E0/2 192.168.1.5 · E0/3 100.0.0.2'])
    s.router(525,80,'BR1',['E0/1 192.168.1.2','E0/0 10.1.2.1']);s.router(525,300,'BR2',['E0/1 192.168.1.6','E0/0 10.1.3.1']);s.host(750,80,'Host2',['DHCP']);s.host(750,300,'Host3',['DHCP'])
    s.o.append('<ellipse cx="610" cy="190" rx="85" ry="38" class="bx"/>');s.t(610,186,'Internet (ISP)','tt');s.t(610,203,'100.0.0.1/30 · Lo 8.8.8.8','mt')
    s.box(150,385,560,42,'tg',8);s.t(430,403,'HQ: DHCP Server tập trung · NAT inside: E0/0–E0/2 · NAT outside: E0/3 · BR1/BR2: Relay → HQ','tgt');s.t(430,419,'Default Route + NAT Overload (PAT) trên HQ để ra Internet','tgt')
    return s.svg('Lab 6: HQ – BR1 – BR2 với DHCP tập trung, Default Route và NAT Overload ra Internet')

def nat():
    s=S(900,330)
    s.box(20,60,190,150,'bx2',10);s.t(115,82,'LAN riêng (private)','tt')
    for k,(y,ip) in enumerate([(96,'Host1  10.1.1.11'),(132,'Host2  10.1.2.11'),(168,'Host3  10.1.3.11')]): s.t(115,y+14,ip,'mono2')
    s.router(420,135,'HQ – NAT Overload',['inside: E0/0–E0/2','outside: E0/3 = 100.0.0.2']);s.o.append('<ellipse cx="760" cy="135" rx="95" ry="42" class="bx"/>');s.t(760,131,'Internet','tt');s.t(760,149,'8.8.8.8','mt')
    s.arrow(212,135,396,135,2);s.arrow(446,135,662,135,1);s.t(300,125,'IP private','mt');s.t(555,125,'IP public duy nhất','mt')
    s.box(130,235,640,78,'bxo',8);s.t(450,253,'Bảng NAT (ví dụ minh họa): Inside Local → Inside Global','tt')
    s.tl(450,273,['10.1.1.11:50001  →  100.0.0.2:50001','10.1.2.11:50001  →  100.0.0.2:50002','10.1.3.11:50001  →  100.0.0.2:50003'],'mono2','middle',15)
    return s.svg('NAT Overload (PAT): nhiều IP private dùng chung một IP public, phân biệt bằng số cổng')

REG={'pdu':pdu,'handshake':handshake,'andmask':andmask,'domains':domains,'memory':memory,'boot':boot,'lab1':lab1,'lab2':lab2,'lab3':lab3,'arp_same':arp_same,'arp_diff':arp_diff,'route':route,'lab4':lab4,'floating':floating,'dora':dora,'relay':relay,'trace':trace,'lab5':lab5,'lab6':lab6,'nat':nat}
# (giai đoạn, số chương, tiền tố tiêu đề mục) -> danh sách sơ đồ
PLACE={(1,1,'1.6.'):['pdu'],(1,2,'2.4.'):['handshake'],(1,3,'3.4.'):['andmask'],(1,4,'4.5.'):['domains'],
 (2,1,'1.1.'):['memory'],(2,1,'1.3.'):['boot'],(2,2,'2.1.'):['lab1'],(2,3,'3.1.'):['lab2'],(2,4,'4.5.'):['lab3'],
 (3,1,'1.2.'):['arp_same'],(3,1,'1.3.'):['arp_diff'],(3,2,'2.1.'):['route'],(3,2,'2.7.'):['floating'],(3,4,'4.1.'):['lab4'],
 (4,1,'1.3.'):['dora'],(4,1,'1.6.'):['relay'],(4,2,'2.4.'):['trace'],(4,3,'3.1.'):['lab5'],(4,4,'4.1.'):['lab6'],(4,4,'4.4.'):['nat']}
