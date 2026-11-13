<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Subject;

class SubjectSeeder extends Seeder
{
    public function run(): void
    {
        $subjects = [
            ['COMP101', 'Lập trình cơ bản'],
            ['COMP102', 'Cấu trúc dữ liệu'],
            ['COMP103', 'Cơ sở dữ liệu'],
            ['COMP104', 'Lập trình hướng đối tượng'],
            ['COMP105', 'Mạng máy tính'],
            ['COMP106', 'Công nghệ phần mềm'],
            ['COMP107', 'Trí tuệ nhân tạo'],
            ['COMP108', 'Hệ điều hành'],
        ];

        foreach ($subjects as $subject) {
            Subject::firstOrCreate(
                ['subject_code' => $subject[0]],
                [
                    'subject_name' => $subject[1],
                    'description' => null,
                ]
            );
        }
    }
}
