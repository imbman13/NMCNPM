
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('documents', function (Blueprint $table) {
            $table->id();

            $table->string('document_code')->unique();
            $table->string('title', 50);
            $table->string('author');
            $table->string('resource_type');

            $table->string('file_path')->nullable();
            $table->text('external_url')->nullable();
            $table->string('description', 1000)->nullable();

            $table->timestamp('posted_at')->useCurrent();

            $table->integer('total_quantity')->nullable();
            $table->integer('available_quantity')->nullable();

            $table->boolean('requires_borrow_approval')->default(false);

            $table->string('status')->default('pending');

            $table->foreignId('user_id')
                ->constrained('users')
                ->restrictOnDelete();

            $table->foreignId('approved_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            $table->timestamp('approved_at')->nullable();

            $table->timestamps();

            $table->index('title');
            $table->index('resource_type');
            $table->index('status');
            $table->index('posted_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('documents');
    }
};
