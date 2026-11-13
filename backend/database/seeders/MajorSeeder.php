<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Major;

class MajorSeeder extends Seeder
{
    public function run(): void
    {
        $majors = [
            ['7140101', 'Giáo dục học'],
            ['7140103', 'Công nghệ giáo dục'],
            ['7140114', 'Quản lý giáo dục'],
            ['7140201', 'Giáo dục mầm non'],
            ['7140202', 'Giáo dục Tiểu học'],
            ['7140203', 'Giáo dục Đặc biệt'],
            ['7140204', 'Giáo dục Công dân'],
            ['7140205', 'Giáo dục Chính trị'],
            ['7140206', 'Giáo dục Thể chất'],
            ['7140208', 'Giáo dục Quốc phòng - An ninh'],
            ['7140209', 'Sư phạm Toán học'],
            ['7140210', 'Sư phạm Tin học'],
            ['7140211', 'Sư phạm Vật lý'],
            ['7140212', 'Sư phạm Hoá học'],
            ['7140213', 'Sư phạm Sinh học'],
            ['7140217', 'Sư phạm Ngữ văn'],
            ['7140218', 'Sư phạm Lịch sử'],
            ['7140219', 'Sư phạm Địa lý'],
            ['7140231', 'Sư phạm Tiếng Anh'],
            ['7140232', 'Sư phạm Tiếng Nga'],
            ['7140233', 'Sư phạm Tiếng Pháp'],
            ['7140234', 'Sư phạm Tiếng Trung Quốc'],
            ['7140246', 'Sư phạm công nghệ'],
            ['7140247', 'Sư phạm khoa học tự nhiên'],
            ['7140249', 'Sư phạm Lịch sử - Địa lý'],
            ['7220101', 'Tiếng Việt và văn hóa Việt Nam'],
            ['7220201', 'Ngôn ngữ Anh'],
            ['7220202', 'Ngôn ngữ Nga'],
            ['7220203', 'Ngôn ngữ Pháp'],
            ['7220204', 'Ngôn ngữ Trung Quốc'],
            ['7220209', 'Ngôn ngữ Nhật'],
            ['7220210', 'Ngôn ngữ Hàn Quốc'],
            ['7229030', 'Văn học'],
            ['7310201', 'Chính trị học'],
            ['7310401', 'Tâm lý học'],
            ['7310403', 'Tâm lý học giáo dục'],
            ['7310501', 'Địa lý học'],
            ['7310601', 'Quốc tế học'],
            ['7310630', 'Việt Nam học'],
            ['7420203', 'Sinh học ứng dụng'],
            ['7440102', 'Vật lý học'],
            ['7440112', 'Hoá học'],
            ['7460112', 'Toán ứng dụng'],
            ['7480201', 'Công nghệ thông tin'],
            ['7760101', 'Công tác xã hội'],
            ['7760103', 'Hỗ trợ giáo dục người khuyết tật'],
            ['7810101', 'Du lịch'],
        ];

        foreach ($majors as $major) {
           Major::firstOrCreate(
                ['major_code' => $major[0]],
                [
                'major_name' => $major[1],
                'description' => null,
                ]
            );
        }
    }
}
