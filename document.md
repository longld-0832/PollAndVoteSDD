# Tài liệu sản phẩm: Ứng dụng Poll & Voting

**Phiên bản**: 0.1.0  
**Ngày cập nhật**: 14/04/2026  
**Trạng thái**: Đang phát triển

---

## Mục lục

1. [Tổng quan sản phẩm](#1-tổng-quan-sản-phẩm)
2. [Công nghệ sử dụng](#2-công-nghệ-sử-dụng)
3. [Cấu trúc dự án](#3-cấu-trúc-dự-án)
4. [Mô hình dữ liệu](#4-mô-hình-dữ-liệu)
5. [Xác thực & Phân quyền](#5-xác-thực--phân-quyền)
6. [Các tính năng chính](#6-các-tính-năng-chính)
7. [API Endpoints](#7-api-endpoints)
8. [Realtime (Thời gian thực)](#8-realtime-thời-gian-thực)
9. [Bảo mật](#9-bảo-mật)
10. [Hướng dẫn cài đặt & chạy dự án](#10-hướng-dẫn-cài-đặt--chạy-dự-án)
11. [Kiểm thử (Testing)](#11-kiểm-thử-testing)
12. [Triển khai (Deployment)](#12-triển-khai-deployment)
13. [Yêu cầu chức năng chi tiết](#13-yêu-cầu-chức-năng-chi-tiết)
14. [Tiêu chí thành công](#14-tiêu-chí-thành-công)
15. [Các trường hợp biên (Edge Cases)](#15-các-trường-hợp-biên-edge-cases)
16. [Giả định & Giới hạn](#16-giả-định--giới-hạn)

---

## 1. Tổng quan sản phẩm

**Poll & Voting** là ứng dụng web cho phép người dùng tạo các cuộc bình chọn (poll/vote), mời người khác tham gia bỏ phiếu thông qua liên kết chia sẻ, và xem kết quả theo thời gian thực.

### Tính năng cốt lõi

- **Đăng ký & Đăng nhập** bằng email/mật khẩu
- **Tạo cuộc bình chọn** với câu hỏi, nhiều lựa chọn và thời hạn (deadline)
- **Chia sẻ** cuộc bình chọn qua liên kết duy nhất
- **Bỏ phiếu** - mỗi người chỉ được bỏ phiếu một lần cho mỗi cuộc bình chọn
- **Trang chủ** với 2 tab: "Poll đã tạo" và "Poll đã tham gia"
- **Chỉnh sửa** cuộc bình chọn (chỉ khi chưa có ai bỏ phiếu)
- **Xem kết quả thời gian thực** - kết quả tự động cập nhật khi có phiếu mới

### Luồng hoạt động chính

```
Người dùng đăng ký/đăng nhập
        │
        ▼
  Trang chủ (2 tab)
   ┌─────────┬──────────────┐
   │ Tab 1   │    Tab 2     │
   │ My Polls│ Participated │
   └────┬────┴──────┬───────┘
        │           │
        ▼           ▼
  Tạo Poll    Xem poll đã
  Sửa Poll    tham gia
  Xem kết quả  (closed → xem kết quả)
        │
        ▼
  Chia sẻ link mời
        │
        ▼
  Người được mời mở link → Đăng nhập → Bỏ phiếu
        │
        ▼
  Kết quả cập nhật realtime
```

---

## 2. Công nghệ sử dụng

| Thành phần | Công nghệ | Phiên bản |
|------------|-----------|-----------|
| Ngôn ngữ | TypeScript (strict mode) | 5.x |
| Framework Frontend & Backend | Next.js (App Router) | 14.2+ |
| Cơ sở dữ liệu | Supabase (PostgreSQL) | - |
| Xác thực (Auth) | Supabase Auth | - |
| Realtime | Supabase Realtime (Postgres Changes) | - |
| Client Supabase | @supabase/supabase-js | 2.45+ |
| SSR Supabase | @supabase/ssr | 0.5+ |
| Validation | Zod | 3.23+ |
| CSS | Tailwind CSS | 3.4+ |
| Unit/Integration Test | Vitest | 4.1+ |
| E2E Test | Playwright | 1.47+ |
| Runtime | Edge Runtime (Cloudflare Workers / Vercel) + Node.js fallback | - |

---

## 3. Cấu trúc dự án

```
PollAndVoting/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── layout.tsx                # Layout gốc
│   │   ├── globals.css               # CSS toàn cục
│   │   ├── (auth)/                   # Nhóm route xác thực
│   │   │   ├── layout.tsx
│   │   │   ├── login/
│   │   │   │   ├── page.tsx          # Trang đăng nhập
│   │   │   │   └── actions.ts        # Server actions đăng nhập
│   │   │   ├── signup/
│   │   │   │   ├── page.tsx          # Trang đăng ký
│   │   │   │   └── actions.ts        # Server actions đăng ký
│   │   │   └── logout/
│   │   │       └── actions.ts        # Server actions đăng xuất
│   │   ├── (dashboard)/              # Nhóm route trang chủ (đã xác thực)
│   │   │   ├── layout.tsx            # Layout dashboard (tabs, nav)
│   │   │   ├── page.tsx              # Trang chủ (redirect → my-polls)
│   │   │   ├── my-polls/page.tsx     # Tab "Poll đã tạo"
│   │   │   └── participated/page.tsx # Tab "Poll đã tham gia"
│   │   ├── polls/
│   │   │   ├── create/page.tsx       # Form tạo poll
│   │   │   ├── [id]/
│   │   │   │   ├── page.tsx          # Trang kết quả (realtime)
│   │   │   │   ├── results-client.tsx# Component kết quả client-side
│   │   │   │   ├── edit/page.tsx     # Form chỉnh sửa poll
│   │   │   │   └── vote/page.tsx     # Trang bỏ phiếu
│   │   │   └── invite/[code]/page.tsx# Xử lý link mời
│   │   └── api/                      # Route Handlers (REST API)
│   │       ├── auth/callback/route.ts
│   │       ├── polls/
│   │       │   ├── route.ts          # GET (danh sách), POST (tạo mới)
│   │       │   ├── [id]/
│   │       │   │   ├── route.ts      # GET (chi tiết), PUT (cập nhật)
│   │       │   │   └── vote/route.ts # POST (bỏ phiếu)
│   │       │   ├── invite/[code]/route.ts # Giải mã link mời
│   │       │   └── participated/route.ts  # Danh sách đã tham gia
│   ├── components/
│   │   ├── ui/                       # Component UI chung
│   │   │   ├── error-boundary.tsx
│   │   │   ├── nav-tabs.tsx
│   │   │   └── skeleton.tsx
│   │   ├── polls/                    # Component liên quan poll
│   │   │   ├── poll-form.tsx         # Form tạo/sửa poll
│   │   │   ├── poll-list-item.tsx    # Item trong danh sách poll
│   │   │   ├── option-input.tsx      # Input cho lựa chọn
│   │   │   ├── vote-form.tsx         # Form bỏ phiếu
│   │   │   ├── vote-confirmation.tsx # Xác nhận đã bỏ phiếu
│   │   │   ├── results-chart.tsx     # Biểu đồ kết quả
│   │   │   ├── share-link.tsx        # Component chia sẻ link
│   │   │   └── participated-poll-item.tsx
│   │   └── auth/                     # Component xác thực
│   │       ├── login-form.tsx
│   │       └── signup-form.tsx
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts             # Supabase client (browser)
│   │   │   └── server.ts             # Supabase client (server)
│   │   ├── validations/
│   │   │   ├── poll.ts               # Zod schema cho poll
│   │   │   └── vote.ts               # Zod schema cho vote
│   │   ├── api-response.ts           # Helper tạo API response
│   │   ├── utils.ts                  # Hàm tiện ích chung
│   │   └── hooks/
│   │       └── use-realtime-votes.ts # Hook theo dõi vote realtime
│   ├── types/
│   │   └── database.ts               # Type definitions cho Supabase
│   └── middleware.ts                  # Middleware xác thực & rate limiting
├── supabase/
│   ├── migrations/                   # File migration SQL
│   │   ├── 001_create_polls.sql
│   │   ├── 002_create_options.sql
│   │   ├── 003_create_votes.sql
│   │   ├── 004_rls_policies.sql
│   │   ├── 005_create_indexes.sql
│   │   └── 006_fix_rls_recursion.sql
│   └── seed.sql                      # Dữ liệu mẫu
├── tests/
│   ├── unit/                         # Test đơn vị (Vitest)
│   ├── integration/                  # Test tích hợp (Vitest)
│   ├── contract/                     # Test hợp đồng API
│   └── e2e/                          # Test end-to-end (Playwright)
├── package.json
├── tsconfig.json
├── next.config.mjs
├── tailwind.config.ts
├── vitest.config.ts
└── playwright.config.ts
```

---

## 4. Mô hình dữ liệu

### Sơ đồ quan hệ thực thể (ERD)

```
┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│    users     │       │    polls     │       │   options    │
│ (Supabase    │1─────*│              │1─────*│              │
│  Auth)       │       │              │       │              │
│              │       │              │       │              │
│ id (uuid)    │       │ id (uuid)    │       │ id (uuid)    │
│ email        │       │ owner_id(fk) │       │ poll_id (fk) │
│ created_at   │       │ question     │       │ text         │
│              │       │ deadline     │       │ display_order│
└──────────────┘       │ status       │       │ created_at   │
       │               │ visibility   │       └──────────────┘
       │               │ share_code   │              │
       │               │ created_at   │              │
       │               │ updated_at   │              │
       │               └──────────────┘              │
       │                      │                      │
       │               ┌──────────────┐              │
       └──────────*────│    votes     │────*──────────┘
                       │ id (uuid)    │
                       │ poll_id (fk) │
                       │ option_id(fk)│
                       │ voter_id(fk) │
                       │ created_at   │
                       │ UNIQUE(poll_ │
                       │  id,voter_id)│
                       └──────────────┘
```

### Bảng `users` (Quản lý bởi Supabase Auth)

| Trường | Kiểu | Ràng buộc | Mô tả |
|--------|------|-----------|-------|
| id | uuid | PK | Tự động sinh bởi Supabase Auth |
| email | text | UNIQUE, NOT NULL | Địa chỉ email người dùng |
| created_at | timestamptz | NOT NULL, DEFAULT now() | Thời điểm đăng ký |

### Bảng `polls` (Cuộc bình chọn)

| Trường | Kiểu | Ràng buộc | Mô tả |
|--------|------|-----------|-------|
| id | uuid | PK, DEFAULT gen_random_uuid() | Mã định danh poll |
| owner_id | uuid | FK → auth.users(id), NOT NULL | Người tạo poll |
| question | text | NOT NULL, tối đa 500 ký tự | Câu hỏi bình chọn |
| deadline | timestamptz | NOT NULL | Thời hạn bỏ phiếu |
| status | text | NOT NULL, DEFAULT 'active' | Trạng thái: `active` hoặc `closed` |
| visibility | text | NOT NULL, DEFAULT 'live' | Hiển thị kết quả: `live` (xem trong khi vote) hoặc `hidden` (chỉ sau deadline) |
| share_code | text | UNIQUE, NOT NULL | Mã chia sẻ ngẫu nhiên (128-bit) |
| created_at | timestamptz | NOT NULL, DEFAULT now() | Thời điểm tạo |
| updated_at | timestamptz | NOT NULL, DEFAULT now() | Thời điểm cập nhật cuối |

**Quy tắc chuyển trạng thái:**
- `active` → `closed`: Khi hết deadline (không thể đảo ngược)
- Cho phép chỉnh sửa: Chỉ khi status = `active` VÀ chưa có phiếu bầu nào

### Bảng `options` (Lựa chọn)

| Trường | Kiểu | Ràng buộc | Mô tả |
|--------|------|-----------|-------|
| id | uuid | PK, DEFAULT gen_random_uuid() | Mã định danh lựa chọn |
| poll_id | uuid | FK → polls(id) ON DELETE CASCADE, NOT NULL | Poll cha |
| text | text | NOT NULL, tối đa 200 ký tự | Nội dung lựa chọn |
| display_order | int | NOT NULL, UNIQUE trong poll | Thứ tự hiển thị |
| created_at | timestamptz | NOT NULL, DEFAULT now() | Thời điểm tạo |

**Quy tắc:** Mỗi poll phải có tối thiểu 2 và tối đa 20 lựa chọn.

### Bảng `votes` (Phiếu bầu)

| Trường | Kiểu | Ràng buộc | Mô tả |
|--------|------|-----------|-------|
| id | uuid | PK, DEFAULT gen_random_uuid() | Mã định danh phiếu |
| poll_id | uuid | FK → polls(id) ON DELETE CASCADE, NOT NULL | Poll được bỏ phiếu |
| option_id | uuid | FK → options(id) ON DELETE CASCADE, NOT NULL | Lựa chọn đã chọn |
| voter_id | uuid | FK → auth.users(id), NOT NULL | Người bỏ phiếu |
| created_at | timestamptz | NOT NULL, DEFAULT now() | Thời điểm bỏ phiếu |

**Ràng buộc quan trọng:** `UNIQUE(poll_id, voter_id)` — đảm bảo mỗi người chỉ bỏ phiếu 1 lần cho mỗi poll ở cấp database.

### Indexes

| Bảng | Tên Index | Cột | Mục đích |
|------|-----------|-----|----------|
| polls | polls_owner_id_idx | owner_id | Tìm nhanh poll theo người tạo |
| polls | polls_share_code_idx | share_code | Giải mã link chia sẻ nhanh |
| polls | polls_deadline_idx | deadline (WHERE status = 'active') | Truy vấn hết hạn hiệu quả |
| options | options_poll_id_idx | poll_id, display_order | Lấy lựa chọn theo thứ tự nhanh |
| votes | votes_poll_id_voter_id_idx | poll_id, voter_id | Ràng buộc UNIQUE |
| votes | votes_poll_id_option_id_idx | poll_id, option_id | Đếm phiếu nhanh theo lựa chọn |

---

## 5. Xác thực & Phân quyền

### Xác thực (Authentication)

- Sử dụng **Supabase Auth** với email/mật khẩu
- Phiên đăng nhập quản lý qua cookie (server-side)
- Middleware Next.js kiểm tra xác thực trên mọi request
- Người dùng chưa đăng nhập tự động chuyển hướng về `/login`
- Người dùng đã đăng nhập truy cập `/login` hoặc `/signup` sẽ được chuyển về trang chủ

### Chính sách Row Level Security (RLS)

#### Bảng `polls`

| Chính sách | Thao tác | Quy tắc |
|------------|----------|---------|
| Chủ sở hữu toàn quyền | ALL | `auth.uid() = owner_id` |
| Người tham gia đọc poll đã vote | SELECT | Tồn tại vote của user trong poll |
| Người dùng đã xác thực đọc poll | SELECT | `auth.uid() IS NOT NULL` (cho luồng mời) |

#### Bảng `options`

| Chính sách | Thao tác | Quy tắc |
|------------|----------|---------|
| Đọc công khai (đã xác thực) | SELECT | `auth.uid() IS NOT NULL` |
| Chủ sở hữu quản lý | ALL | Là owner của poll cha |

#### Bảng `votes`

| Chính sách | Thao tác | Quy tắc |
|------------|----------|---------|
| Thêm phiếu bầu của mình | INSERT | `auth.uid() = voter_id` |
| Đọc phiếu bầu của mình | SELECT | `auth.uid() = voter_id` |
| Chủ poll đọc tất cả phiếu | SELECT | Là owner của poll |
| Đọc phiếu poll đã đóng | SELECT | Poll đã closed VÀ user đã vote trong poll |

### Rate Limiting

- Middleware áp dụng rate limiting cho các endpoint mutation (POST)
- Giới hạn: **30 request/phút** cho mỗi IP
- Áp dụng cho: `POST /api/polls` và `POST /api/polls/[id]/vote`

---

## 6. Các tính năng chính

### 6.1. Đăng ký & Đăng nhập

**Mô tả:** Người dùng tạo tài khoản bằng email và mật khẩu, sau đó đăng nhập để truy cập ứng dụng.

**Kịch bản chấp nhận:**
1. Nhập email hợp lệ + mật khẩu → Tạo tài khoản → Chuyển hướng về trang chủ
2. Email đã tồn tại → Hiển thị lỗi "Email đã được sử dụng"
3. Đăng nhập đúng thông tin → Xác thực → Chuyển hướng về trang chủ
4. Đăng nhập sai → Hiển thị lỗi, giữ nguyên trang login
5. Đăng xuất → Kết thúc phiên → Chuyển hướng về trang login

**Yêu cầu mật khẩu:** Tối thiểu 8 ký tự, ít nhất 1 chữ cái và 1 số.

### 6.2. Tạo cuộc bình chọn

**Mô tả:** Người dùng đã đăng nhập tạo poll mới với câu hỏi, nhiều lựa chọn, và deadline. Hệ thống tự động tạo link chia sẻ duy nhất.

**Kịch bản chấp nhận:**
1. Nhập câu hỏi + ít nhất 2 lựa chọn + deadline tương lai → Tạo thành công → Sinh link chia sẻ
2. Thiếu câu hỏi hoặc ít hơn 2 lựa chọn → Hiển thị lỗi validation
3. Deadline trong quá khứ → Hiển thị lỗi yêu cầu ngày/giờ trong tương lai
4. Quá 20 lựa chọn → Hiển thị lỗi giới hạn

**Ràng buộc:**
- Câu hỏi: 1–500 ký tự
- Lựa chọn: 2–20 mục, mỗi mục 1–200 ký tự
- Deadline: Phải trong tương lai

### 6.3. Chia sẻ & Mời tham gia

**Mô tả:** Chủ poll sao chép link chia sẻ và gửi cho người khác. Người nhận mở link để truy cập trang bỏ phiếu.

**Luồng hoạt động:**
1. Chủ poll xem chi tiết → Hiển thị link chia sẻ + nút sao chép
2. Người nhận mở link → Nếu đã đăng nhập → Trang bỏ phiếu
3. Người nhận mở link → Nếu chưa đăng nhập → Chuyển hướng đăng nhập → Quay lại trang bỏ phiếu
4. Link không hợp lệ hoặc hết hạn → Hiển thị thông báo lỗi rõ ràng

### 6.4. Bỏ phiếu

**Mô tả:** Người tham gia xem câu hỏi và lựa chọn, chọn một đáp án, và gửi phiếu. Mỗi người chỉ được bỏ phiếu **1 lần** cho mỗi poll.

**Kịch bản chấp nhận:**
1. Chọn lựa chọn + Gửi → Phiếu được ghi nhận → Hiển thị xác nhận
2. Đã bỏ phiếu trước đó → Hiện thông báo "Bạn đã bỏ phiếu" → Không cho gửi lại
3. Poll đã hết hạn → Phiếu bị từ chối → Thông báo "Poll đã đóng"
4. Không chọn lựa chọn nào mà gửi → Hiện lỗi validation

**Đảm bảo:** Ràng buộc `UNIQUE(poll_id, voter_id)` ở cấp database ngăn chặn bỏ phiếu trùng ngay cả khi gửi đồng thời.

### 6.5. Trang chủ — Tab "My Polls"

**Mô tả:** Hiển thị tất cả poll mà người dùng đã tạo, với thông tin câu hỏi, deadline, trạng thái, và số lượng người tham gia.

**Hành vi:**
- Mỗi poll hiển thị: câu hỏi, deadline, trạng thái (active/closed), số phiếu
- Poll chưa có ai vote → Nút "Sửa" hoạt động
- Poll đã có phiếu → Nút "Sửa" bị vô hiệu hóa
- Nhấn vào poll → Xem kết quả realtime
- Có nút "Tạo Poll mới"

### 6.6. Trang chủ — Tab "Participated"

**Mô tả:** Hiển thị tất cả poll mà người dùng đã tham gia bỏ phiếu.

**Hành vi:**
- Mỗi poll hiển thị: câu hỏi, deadline, trạng thái (active/closed)
- Poll đang hoạt động (chưa hết hạn) → **Không thể nhấn** (vô hiệu hóa)
- Poll đã đóng (hết hạn) → **Nhấn để xem kết quả cuối cùng**

### 6.7. Chỉnh sửa Poll

**Mô tả:** Chủ poll chỉnh sửa câu hỏi, lựa chọn, hoặc deadline khi chưa có ai bỏ phiếu.

**Kịch bản chấp nhận:**
1. Poll 0 phiếu → Nhấn "Sửa" → Form hiện dữ liệu hiện tại → Sửa → Lưu
2. Poll đã có phiếu → Không cho phép sửa, hiển thị lý do
3. Link chia sẻ không thay đổi sau khi sửa
4. Dữ liệu không hợp lệ khi lưu → Hiển thị lỗi validation

### 6.8. Xem kết quả thời gian thực

**Mô tả:** Chủ poll xem kết quả cập nhật tự động khi có phiếu mới mà không cần tải lại trang.

**Hành vi:**
- Chủ poll: Xem kết quả realtime cho poll đang hoạt động
- Người tham gia: Xem kết quả cuối cùng cho poll đã đóng
- Kết quả cập nhật trong vòng **3 giây** khi có phiếu mới
- Cấu hình hiển thị: `live` (xem ngay) hoặc `hidden` (chỉ sau deadline)
- Mất kết nối → Kết nối lại tự động → Đồng bộ trạng thái mới nhất

---

## 7. API Endpoints

Base URL: `/api`  
Xác thực: Tất cả endpoint yêu cầu phiên Supabase Auth (cookie-based) trừ khi ghi chú "Public".

### Định dạng response chung

**Thành công:**
```json
{
  "data": { ... },
  "error": null
}
```

**Lỗi:**
```json
{
  "data": null,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Thông báo lỗi",
    "details": { ... }
  }
}
```

### Mã lỗi chung

| Mã | HTTP Status | Mô tả |
|----|-------------|-------|
| UNAUTHORIZED | 401 | Chưa đăng nhập hoặc phiên không hợp lệ |
| FORBIDDEN | 403 | Không có quyền truy cập |
| NOT_FOUND | 404 | Tài nguyên không tồn tại |
| VALIDATION_ERROR | 422 | Dữ liệu đầu vào không hợp lệ |
| CONFLICT | 409 | Trùng lặp phiếu bầu hoặc vi phạm ràng buộc |
| POLL_CLOSED | 410 | Poll đã hết hạn |
| RATE_LIMITED | 429 | Quá nhiều request |

### 7.1. POST /api/auth/callback

**Mục đích:** Xử lý callback xác nhận email từ Supabase Auth.  
**Xác thực:** Public  
**Tham số:** `code` (string) — Mã xác thực từ email  
**Kết quả:** Redirect về `/` nếu thành công, `/login?error=...` nếu thất bại.

### 7.2. GET /api/polls

**Mục đích:** Lấy danh sách poll do người dùng tạo (tab "My Polls").

**Tham số query:**

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|---------|------|----------|----------|-------|
| status | string | Không | all | Lọc: `active`, `closed`, `all` |
| page | number | Không | 1 | Số trang (bắt đầu từ 1) |
| limit | number | Không | 20 | Số mục/trang (tối đa 50) |

**Response (200):**
```json
{
  "data": {
    "polls": [
      {
        "id": "uuid",
        "question": "Hôm nay ăn gì?",
        "deadline": "2026-04-15T12:00:00Z",
        "status": "active",
        "visibility": "live",
        "share_code": "abc123",
        "vote_count": 5,
        "option_count": 3,
        "created_at": "2026-04-14T10:00:00Z"
      }
    ],
    "total": 42,
    "page": 1,
    "limit": 20
  },
  "error": null
}
```

### 7.3. POST /api/polls

**Mục đích:** Tạo poll mới.

**Request body:**
```json
{
  "question": "Hôm nay ăn gì?",
  "deadline": "2026-04-15T12:00:00Z",
  "visibility": "live",
  "options": [
    { "text": "Pizza", "display_order": 1 },
    { "text": "Sushi", "display_order": 2 },
    { "text": "Tacos", "display_order": 3 }
  ]
}
```

**Validation:**

| Trường | Quy tắc |
|--------|---------|
| question | Bắt buộc, 1–500 ký tự |
| deadline | Bắt buộc, phải trong tương lai |
| visibility | Tùy chọn, `live` (mặc định) hoặc `hidden` |
| options | Bắt buộc, mảng 2–20 phần tử |
| options[].text | Bắt buộc, 1–200 ký tự |
| options[].display_order | Bắt buộc, số nguyên dương, duy nhất trong poll |

**Response (201):** Trả về poll vừa tạo kèm `share_code`, `share_url`, danh sách `options`.

### 7.4. GET /api/polls/[id]

**Mục đích:** Lấy chi tiết poll bao gồm lựa chọn và số phiếu.

**Response (200):**
```json
{
  "data": {
    "id": "uuid",
    "question": "Hôm nay ăn gì?",
    "deadline": "2026-04-15T12:00:00Z",
    "status": "active",
    "visibility": "live",
    "share_code": "a1b2c3d4-...",
    "owner_id": "uuid",
    "is_owner": true,
    "can_edit": true,
    "user_vote": null,
    "options": [
      { "id": "uuid", "text": "Pizza", "display_order": 1, "vote_count": 3 },
      { "id": "uuid", "text": "Sushi", "display_order": 2, "vote_count": 2 },
      { "id": "uuid", "text": "Tacos", "display_order": 3, "vote_count": 0 }
    ],
    "total_votes": 5,
    "created_at": "2026-04-14T10:00:00Z"
  },
  "error": null
}
```

**Ghi chú:**
- `can_edit = true` chỉ khi `is_owner && total_votes === 0`
- `vote_count` chỉ hiển thị khi: (a) user là owner, HOẶC (b) visibility = `live`, HOẶC (c) status = `closed`
- `user_vote` chứa `option_id` nếu user đã vote, `null` nếu chưa

### 7.5. PUT /api/polls/[id]

**Mục đích:** Cập nhật poll (câu hỏi, lựa chọn, deadline). Chỉ cho phép khi chưa có phiếu nào.  
**Xác thực:** Chỉ chủ poll.  
**Request body:** Giống POST /api/polls.  
**Response (200):** Giống GET /api/polls/[id].  
**Lỗi:** 403 (không phải owner), 409 (đã có phiếu)

### 7.6. GET /api/polls/invite/[code]

**Mục đích:** Giải mã mã chia sẻ thành poll ID. Dùng cho luồng link mời.

**Response (200):**
```json
{
  "data": {
    "poll_id": "uuid",
    "question": "Hôm nay ăn gì?",
    "status": "active",
    "deadline": "2026-04-15T12:00:00Z"
  },
  "error": null
}
```

**Lỗi:** 404 (mã không hợp lệ), 410 (poll đã đóng)

### 7.7. POST /api/polls/[id]/vote

**Mục đích:** Bỏ phiếu cho một poll.

**Request body:**
```json
{
  "option_id": "uuid"
}
```

**Response (201):**
```json
{
  "data": {
    "vote_id": "uuid",
    "poll_id": "uuid",
    "option_id": "uuid",
    "created_at": "2026-04-14T11:30:00Z"
  },
  "error": null
}
```

**Lỗi:**
- 409 CONFLICT — `ALREADY_VOTED`: "Bạn đã bỏ phiếu cho poll này"
- 410 POLL_CLOSED — Poll đã hết hạn
- 422 VALIDATION_ERROR — option_id không thuộc poll này

### 7.8. GET /api/polls/participated

**Mục đích:** Lấy danh sách poll mà người dùng đã tham gia bỏ phiếu (tab "Participated").

**Tham số query:** Giống GET /api/polls (status, page, limit).

**Response (200):**
```json
{
  "data": {
    "polls": [
      {
        "id": "uuid",
        "question": "Hôm nay ăn gì?",
        "deadline": "2026-04-15T12:00:00Z",
        "status": "closed",
        "user_vote": {
          "option_id": "uuid",
          "option_text": "Pizza",
          "voted_at": "2026-04-14T11:30:00Z"
        }
      }
    ],
    "total": 10,
    "page": 1,
    "limit": 20
  },
  "error": null
}
```

---

## 8. Realtime (Thời gian thực)

### Cơ chế

Sử dụng **Supabase Realtime** (Postgres Changes) để phát sự kiện INSERT trên bảng `votes` theo thời gian thực.

### Chi tiết kỹ thuật

- **Channel:** `poll-{poll_id}` — mỗi poll có một channel riêng
- **Sự kiện:** `postgres_changes` — INSERT trên bảng `votes`, lọc theo `poll_id`

**Payload sự kiện:**
```json
{
  "eventType": "INSERT",
  "new": {
    "id": "uuid",
    "poll_id": "uuid",
    "option_id": "uuid",
    "voter_id": "uuid",
    "created_at": "2026-04-14T11:30:00Z"
  }
}
```

### Hành vi phía client

1. Khi nhận sự kiện INSERT → Tăng số phiếu cho `option_id` tương ứng (cập nhật local state)
2. Không cần tải lại toàn bộ dữ liệu poll — chỉ cập nhật incremental
3. Khi mất kết nối và kết nối lại → Gọi `GET /api/polls/[id]` để đồng bộ toàn bộ trạng thái

### Hook `useRealtimeVotes`

Custom React hook (`src/lib/hooks/use-realtime-votes.ts`) quản lý:
- Đăng ký channel Supabase Realtime
- Lắng nghe sự kiện INSERT trên bảng votes
- Cập nhật state cục bộ khi có phiếu mới
- Xử lý kết nối lại tự động

---

## 9. Bảo mật

### Các biện pháp bảo mật đã triển khai

| Biện pháp | Chi tiết |
|-----------|----------|
| **Xác thực** | Supabase Auth email/mật khẩu, quản lý phiên qua cookie server-side |
| **Phân quyền** | Row Level Security (RLS) trên tất cả bảng, kiểm tra ở cấp database |
| **Validation đầu vào** | Zod schema validation ở cấp API boundary cho tất cả endpoint |
| **Rate Limiting** | 30 request/phút/IP cho các endpoint mutation (POST) |
| **Mã chia sẻ an toàn** | `crypto.randomUUID()` — 128-bit entropy, khó đoán |
| **Deadline server-side** | Deadline được kiểm tra ở server, countdown phía client chỉ mang tính hiển thị |
| **Chống vote trùng** | UNIQUE constraint ở cấp database — đảm bảo tuyệt đối ngay cả khi gửi đồng thời |
| **Middleware bảo vệ** | Next.js middleware kiểm tra xác thực cho mọi route không public |
| **CORS & Cookie** | Quản lý bởi Supabase SSR, đảm bảo cookie chỉ gửi đúng domain |

### Nguyên tắc bảo mật

- **API-First:** Frontend chỉ tương tác qua API, không truy cập database trực tiếp từ client
- **Defense in depth:** Validation ở cả client (UX) và server (bảo mật), RLS ở database
- **Principle of least privilege:** RLS policy chỉ cho phép truy cập dữ liệu cần thiết

---

## 10. Hướng dẫn cài đặt & chạy dự án

### Yêu cầu hệ thống

- Node.js 18+ (LTS)
- npm
- Tài khoản Supabase (free tier đủ dùng)
- Git

### Bước 1: Clone & cài đặt dependencies

```bash
git clone <repo-url>
cd PollAndVoting
npm install
```

### Bước 2: Thiết lập Supabase

1. Tạo project mới tại [supabase.com](https://supabase.com)
2. Sao chép **Project URL** và **Anon Key** từ Settings → API
3. Tạo file `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

4. Chạy database migrations:

```bash
npx supabase db push
```

5. Bật Realtime cho bảng `votes`:
   - Supabase Dashboard → Database → Replication
   - Bật replication cho bảng `votes`

### Bước 3: Chạy development server

```bash
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000)

### Các lệnh thường dùng

| Lệnh | Mô tả |
|-------|-------|
| `npm run dev` | Chạy server phát triển |
| `npm run build` | Build production |
| `npm run start` | Chạy production server |
| `npm run lint` | Kiểm tra linting |
| `npm run type-check` | Kiểm tra TypeScript types |
| `npm run test` | Chạy unit & integration tests (Vitest) |
| `npm run test:watch` | Chạy tests ở chế độ watch |
| `npm run test:e2e` | Chạy E2E tests (Playwright) |
| `npm run test:e2e:ui` | Chạy E2E tests với UI |

---

## 11. Kiểm thử (Testing)

### Cấu trúc test

```
tests/
├── unit/                          # Test đơn vị
│   └── validations-poll.test.ts   # Test Zod validation schemas
├── integration/                   # Test tích hợp
│   └── realtime-votes.test.ts     # Test realtime vote updates
├── contract/                      # Test hợp đồng API
│   ├── auth-callback.test.ts
│   ├── polls-create.test.ts
│   ├── polls-detail.test.ts
│   ├── polls-invite.test.ts
│   ├── polls-list.test.ts
│   ├── polls-participated.test.ts
│   ├── polls-update.test.ts
│   └── polls-vote.test.ts
└── e2e/                           # Test end-to-end
    ├── auth-login.spec.ts
    ├── auth-signup.spec.ts
    ├── my-polls.spec.ts
    ├── participated.spec.ts
    ├── poll-edit.spec.ts
    ├── poll-results.spec.ts
    └── poll-share.spec.ts
```

### Loại test

| Loại | Công cụ | Mô tả |
|------|---------|-------|
| **Unit** | Vitest | Test các hàm tiện ích, validation schema |
| **Integration** | Vitest | Test tương tác giữa các module (realtime hooks) |
| **Contract** | Vitest | Test API endpoints đúng theo spec (request/response format) |
| **E2E** | Playwright | Test toàn bộ luồng người dùng trên trình duyệt |

### Chạy test

```bash
# Tất cả unit + integration + contract tests
npm run test

# Chỉ E2E (cần dev server đang chạy)
npm run test:e2e
```

---

## 12. Triển khai (Deployment)

### Vercel (Khuyến nghị)

```bash
npx vercel
```

Cấu hình trong `vercel.json` đã được thiết lập sẵn.

### Cloudflare Workers

```bash
npx @cloudflare/next-on-pages
npx wrangler pages deploy .vercel/output/static
```

### Biến môi trường cần thiết

| Biến | Mô tả |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL của Supabase project |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key của Supabase project |

---

## 13. Yêu cầu chức năng chi tiết

### Xác thực

| Mã | Yêu cầu |
|----|----------|
| FR-001 | Hệ thống PHẢI cho phép đăng ký bằng email hợp lệ và mật khẩu |
| FR-002 | Hệ thống PHẢI gửi email xác nhận khi đăng ký (tài khoản dùng được ngay nhưng đánh dấu chưa xác thực) |
| FR-003 | Hệ thống PHẢI cho phép đăng nhập bằng email và mật khẩu |
| FR-004 | Hệ thống PHẢI duy trì phiên đăng nhập và cung cấp chức năng đăng xuất |
| FR-005 | Hệ thống PHẢI yêu cầu mật khẩu tối thiểu 8 ký tự, ít nhất 1 chữ cái và 1 số |

### Tạo Poll

| Mã | Yêu cầu |
|----|----------|
| FR-006 | Người dùng đã xác thực PHẢI tạo được poll với câu hỏi (text), ít nhất 2 lựa chọn, và deadline |
| FR-007 | Hệ thống PHẢI tạo link chia sẻ duy nhất, khó đoán cho mỗi poll |
| FR-008 | Hệ thống PHẢI giới hạn tối đa 20 lựa chọn cho mỗi poll |
| FR-009 | Hệ thống PHẢI kiểm tra deadline phải trong tương lai khi tạo |

### Chỉnh sửa Poll

| Mã | Yêu cầu |
|----|----------|
| FR-010 | Chủ poll PHẢI sửa được câu hỏi, lựa chọn, deadline khi chưa có phiếu nào |
| FR-011 | Hệ thống PHẢI chặn chỉnh sửa khi đã có ít nhất 1 phiếu |
| FR-012 | Chỉnh sửa poll KHÔNG ĐƯỢC thay đổi link chia sẻ |

### Bỏ phiếu

| Mã | Yêu cầu |
|----|----------|
| FR-013 | Người mở link chia sẻ hợp lệ PHẢI thấy câu hỏi và lựa chọn |
| FR-014 | Người dùng đã xác thực chỉ PHẢI bỏ phiếu đúng 1 lần cho mỗi poll |
| FR-015 | Hệ thống PHẢI từ chối phiếu trùng với thông báo lỗi rõ ràng |
| FR-016 | Hệ thống PHẢI từ chối phiếu gửi sau deadline |
| FR-017 | Hệ thống PHẢI đảm bảo ràng buộc 1 phiếu/người ngay cả khi gửi đồng thời |

### Trang chủ & Điều hướng

| Mã | Yêu cầu |
|----|----------|
| FR-018 | Trang chủ PHẢI hiển thị 2 tab: "My Polls" và "Participated" |
| FR-019 | Tab "My Polls" PHẢI hiển thị câu hỏi, deadline, trạng thái, số người tham gia |
| FR-020 | Tab "My Polls" PHẢI có nút "Tạo Poll" |
| FR-021 | Tab "Participated" PHẢI hiển thị câu hỏi, deadline, trạng thái |
| FR-022 | Poll đang hoạt động trong tab "Participated" PHẢI KHÔNG nhấn được |
| FR-023 | Poll đã đóng trong tab "Participated" PHẢI nhấn được để xem kết quả |

### Kết quả

| Mã | Yêu cầu |
|----|----------|
| FR-024 | Chủ poll PHẢI thấy kết quả realtime cho poll đang hoạt động |
| FR-025 | Người bỏ phiếu PHẢI xem được kết quả cuối cùng của poll đã đóng |
| FR-026 | Cập nhật kết quả realtime PHẢI tự động hiển thị mà KHÔNG cần tải lại trang |
| FR-027 | Chủ poll PHẢI cấu hình được hiển thị kết quả: `live` hoặc `hidden` |

### Deadline

| Mã | Yêu cầu |
|----|----------|
| FR-028 | Hệ thống PHẢI kiểm tra deadline ở server; countdown phía client chỉ mang tính thông tin |
| FR-029 | Hệ thống PHẢI tự động chuyển trạng thái poll từ "active" → "closed" khi hết hạn |

---

## 14. Tiêu chí thành công

| Mã | Tiêu chí | Chỉ số |
|----|----------|--------|
| SC-001 | Đăng ký và đăng nhập nhanh | Hoàn thành trong vòng 1 phút |
| SC-002 | Tạo poll nhanh | Tạo poll 4 lựa chọn + deadline trong dưới 2 phút |
| SC-003 | Bỏ phiếu nhanh | Mở link → xem poll → gửi phiếu trong dưới 30 giây |
| SC-004 | Realtime nhanh | Kết quả cập nhật trong vòng 3 giây khi có phiếu mới |
| SC-005 | Chịu tải tốt | Hỗ trợ ít nhất 500 người vote đồng thời trên 1 poll |
| SC-006 | Dễ sử dụng | 95% người dùng tạo poll thành công lần đầu tiên |
| SC-007 | Toàn vẹn dữ liệu | Không có phiếu trùng nào được ghi nhận |
| SC-008 | Deadline chính xác | 100% phiếu sau deadline bị từ chối |

---

## 15. Các trường hợp biên (Edge Cases)

| Tình huống | Xử lý |
|------------|--------|
| Deadline hết hạn khi đang bỏ phiếu | Phiếu bị từ chối với thông báo "Poll đã đóng" |
| Hai người gửi phiếu cùng lúc | Cả hai được xử lý atomic; UNIQUE constraint ngăn trùng |
| Chủ poll xóa tài khoản | Poll vẫn truy cập được cho người có link; đánh dấu "owner inactive" |
| Chủ poll mở link chia sẻ của chính mình | Chuyển hướng sang trang kết quả (owner view) |
| Tạo poll quá 20 lựa chọn | Lỗi validation — giới hạn tối đa 20 |
| Deadline dưới 5 phút | Chấp nhận nhưng cảnh báo poll sẽ đóng rất sớm |
| Mất kết nối khi xem kết quả realtime | Kết nối lại tự động → đồng bộ trạng thái mới nhất qua API |

---

## 16. Giả định & Giới hạn

### Giả định

- Người dùng sử dụng trình duyệt hiện đại với JavaScript được bật
- Dịch vụ email sử dụng dịch vụ tích hợp của Supabase
- Thiết kế responsive cho di động, nhưng không có ứng dụng mobile native
- "Poll" và "Vote" được coi là đồng nghĩa trong ứng dụng
- Kết quả luôn hiển thị cho chủ poll; cấu hình visibility chỉ áp dụng cho người tham gia

### Ngoài phạm vi (v1)

- Đăng nhập OAuth/SSO (Google, GitHub, v.v.)
- Bảng quản trị (Admin panel)
- Hệ thống kiểm duyệt nội dung
- Ứng dụng mobile native
- Giới hạn số poll tối đa cho mỗi người dùng
- Tùy chỉnh giao diện poll (theme, logo)

### Hiệu năng

- Truy vấn kết quả poll: < 200ms p95 cho poll có tới 10,000 phiếu
- Hỗ trợ 500 người vote đồng thời trên cùng 1 poll
- Edge runtime compatible (chỉ sử dụng Web Standard APIs)
