<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('mentoria2_tenant_settings') && ! Schema::hasColumn('mentoria2_tenant_settings', 'login_page_config')) {
            Schema::table('mentoria2_tenant_settings', function (Blueprint $table): void {
                $table->json('login_page_config')->nullable();
            });
        }
    }

    public function down(): void
    {
        // Preserve tenant login customizations on rollback.
    }
};
