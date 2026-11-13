
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('mssv')->nullable()->unique();
            $table->string('role')->default('student');
            $table->date('date_of_birth')->nullable();
            $table->string('school_name')->nullable();
            $table->string('major_name')->nullable();
            $table->string('phone', 20)->nullable();
            $table->string('account_status')->default('active');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['mssv']);

            $table->dropColumn([
                'mssv',
                'role',
                'date_of_birth',
                'school_name',
                'major_name',
                'phone',
                'account_status'
            ]);
        });
    }
};
