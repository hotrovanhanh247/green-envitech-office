// Green EnviTech — văn phòng 3D AI Agent (bản công khai).
// Nguồn: Quy chế phân công nhiệm vụ, Chính sách thù lao nhóm sáng lập, Báo cáo 100 ngày đầu (18/8–25/11/2026),
// cấu hình GreenEnvi trên nền tảng. Cố ý KHÔNG đưa: số điện thoại, MST, tài khoản, tỷ lệ cổ phần, thù lao, tên khách hàng.
// status: ok | warn | alert  ·  task.state: done | doing | todo | late

const NAVY = '#101f4d';

export default {
  brand: {
    name: 'Green EnviTech', short: 'GE', logo: './assets/logo-horizontal.png',
    tagline: 'Công nghệ xanh, Tương lai bền vững',
    primary: '#21409a', accent: '#03953f', navy: NAVY,
  },
  title: 'Văn phòng AI · Green EnviTech',
  subtitle: 'Giải pháp Công nghệ xanh và Môi trường Việt Nam · Hà Nội – Hải Phòng',
  wallTitle: '100 ngày đầu · 18/8–25/11/2026',
  greetName: 'anh Willy',
  // Ảnh chân dung (cắt từ ảnh phòng trà IMG_6291) — hiện trên đầu nhân vật và trong bảng chi tiết
  avatars: { 'Nguyễn Duy Sự': './assets/avatar-su.jpg', 'Bùi Đức Huy': './assets/avatar-huy.jpg' },
  layout: { cols: 3, rows: 3 },

  kpis: [
    { label: 'Hợp đồng đã ký', value: '3', sub: '100 ngày đầu vận hành', tone: 'ok' },
    { label: 'Cơ hội đang theo', value: '20', sub: 'giá trị ~920 triệu' },
    { label: 'Tỷ lệ chốt', value: '15,6%', sub: 'cơ hội → hợp đồng' },
    { label: 'Việc trên nền tảng', value: '179', sub: '5 nhân sự · AI nhắc hạn' },
    { label: 'Kế hoạch T12/2026', value: '6 HĐ', sub: 'hợp đồng mới', tone: 'ok' },
    { label: 'Mục tiêu 2027', value: '500 KH', sub: 'doanh nghiệp', bar: 0.006 },
  ],

  alerts: [
    { level: 'warn', zone: 'san-xuat', text: 'Báo cáo công tác BVMT năm 2026 của khách — nộp trước 31/01/2027' },
    { level: 'warn', zone: 'kinh-doanh', text: 'Còn 6 hợp đồng mới cần chốt trong tháng 12' },
  ],

  zones: [
    // ── hàng sau ──
    {
      id: 'sang-lap', cell: [0, 0], type: 'meeting', color: '#6366f1',
      name: 'Phòng trà · Hội đồng sáng lập', lead: 'Ông Nguyễn Duy Sự', status: 'ok',
      board: 'Chuỗi giá trị',
      style: 'tea', photo: './assets/phong-tra.jpg', photoCaption: 'Phòng trà của Chủ tịch Nguyễn Duy Sự — bản gốc của phòng này',
      metric: { label: 'Sáng lập viên', value: '3', sub: 'mỗi lĩnh vực một người chịu trách nhiệm cuối cùng' },
      staff: [
        { name: 'Nguyễn Duy Sự', role: 'Chủ tịch HĐQT · điều hành & kinh doanh' },
        { name: 'Bùi Đức Huy', role: 'Phụ trách nghiệp vụ môi trường', hair: '#1f2937' },
        { name: 'Nguyễn Quang Minh', role: 'Giám đốc Công nghệ', shirt: '#21409a' },
        null,
        { name: 'Hoàng Hồng Hiệp', role: 'Người đại diện theo pháp luật', female: true },
      ],
      agent: 'Agent Điều hành', agentDesc: 'Tổng hợp chỉ tiêu từng khối, nhắc việc cần quyết định của Hội đồng sáng lập',
      desc: 'Phân công cắt theo chuỗi giá trị, không cắt theo phòng ban hành chính: bán được hàng — ông Sự; làm ra sản phẩm, dịch vụ đạt chất lượng — ông Huy; nhân quy mô bằng công nghệ — ông Minh.',
      tasks: [
        { t: 'Rà soát kết quả 100 ngày đầu', due: '25/11', state: 'done' },
        { t: 'Chốt kế hoạch tháng 12: 6 hợp đồng mới', due: '05/12', state: 'done' },
        { t: 'Kế hoạch năm 2027: 500 khách hàng doanh nghiệp', due: '31/12', state: 'doing' },
      ],
    },
    {
      id: 'kinh-doanh', cell: [1, 0], type: 'dept', color: '#21409a',
      name: 'Khối Bán hàng', lead: 'Ông Nguyễn Duy Sự', status: 'warn',
      metric: { label: 'Cơ hội', value: '20', sub: '~920 triệu · tỷ lệ chốt 15,6%', pct: 50, bars: [.95, .6, .3] },
      staff: [
        { name: 'Nguyễn Duy Sự', role: 'Trưởng khối', icon: '★', iconColor: 'amber' },
        { name: 'Trần Quốc Toàn', role: 'Tư vấn bán hàng', icon: '📞', iconColor: 'blue' },
        { name: 'Nguyễn Anh Tuấn', role: 'Tư vấn bán hàng' },
      ],
      extra: [ { name: 'Phạm Thị Phượng', role: 'Hỗ trợ sales' } ],
      agent: 'Agent Bán hàng', agentDesc: 'Chấm điểm cơ hội, nhắc gọi lại, soạn báo giá theo giá sàn kỹ thuật',
      props: ['map'], mapTitle: 'Địa bàn', pins: [[230, 120, 'Hà Nội'], [330, 200, 'Hải Phòng'], [300, 300, 'An Dương']],
      desc: 'Bán gói dịch vụ môi trường cho doanh nghiệp sản xuất, FDI và hộ kinh doanh. Trên giá sàn kỹ thuật, Trưởng khối tự quyết giá.',
      tasks: [
        { t: 'Chốt 6 hợp đồng mới trong tháng 12', due: '31/12', state: 'doing' },
        { t: 'Khai phá địa bàn phường An Dương (~40 cơ hội)', due: 'T12', state: 'doing' },
        { t: 'Kênh cộng tác viên và đối tác giới thiệu', due: 'T1/2027', state: 'todo' },
      ],
    },
    {
      id: 'san-xuat', cell: [2, 0], type: 'dept', color: '#03953f',
      name: 'Khối Sản xuất · Nghiệp vụ môi trường', lead: 'Ông Bùi Đức Huy', status: 'warn',
      metric: { label: 'Hồ sơ môi trường', value: '3 bộ', sub: 'đang làm cho khách đã ký', pct: 66, bars: [1, .66, .33] },
      staff: [
        { name: 'Bùi Đức Huy', role: 'Trưởng khối', icon: '★', iconColor: 'amber', hair: '#1f2937' },
        { name: 'Đào Thị Thơm', role: 'Chuyên viên môi trường', female: true, icon: '📄' },
      ],
      agent: 'Agent Hồ sơ môi trường', agentDesc: 'Đối chiếu quy định, nhắc hạn nộp báo cáo, soạn khung hồ sơ',
      props: ['shelves', 'lab'],
      desc: 'Tư vấn và lập hồ sơ pháp lý môi trường: giấy phép môi trường, báo cáo công tác bảo vệ môi trường, quan trắc, chất thải. Trưởng khối công bố giá sàn kỹ thuật.',
      tasks: [
        { t: 'Bàn giao hồ sơ cho 3 khách đã ký', due: 'T12', state: 'doing' },
        { t: 'Báo cáo công tác BVMT năm 2026 cho khách', due: '31/01/2027', state: 'todo' },
        { t: 'Chuẩn hoá quy trình — mốc 100 bộ hồ sơ', due: '2027', state: 'todo' },
      ],
    },
    // ── hàng giữa ──
    {
      id: 'van-phong', cell: [0, 1], type: 'dept', color: '#0ea5e9',
      name: 'Văn phòng · Hành chính', lead: 'Ông Nguyễn Duy Sự', status: 'ok',
      metric: { label: 'Việc đang chạy', value: '179', sub: 'trên nền tảng, AI nhắc hạn' },
      staff: [
        {}, { female: true },
      ],
      extra: [ { name: 'Phạm Thị Phượng', role: 'Văn phòng · hỗ trợ và vận hành' } ],
      agent: 'Agent Văn phòng', agentDesc: 'Nhắc việc quá hạn, lưu hồ sơ, tổng hợp báo cáo tuần',
      props: ['cabinets', 'printer'],
      desc: 'Hành chính, hồ sơ, lịch làm việc và phối hợp giữa Bán hàng với Nghiệp vụ. Mọi việc được giao và duyệt trên nền tảng.',
      tasks: [
        { t: 'Tổng hợp báo cáo tuần cho Hội đồng sáng lập', due: 'thứ Sáu', state: 'doing' },
        { t: 'Lưu trữ hồ sơ hợp đồng đã ký', due: 'liên tục', state: 'doing' },
      ],
    },
    {
      id: 'hub', cell: [1, 1], type: 'hub', color: '#22d3ee',
      name: 'Khối Công nghệ · Trung tâm AI', lead: 'Ông Nguyễn Quang Minh', status: 'ok',
      metric: { label: 'AI agent đang chạy', value: '7', sub: 'theo dõi 179 việc · 20 cơ hội · 3 hồ sơ' },
      staff: [ { name: 'Nguyễn Quang Minh', role: 'Giám đốc Công nghệ' } ],
      agent: 'AI Core', agentDesc: 'Gom tín hiệu từ mọi khối: việc đến hạn, cơ hội, hồ sơ, dòng tiền',
      desc: 'Tự động hoá vận hành, bài toán điều độ và ứng dụng AI để tăng quy mô nhiều lần mà không tăng nhân lực tương ứng. Thước đo: số giờ nghiệp vụ tiết kiệm được.',
      tasks: [
        { t: 'Nền tảng quản trị: việc, duyệt việc, nhắc hạn', due: 'đang chạy', state: 'done' },
        { t: 'Trợ lý AI trả lời số liệu qua Zalo', due: 'T12', state: 'doing' },
        { t: 'Bài toán điều độ cho 500 khách hàng', due: '2027', state: 'todo' },
      ],
    },
    {
      id: 'ke-toan', cell: [2, 1], type: 'dept', color: '#8b5cf6',
      name: 'Kế toán', lead: 'Ông Nguyễn Duy Sự', status: 'ok',
      metric: { label: 'Chế độ', value: 'Toàn thời gian', sub: 'từ tháng 12 · năm tài chính đầu tiên' },
      staff: [ { role: 'Kế toán' } ],
      agent: 'Agent Kế toán', agentDesc: 'Đối chiếu thu chi, nhắc hạn khai thuế, đọc chứng từ',
      props: ['shelves'],
      desc: 'Kế toán chuyển sang toàn thời gian từ tháng 12 vì khối lượng chứng từ và nghĩa vụ khai thuế của năm tài chính đầu tiên.',
      tasks: [
        { t: 'Khoá sổ năm tài chính đầu tiên', due: '31/12', state: 'doing' },
        { t: 'Quyết toán thuế năm 2026', due: 'Q1/2027', state: 'todo' },
      ],
    },
    // ── hàng trước ──
    {
      id: 'sanh', cell: [0, 2], type: 'lobby', color: '#21409a',
      name: 'Sảnh · Tiếp khách', lead: 'Phạm Thị Phượng', status: 'ok',
      metric: { label: 'Văn phòng', value: 'K12 Thép Mới', sub: 'Việt Hưng, Hà Nội' },
      staff: [ { role: 'Lễ tân', female: true }, { name: 'Khách doanh nghiệp', role: 'đang chờ tư vấn', dx: -.6, dz: 2.6, icon: '☕', iconColor: 'amber' } ],
      desc: 'Nơi đón khách doanh nghiệp đến tư vấn hồ sơ môi trường.',
    },
    {
      id: 'doi-tac', cell: [1, 2], type: 'dept', color: '#14b8a6', glass: true,
      name: 'Đối tác · Chuyên gia', lead: 'Ông Bùi Đức Huy', status: 'ok',
      metric: { label: 'Đối tác chuyên môn', value: 'ISTEE', sub: 'cùng đối tác xử lý chất thải nguy hại' },
      staff: [ { role: 'Chuyên gia đối tác' }, { role: 'Chuyên gia đối tác', female: true } ],
      agent: 'Agent Đối tác', props: ['shelves'],
      desc: 'Mạng lưới viện, chuyên gia và đơn vị xử lý chất thải đi cùng Green EnviTech trong các hồ sơ khó.',
      tasks: [ { t: 'Phối hợp quan trắc cho khách mới', due: 'T12', state: 'doing' } ],
    },
    {
      id: 'marketing', cell: [2, 2], type: 'dept', color: '#f97316',
      name: 'Marketing B2B2B', lead: 'Ông Nguyễn Duy Sự', status: 'ok',
      metric: { label: 'Ấn phẩm', value: 'Hồ sơ năng lực', sub: 'song ngữ Việt – Anh · brochure đối tác' },
      staff: [ {}, { female: true } ],
      agent: 'Agent Nội dung', agentDesc: 'Soạn bài, slide làm việc với chính quyền địa phương và đối tác',
      props: ['printer'],
      desc: 'Tiếp cận doanh nghiệp qua đối tác và chính quyền địa phương (B2B2B): hồ sơ năng lực, slide làm việc với UBND, brochure kết nối.',
      tasks: [
        { t: 'Hồ sơ năng lực song ngữ', due: 'xong', state: 'done' },
        { t: 'Slide làm việc với UBND địa phương', due: 'T12', state: 'doing' },
      ],
    },
  ],

  walkers: [
    { from: 'kinh-doanh', to: 'sang-lap', name: 'Nguyễn Duy Sự', role: 'Chủ tịch HĐQT', icon: '★', shirt: '#ffffff', hair: '#1f2937', what: 'Kế hoạch bán hàng 2027' },
    { from: 'san-xuat', to: 'hub', name: 'Bùi Đức Huy', role: 'Nghiệp vụ môi trường', icon: '★', shirt: '#56603f', hair: '#111827', what: 'Giá sàn kỹ thuật cho khối Công nghệ' },
    { from: 'san-xuat', to: 'hub', icon: '📄', what: 'Khung hồ sơ môi trường cho khách mới' },
    { from: 'van-phong', to: 'kinh-doanh', name: 'Phạm Thị Phượng', role: 'hỗ trợ sales', female: true, icon: '✓', shirt: '#ffffff', what: 'Hợp đồng chờ ký' },
    { from: 'kinh-doanh', to: 'sanh', icon: '🤝', iconColor: 'blue', what: 'Báo giá cho khách đến tư vấn' },
    { from: 'doi-tac', to: 'san-xuat', icon: '🧪', iconColor: 'amber', carry: 'box', what: 'Mẫu quan trắc' },
    { from: 'marketing', to: 'sang-lap', icon: '📊', iconColor: 'blue', what: 'Slide làm việc với UBND' },
  ],

  ticker: [
    { text: '📄 {walkers} hồ sơ đang chuyển giữa các khối', list: 'walkers' },
    { text: '🤖 7 AI agent đang theo dõi 179 việc', zone: 'hub' },
    { text: '⏰ {urgent} việc cần làm đến 31/12', list: 'urgent', by: '31/12', desc: 'Các việc chưa xong có hạn trong tháng 12, gom từ mọi khối.' },
  ],
};
