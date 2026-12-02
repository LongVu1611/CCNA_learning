export const LABS = [
  {
    chapterId: 'c1',
    title: 'Theo dấu một gói tin qua các lớp mạng',
    level: 'Cơ bản',
    objective: 'Ôn thứ tự đóng gói OSI, cấu hình cổng router và xác định dịch vụ theo số port.',
    topology: 'PC-A (192.168.10.10/24) ── R1 G0/0 (192.168.10.1/24)',
    steps: [
      {
        title: 'Lập hồ sơ kết nối',
        task: 'Ghi lại địa chỉ IP, subnet mask và default gateway cho PC-A. Chọn gateway là địa chỉ G0/0 của R1.',
        check: 'PC-A: 192.168.10.10/24 · Gateway: 192.168.10.1',
        solution: 'IPv4: 192.168.10.10\nSubnet mask: 255.255.255.0\nDefault gateway: 192.168.10.1'
      },
      {
        title: 'Cấu hình giao diện router',
        task: 'Đặt địa chỉ cho G0/0, bật cổng và kiểm tra trạng thái interface.',
        check: 'show ip interface brief hiển thị G0/0 là up/up với IP 192.168.10.1.',
        solution: 'enable\nconfigure terminal\ninterface gigabitEthernet 0/0\n ip address 192.168.10.1 255.255.255.0\n no shutdown\nend\nshow ip interface brief'
      },
      {
        title: 'Kiểm tra đường đi và lớp giao thức',
        task: 'Ping gateway từ PC-A. Nêu PDU ở Layer 2, Layer 3 và Layer 4; tra số port mặc định của DNS và HTTPS.',
        check: 'Ping thành công; Frame → Packet → Segment; DNS 53, HTTPS 443.',
        solution: 'Layer 2: Frame (MAC)\nLayer 3: Packet (IP)\nLayer 4: Segment (TCP/UDP)\nDNS: UDP/TCP 53 · HTTPS: TCP 443'
      }
    ]
  },
  {
    chapterId: 'c2',
    title: 'Chia subnet VLSM cho hai phòng ban',
    level: 'Cơ bản',
    objective: 'Chia mạng 192.168.10.0/24 thành subnet phù hợp cho LAN 50 host và LAN 25 host.',
    topology: 'R1 G0/0 ── LAN-A (50 host)     R1 G0/1 ── LAN-B (25 host)',
    steps: [
      {
        title: 'Cấp subnet lớn trước',
        task: 'Tìm prefix nhỏ nhất có ít nhất 50 địa chỉ host dùng được; gán subnet đầu tiên của /24 cho LAN-A.',
        check: 'LAN-A: 192.168.10.0/26 · mask 255.255.255.192 · host .1–.62 · broadcast .63.',
        solution: '50 host cần 6 bit host vì 2^6 - 2 = 62.\nPrefix: /26\nNetwork: 192.168.10.0\nUsable: 192.168.10.1–192.168.10.62\nBroadcast: 192.168.10.63'
      },
      {
        title: 'Cấp subnet cho LAN-B',
        task: 'Từ phần địa chỉ còn lại, tìm subnet đủ cho 25 host. Chọn địa chỉ đầu tiên làm gateway.',
        check: 'LAN-B: 192.168.10.64/27 · mask 255.255.255.224 · host .65–.94 · broadcast .95.',
        solution: '25 host cần 5 bit host vì 2^5 - 2 = 30.\nPrefix: /27\nNetwork: 192.168.10.64\nUsable: 192.168.10.65–192.168.10.94\nBroadcast: 192.168.10.95'
      },
      {
        title: 'Cấu hình và kiểm thử gateway',
        task: 'Cấu hình G0/0 và G0/1 bằng địa chỉ gateway của mỗi subnet. Gán IP cho một máy ở từng LAN rồi ping gateway.',
        check: 'G0/0: 192.168.10.1/26; G0/1: 192.168.10.65/27; cả hai cổng up/up.',
        solution: 'interface g0/0\n ip address 192.168.10.1 255.255.255.192\n no shutdown\ninterface g0/1\n ip address 192.168.10.65 255.255.255.224\n no shutdown\nend\nshow ip interface brief'
      }
    ]
  },
  {
    chapterId: 'c3',
    title: 'Tách phòng ban bằng VLAN và trunk 802.1Q',
    level: 'Trung bình',
    objective: 'Tạo VLAN 10/20, gán cổng access và cấu hình trunk giữa hai switch.',
    topology: 'PC Sales ── SW1 F0/1 ── SW1 G0/1 ═ trunk ═ SW2 G0/1 ── SW2 F0/1 ── PC IT',
    steps: [
      {
        title: 'Tạo VLAN trên hai switch',
        task: 'Tạo VLAN 10 tên SALES và VLAN 20 tên IT trên SW1 và SW2.',
        check: 'show vlan brief liệt kê VLAN 10 SALES và VLAN 20 IT ở cả hai switch.',
        solution: 'configure terminal\nvlan 10\n name SALES\nvlan 20\n name IT\nend\nshow vlan brief'
      },
      {
        title: 'Gán cổng người dùng',
        task: 'Trên mỗi switch, đặt F0/1 ở chế độ access và gán vào VLAN tương ứng: SW1 vào VLAN 10, SW2 vào VLAN 20.',
        check: 'F0/1 của SW1 thuộc VLAN 10; F0/1 của SW2 thuộc VLAN 20.',
        solution: 'interface fastEthernet 0/1\n switchport mode access\n switchport access vlan 10\n! Trên SW2 thay VLAN 10 bằng VLAN 20'
      },
      {
        title: 'Thiết lập và xác minh trunk',
        task: 'Cấu hình G0/1 ở hai đầu làm trunk, chỉ cho VLAN 10 và 20 đi qua. Kiểm tra trạng thái trunk và STP.',
        check: 'show interfaces trunk xác nhận G0/1 trunking và VLAN 10,20 được phép.',
        solution: 'interface gigabitEthernet 0/1\n switchport mode trunk\n switchport trunk allowed vlan 10,20\nend\nshow interfaces trunk\nshow spanning-tree vlan 10'
      }
    ]
  },
  {
    chapterId: 'c4',
    title: 'Định tuyến tĩnh giữa hai LAN',
    level: 'Trung bình',
    objective: 'Kết nối hai mạng LAN bằng static route qua liên kết point-to-point /30.',
    topology: 'LAN-A 192.168.10.0/24 ─ R1 10.0.12.1/30 ═ R2 10.0.12.2/30 ─ LAN-B 192.168.20.0/24',
    steps: [
      {
        title: 'Địa chỉ hóa các liên kết',
        task: 'Cấu hình IP cho cổng LAN và cổng WAN trên mỗi router theo sơ đồ; bật các interface.',
        check: 'Liên kết WAN dùng 10.0.12.1/30 và 10.0.12.2/30; các cổng đều up/up.',
        solution: 'R1:\ninterface g0/0\n ip address 192.168.10.1 255.255.255.0\n no shutdown\ninterface g0/1\n ip address 10.0.12.1 255.255.255.252\n no shutdown\n\nR2 dùng 192.168.20.1/24 cho LAN và 10.0.12.2/30 cho WAN.'
      },
      {
        title: 'Thêm tuyến đến mạng xa',
        task: 'Trên R1 thêm route đến LAN-B; trên R2 thêm route đến LAN-A. Dùng next-hop của router bên kia.',
        check: 'Bảng định tuyến mỗi router có static route (S) đến LAN ở đầu bên kia.',
        solution: 'R1:\nip route 192.168.20.0 255.255.255.0 10.0.12.2\n\nR2:\nip route 192.168.10.0 255.255.255.0 10.0.12.1'
      },
      {
        title: 'Kiểm tra end-to-end',
        task: 'Đặt default gateway cho PC-A là 192.168.10.1, PC-B là 192.168.20.1. Kiểm tra route và ping giữa hai PC.',
        check: 'show ip route hiển thị tuyến đến LAN xa; ping giữa hai PC thành công.',
        solution: 'show ip route\nshow ip interface brief\nping 192.168.20.10\ntraceroute 192.168.20.10\n\nNếu ping lỗi, kiểm tra gateway PC, trạng thái cổng và next-hop của static route.'
      }
    ]
  },
  {
    chapterId: 'c5',
    title: 'Cấp DHCP và NAT overload cho mạng LAN',
    level: 'Trung bình',
    objective: 'Cấu hình DHCP cho LAN riêng và PAT/NAT overload đi ra mạng upstream.',
    topology: 'LAN 192.168.10.0/24 ── R1 G0/0 (inside) ── G0/1 (outside) ── ISP',
    steps: [
      {
        title: 'Chuẩn bị interface và DHCP',
        task: 'Đặt G0/0 là 192.168.10.1/24, loại trừ địa chỉ .1–.20 và tạo pool cấp phát cho LAN.',
        check: 'Máy khách nhận IP trong dải .21–.254, gateway .1 và DNS 8.8.8.8.',
        solution: 'interface g0/0\n ip address 192.168.10.1 255.255.255.0\n no shutdown\nexit\nip dhcp excluded-address 192.168.10.1 192.168.10.20\nip dhcp pool LAN\n network 192.168.10.0 255.255.255.0\n default-router 192.168.10.1\n dns-server 8.8.8.8'
      },
      {
        title: 'Đánh dấu inside và outside',
        task: 'Đặt IP phù hợp cho G0/1 theo mạng upstream. Gán ip nat inside cho G0/0 và ip nat outside cho G0/1.',
        check: 'Hai interface có trạng thái up/up và đúng vai trò NAT.',
        solution: 'interface g0/0\n ip nat inside\ninterface g0/1\n ip address 203.0.113.2 255.255.255.252\n ip nat outside\n no shutdown'
      },
      {
        title: 'Cấu hình PAT và xác minh',
        task: 'Tạo ACL cho dải LAN, áp dụng NAT overload trên G0/1. Phát sinh lưu lượng rồi xem bảng NAT.',
        check: 'show ip nat translations hiển thị các bản dịch sau khi client tạo lưu lượng.',
        solution: 'access-list 1 permit 192.168.10.0 0.0.0.255\nip nat inside source list 1 interface g0/1 overload\nshow ip dhcp binding\nshow ip nat translations\nshow ip nat statistics'
      }
    ]
  },
  {
    chapterId: 'c6',
    title: 'Giới hạn truy cập bằng ACL và bảo vệ cổng',
    level: 'Trung bình',
    objective: 'Chỉ cho máy quản trị truy cập HTTP đến máy chủ và bật port security trên cổng access.',
    topology: 'LAN 192.168.10.0/24 ── R1 G0/0 ── Server 203.0.113.10 (HTTP)',
    steps: [
      {
        title: 'Xác định chính sách truy cập',
        task: 'Cho phép host 192.168.10.10 dùng TCP/80 đến server; chặn HTTP từ các host khác trong LAN; không chặn lưu lượng còn lại.',
        check: 'Thứ tự ACL: permit host quản trị → deny HTTP từ LAN → permit ip any any.',
        solution: 'ip access-list extended WEB-POLICY\n permit tcp host 192.168.10.10 host 203.0.113.10 eq 80\n deny tcp 192.168.10.0 0.0.0.255 host 203.0.113.10 eq 80\n permit ip any any'
      },
      {
        title: 'Áp dụng ACL đúng chiều',
        task: 'Áp dụng ACL inbound trên G0/0 (cổng nhận lưu lượng từ LAN). Kiểm tra hit counter.',
        check: 'Host quản trị truy cập HTTP được; host khác bị chặn; lưu lượng không phải HTTP vẫn được phép.',
        solution: 'interface g0/0\n ip access-group WEB-POLICY in\nend\nshow access-lists\nshow ip interface g0/0'
      },
      {
        title: 'Gia cố cổng access',
        task: 'Trên switch, bật port security cho F0/10 ở VLAN access. Giới hạn 2 MAC, học sticky và chọn hành động restrict.',
        check: 'show port-security interface f0/10 hiển thị port-security enabled và maximum 2.',
        solution: 'interface fastEthernet 0/10\n switchport mode access\n switchport port-security\n switchport port-security maximum 2\n switchport port-security mac-address sticky\n switchport port-security violation restrict\nend\nshow port-security interface f0/10'
      }
    ]
  },
  {
    chapterId: 'c7',
    title: 'Khoanh vùng lỗi kết nối theo OSI',
    level: 'Trung bình',
    objective: 'Dùng quy trình từ Layer 1 đến Layer 3 để chẩn đoán lỗi cổng, địa chỉ và định tuyến.',
    topology: 'PC-A ── SW1 ── R1 ═ WAN ═ R2 ── SW2 ── PC-B',
    steps: [
      {
        title: 'Kiểm tra Layer 1 và Layer 2',
        task: 'Trên router/switch kiểm tra trạng thái cổng, lỗi interface, VLAN access và trunk trước khi kiểm tra IP.',
        check: 'Cổng cần dùng up/up; switchport access/trunk và VLAN khớp thiết kế.',
        solution: 'show ip interface brief\nshow interfaces status\nshow interfaces counters errors\nshow vlan brief\nshow interfaces trunk\nshow spanning-tree'
      },
      {
        title: 'Kiểm tra địa chỉ và đường đi Layer 3',
        task: 'Kiểm tra IP/mask/default gateway trên PC, bảng route trên router, sau đó ping từng hop theo thứ tự.',
        check: 'Có route đến mạng đích và ping thành công đến gateway gần nhất trước khi kiểm tra xa hơn.',
        solution: 'PC: ipconfig /all\nRouter: show ip route\nRouter: show ip interface brief\nKiểm thử: ping <gateway>\nKiểm thử: traceroute <đích>'
      },
      {
        title: 'Khắc phục lỗi cấu hình mẫu',
        task: 'Nếu serial đang administratively down, xác định interface đúng, bật cổng và xác minh trạng thái. Nếu encapsulation hai đầu không khớp, thống nhất PPP hoặc HDLC.',
        check: 'show interfaces serial hiển thị line protocol up; hai đầu dùng cùng encapsulation.',
        solution: 'interface serial 0/0/0\n no shutdown\n encapsulation ppp\nend\nshow interfaces serial 0/0/0\nshow controllers serial 0/0/0'
      }
    ]
  },
  {
    chapterId: 'c8',
    title: 'Khảo sát WLAN và dữ liệu quản trị mạng',
    level: 'Cơ bản',
    objective: 'Ôn cấu hình WLAN an toàn, xác minh đồng bộ thời gian và nhận diện dữ liệu automation.',
    topology: 'Client )))) AP / WLC ── Switch ── Router ── NTP/DNS',
    steps: [
      {
        title: 'Thiết kế WLAN cho người dùng',
        task: 'Chọn SSID riêng, WPA2/WPA3 và xác định VLAN/subnet dành cho client. Không dùng mạng mở cho truy cập nội bộ.',
        check: 'Thiết kế ghi rõ SSID, phương thức bảo vệ và VLAN; client nhận IP từ đúng subnet.',
        solution: 'Ví dụ kế hoạch:\nSSID: CCNA-STAFF\nBảo mật: WPA2/WPA3-Enterprise nếu có RADIUS; nếu lab nhỏ dùng WPA2-PSK mạnh\nVLAN: 30\nSubnet: 192.168.30.0/24\nGateway: 192.168.30.1'
      },
      {
        title: 'Đồng bộ thời gian và kiểm tra DNS',
        task: 'Cấu hình thiết bị dùng NTP server của lab và kiểm tra phân giải tên trước khi kiểm thử ứng dụng.',
        check: 'Đồng hồ đồng bộ với NTP; hostname phân giải ra đúng IP DNS.',
        solution: 'ntp server 192.168.30.10\nshow clock\nshow ntp associations\nnslookup example.com\nshow hosts'
      },
      {
        title: 'Đọc phản hồi API mạng',
        task: 'Nhận diện các trường method, endpoint, status và dữ liệu JSON trong một yêu cầu GET chỉ đọc.',
        check: 'GET dùng để đọc dữ liệu; status 200 báo thành công; JSON là định dạng dữ liệu có cấu trúc.',
        solution: 'GET /api/v1/interfaces\nStatus: 200 OK\nResponse JSON ví dụ:\n{\n  \"name\": \"GigabitEthernet0/1\",\n  \"status\": \"up\",\n  \"speed\": 1000\n}'
      }
    ]
  }
]

