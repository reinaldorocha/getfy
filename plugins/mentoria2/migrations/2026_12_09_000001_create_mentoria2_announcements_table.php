<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('mentoria2_announcements')) {
            return;
        }

        Schema::create('mentoria2_announcements', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->unsignedBigInteger('tenant_id')->index();
            $table->unsignedBigInteger('mentor_id')->nullable()->index();
            $table->string('title', 180);
            $table->text('content');
            $table->string('target_type', 20)->default('all');
            $table->string('target_id')->nullable();
            $table->string('target_label')->nullable();
            $table->string('priority', 20)->default('normal');
            $table->string('mentor_name')->nullable();
            $table->timestamps();
            $table->index(['tenant_id', 'target_type', 'target_id'], 'm2_announcement_audience_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mentoria2_announcements');
    }
};
