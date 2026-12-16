# HCMUE EduExchange

Ứng dụng quản lý và chia sẻ tài liệu học tập dành cho cộng đồng HCMUE. Dự án gồm Laravel API và React frontend.

## Yêu cầu

- Git
- PHP 8.3 trở lên và Composer
- Node.js (phiên bản tương thích với Vite 8) và npm
- MySQL 8 trở lên (hoặc MariaDB tương thích)

Đảm bảo PHP, Composer, Node.js, npm và MySQL có thể chạy từ Terminal/PowerShell. MySQL phải đang hoạt động trước khi chạy migration.

## Tải mã nguồn

```powershell
git clone https://github.com/imbman13/NMCNPM.git
cd NMCNPM
```

Cấu trúc cần dùng:

```text
NMCNPM/
├── backend/       # Laravel API
│   └── backend/   # Thư mục ứng dụng Laravel
└── frontend/      # React + Vite
```

## Cài đặt backend

Mở Terminal/PowerShell tại thư mục gốc repo, sau đó chạy:

```powershell
cd backend/backend
composer install
Copy-Item .env.example .env
```

Tạo cơ sở dữ liệu MySQL rỗng (ví dụ tên `hcmue_edu_exchange`) bằng MySQL Workbench hoặc chạy lệnh SQL:

```sql
CREATE DATABASE hcmue_edu_exchange
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

Mở `backend/backend/.env` và cấu hình các giá trị sau cho MySQL đang chạy trên máy. Đặt `ADMIN_SEED_PASSWORD` thành mật khẩu quản trị riêng, không dùng mật khẩu ví dụ:

```env
APP_NAME="HCMUE EduExchange"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=hcmue_edu_exchange
DB_USERNAME=root
DB_PASSWORD=

ADMIN_SEED_PASSWORD=thay-bang-mat-khau-quan-tri-cua-ban
```

Thay thông tin DB theo cấu hình MySQL của bạn. Không chia sẻ hoặc commit file `.env`.

Sau đó chạy:

```powershell
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
```

Seeder tạo tài khoản quản trị ban đầu với mã đăng nhập `ADMIN001` và mật khẩu đã đặt tại `ADMIN_SEED_PASSWORD` trong `.env`. Giữ mật khẩu này riêng tư.

Khởi động API trong cửa sổ Terminal này:

```powershell
php artisan serve --host=127.0.0.1 --port=8000
```

API mặc định chạy tại `http://127.0.0.1:8000`.

## Cài đặt frontend

Mở một cửa sổ Terminal/PowerShell mới tại thư mục gốc repo:

```powershell
cd frontend
npm ci
npm run dev
```

Mở `http://localhost:5173` trên trình duyệt. Frontend gửi yêu cầu tới API qua đường dẫn cùng nguồn `/api`; Vite chuyển tiếp các yêu cầu này đến Laravel tại `http://127.0.0.1:8000`. Giữ cả hai cửa sổ backend và frontend mở trong khi sử dụng.

## Lỗi thường gặp

- **Không kết nối được MySQL:** kiểm tra dịch vụ MySQL đang chạy và các giá trị `DB_*` trong `backend/backend/.env`.
- **Thiếu PHP extension hoặc Composer package:** kiểm tra phiên bản PHP và cài các extension Laravel yêu cầu, sau đó chạy lại `composer install`.
- **Thiếu package frontend:** tại thư mục `frontend`, chạy lại `npm ci`.
- **Đổi cấu hình `.env` nhưng ứng dụng vẫn dùng cấu hình cũ:** tại `backend/backend`, chạy `php artisan optimize:clear` rồi khởi động lại backend.
- **Cổng 8000 hoặc 5173 đang được sử dụng:** dừng ứng dụng đang chiếm cổng hoặc chọn cổng khác; nếu đổi cổng backend, cập nhật URL API trong `frontend/src/api/axios.js`.

## Truy cập từ Internet (không bắt buộc)

Để chia sẻ bản chạy thử, khởi động backend và frontend trước, sau đó cài `cloudflared` và mở tunnel tới frontend:

```powershell
cloudflared tunnel --url http://127.0.0.1:5173
```

Vite phục vụ giao diện và chuyển tiếp các đường dẫn `/api` và `/storage` đến Laravel, vì vậy người truy cập dùng cùng một URL tunnel. Quick Tunnel cấp URL tạm thời và có thể thay đổi hoặc ngừng hoạt động khi chạy lại; máy tính, MySQL và các tiến trình ứng dụng phải luôn hoạt động. Không dùng Quick Tunnel thay cho triển khai production.