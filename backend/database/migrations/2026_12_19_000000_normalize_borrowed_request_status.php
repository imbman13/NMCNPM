<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('borrow_requests')
            ->where('status', 'approved')
            ->update(['status' => 'borrowed']);
    }

    public function down(): void
    {
        DB::table('borrow_requests')
            ->where('status', 'borrowed')
            ->update(['status' => 'approved']);
    }
};