export const QUIZ = [
  {
    chapterId: 'c1',
    questions: [
      { id: 'c1-q1', question: 'Địa chỉ MAC đích được xử lý chủ yếu ở lớp nào của mô hình OSI?', options: ['Layer 1 – Physical', 'Layer 2 – Data Link', 'Layer 3 – Network', 'Layer 4 – Transport'], answer: 1, explanation: 'Switch Layer 2 đọc địa chỉ MAC trong frame để chuyển tiếp.' },
      { id: 'c1-q2', question: 'Dịch vụ DNS thường sử dụng cổng nào?', options: ['TCP/UDP 22', 'TCP 80', 'UDP/TCP 53', 'TCP 443'], answer: 2, explanation: 'DNS thường dùng UDP 53; một số tình huống như zone transfer dùng TCP 53.' },
      { id: 'c1-q3', question: 'Thiết bị nào chia broadcast domain theo mặc định?', options: ['Hub', 'Repeater', 'Router', 'Cáp thẳng'], answer: 2, explanation: 'Router không chuyển tiếp broadcast Layer 2 giữa các interface; mỗi interface là một broadcast domain riêng.' }
    ]
  },
  {
    chapterId: 'c2',
    questions: [
      { id: 'c2-q1', question: 'Subnet /26 có bao nhiêu địa chỉ host dùng được?', options: ['30', '62', '64', '126'], answer: 1, explanation: '/26 còn 6 bit host: 2^6 − 2 = 62 host dùng được.' },
      { id: 'c2-q2', question: 'Địa chỉ nào thuộc dải private IPv4 RFC 1918?', options: ['172.20.1.5', '172.40.1.5', '192.0.2.5', '198.51.100.5'], answer: 0, explanation: 'Dải private 172.16.0.0–172.31.255.255 bao gồm 172.20.1.5.' },
      { id: 'c2-q3', question: 'Với mạng 192.168.10.0/24, subnet /27 kế tiếp sau 192.168.10.0/27 bắt đầu tại đâu?', options: ['192.168.10.16', '192.168.10.32', '192.168.10.64', '192.168.10.128'], answer: 1, explanation: '/27 có block size 32 ở octet cuối; subnet kế tiếp bắt đầu tại .32.' }
    ]
  },
  {
    chapterId: 'c3',
    questions: [
      { id: 'c3-q1', question: 'Mục đích chính của VLAN là gì?', options: ['Mã hóa mọi frame', 'Phân chia broadcast domain logic', 'Thay thế địa chỉ MAC', 'Tăng công suất phát Wi-Fi'], answer: 1, explanation: 'Mỗi VLAN tạo một broadcast domain logic riêng trên switch.' },
      { id: 'c3-q2', question: 'Chuẩn nào gắn thẻ VLAN trên Ethernet trunk phổ biến?', options: ['802.1Q', '802.11ac', '802.3af', '802.1X'], answer: 0, explanation: 'IEEE 802.1Q thêm VLAN tag vào frame trên trunk.' },
      { id: 'c3-q3', question: 'STP giúp ngăn vấn đề nào trong mạng switch có kết nối dự phòng?', options: ['Cạn kiệt địa chỉ IPv4', 'Vòng lặp Layer 2', 'Sai DNS', 'Trùng số port TCP'], answer: 1, explanation: 'STP/RSTP khóa một số đường dư thừa để tránh vòng lặp Layer 2.' }
    ]
  },
  {
    chapterId: 'c4',
    questions: [
      { id: 'c4-q1', question: 'Router chọn route IPv4 nào khi nhiều route cùng khớp địa chỉ đích?', options: ['Route có subnet mask rộng nhất', 'Route có longest prefix match', 'Route được thêm cuối cùng', 'Route có gateway số lớn nhất'], answer: 1, explanation: 'Router ưu tiên route có prefix dài nhất, tức cụ thể nhất, khớp đích.' },
      { id: 'c4-q2', question: 'Lệnh nào tạo static route IPv4?', options: ['ip route <network> <mask> <next-hop>', 'route add vlan <id>', 'router static <network>', 'ip default-gateway <network> <mask>'], answer: 0, explanation: 'Cú pháp IOS cơ bản là ip route network mask next-hop hoặc exit-interface.' },
      { id: 'c4-q3', question: 'Để định tuyến giữa hai VLAN trên router-on-a-stick, liên kết switch-router thường cần chế độ nào?', options: ['Access chỉ VLAN 1', 'Trunk 802.1Q', 'Port security shutdown', 'EtherChannel L3 bắt buộc'], answer: 1, explanation: 'Trunk mang nhiều VLAN; router dùng subinterface với encapsulation dot1Q.' }
    ]
  },
  {
    chapterId: 'c5',
    questions: [
      { id: 'c5-q1', question: 'Trong DHCP pool, lệnh default-router dùng để cấp thông tin nào cho client?', options: ['DNS server', 'Default gateway', 'NTP server', 'Địa chỉ broadcast'], answer: 1, explanation: 'default-router chỉ định gateway mặc định cho client DHCP.' },
      { id: 'c5-q2', question: 'NAT overload còn được gọi là gì?', options: ['Static NAT', 'PAT', 'DHCP relay', 'FHRP'], answer: 1, explanation: 'PAT cho nhiều địa chỉ inside dùng chung địa chỉ outside bằng cách phân biệt port.' },
      { id: 'c5-q3', question: 'Trên router, interface hướng về LAN thường được đánh dấu NAT như thế nào?', options: ['ip nat outside', 'ip nat inside', 'ip nat enable', 'ip nat overload'], answer: 1, explanation: 'Cổng phía mạng riêng được đánh dấu ip nat inside; phía upstream là outside.' }
    ]
  },
  {
    chapterId: 'c6',
    questions: [
      { id: 'c6-q1', question: 'ACL IPv4 có dòng deny ngầm định ở cuối. Hệ quả là gì nếu không có permit phù hợp?', options: ['Lưu lượng được phép mặc định', 'Lưu lượng bị từ chối', 'Router tự tạo route', 'ACL bị bỏ qua'], answer: 1, explanation: 'Mọi lưu lượng không khớp dòng permit/deny tường minh sẽ gặp implicit deny.' },
      { id: 'c6-q2', question: 'Vì sao thứ tự các dòng trong ACL quan trọng?', options: ['Router chỉ kiểm tra dòng đầu', 'ACL dừng tại dòng khớp đầu tiên', 'Dòng cuối luôn ưu tiên cao nhất', 'ACL tự sắp xếp theo port'], answer: 1, explanation: 'IOS kiểm tra tuần tự từ trên xuống và áp dụng hành động tại dòng khớp đầu tiên.' },
      { id: 'c6-q3', question: 'Port security sticky có tác dụng gì?', options: ['Tự học MAC và thêm vào cấu hình đang chạy', 'Mã hóa frame', 'Bật trunk tự động', 'Cấp địa chỉ IP cho cổng'], answer: 0, explanation: 'Sticky learning ghi các MAC được học vào running configuration như secure MAC.' }
    ]
  },
  {
    chapterId: 'c7',
    questions: [
      { id: 'c7-q1', question: 'Khi interface hiển thị administratively down, bước sửa trực tiếp thường là gì?', options: ['no shutdown', 'clear ip route', 'switchport trunk allowed vlan all', 'ip helper-address'], answer: 0, explanation: 'Administratively down nghĩa là cổng bị tắt bằng cấu hình; dùng no shutdown để bật.' },
      { id: 'c7-q2', question: 'Lệnh nào giúp xem các hop trên đường đến đích?', options: ['show vlan brief', 'traceroute', 'show mac address-table', 'show ip dhcp binding'], answer: 1, explanation: 'traceroute (hoặc tracert trên một số hệ điều hành) hiển thị các hop trên đường đi.' },
      { id: 'c7-q3', question: 'Serial point-to-point hai đầu phải có cấu hình encapsulation như thế nào?', options: ['Bắt buộc khác nhau', 'Khớp nhau', 'Một đầu access, một đầu trunk', 'Chỉ cần cùng hostname'], answer: 1, explanation: 'Hai đầu liên kết cần dùng cùng kiểu đóng gói Layer 2, ví dụ PPP hoặc HDLC.' }
    ]
  },
  {
    chapterId: 'c8',
    questions: [
      { id: 'c8-q1', question: 'WPA2/WPA3 trong WLAN chủ yếu bảo vệ yếu tố nào?', options: ['Bảo mật truy cập và mã hóa kết nối không dây', 'Định tuyến giữa VLAN', 'Cấp phát địa chỉ IPv6', 'Tăng số kênh Ethernet'], answer: 0, explanation: 'WPA2/WPA3 cung cấp cơ chế xác thực và mã hóa cho mạng Wi-Fi.' },
      { id: 'c8-q2', question: 'SNMP thường được dùng để làm gì?', options: ['Giám sát và quản lý thiết bị mạng', 'Chuyển tiếp frame Layer 2', 'Mã hóa lưu lượng web', 'Chia subnet tự động'], answer: 0, explanation: 'SNMP hỗ trợ truy vấn trạng thái và quản lý thiết bị mạng.' },
      { id: 'c8-q3', question: 'Trong API mạng, HTTP GET thường dùng để làm gì?', options: ['Đọc/lấy tài nguyên', 'Xóa toàn bộ cấu hình', 'Khởi động lại thiết bị', 'Mã hóa mật khẩu'], answer: 0, explanation: 'GET là phương thức HTTP dùng để truy vấn/lấy tài nguyên, thường không thay đổi trạng thái.' }
    ]
  }
]
