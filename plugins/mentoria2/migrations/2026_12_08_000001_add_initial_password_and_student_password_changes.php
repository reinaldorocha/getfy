<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('mentoria2_tenant_settings') && ! Schema::hasColumn('mentoria2_tenant_settings', 'initial_password_encrypted')) {
            Schema::table('mentoria2_tenant_settings', function (Blueprint $table): void {
                $table->text('initial_password_encrypted')->nullable();
            });
        }

        if (! Schema::hasTable('mentoria2_student_password_changes')) {
            Schema::create('mentoria2_student_password_changes', function (Blueprint $table): void {
                $table->id();
                $table->unsignedBigInteger('tenant_id');
                $table->unsignedBigInteger('user_id');
                $table->timestamps();
                $table->unique(['tenant_id', 'user_id']);
                $table->index('user_id');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('mentoria2_student_password_changes');
        if (Schema::hasTable('mentoria2_tenant_settings') && Schema::hasColumn('mentoria2_tenant_settings', 'initial_password_encrypted')) {
            Schema::table('mentoria2_tenant_settings', function (Blueprint $table): void {
                $table->dropColumn('initial_password_encrypted');
            });
        }
    }
};
