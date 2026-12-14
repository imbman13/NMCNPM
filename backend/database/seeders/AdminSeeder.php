<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use RuntimeException;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        $password = env('ADMIN_SEED_PASSWORD');

        if (empty($password)) {
            throw new RuntimeException(
                'Vui lòng cấu hình ADMIN_SEED_PASSWORD trong file .env'
            );
        }

        User::firstOrCreate(
            ['mssv' => 'ADMIN001'],
            [
                'name' => 'Quản trị viên',
                'email' => 'admin@hcmue.edu.vn',
                'password' => $password,
                'role' => 'admin',
                'account_status' => 'active',
            ]
        );
    }
}