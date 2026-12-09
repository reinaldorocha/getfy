<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('mentoria2_contests')) {
            return;
        }

        Schema::table('mentoria2_contests', function (Blueprint $table): void {
            if (! Schema::hasColumn('mentoria2_contests', 'onboarding_visible')) {
                $table->boolean('onboarding_visible')->default(true);
            }
            if (! Schema::hasColumn('mentoria2_contests', 'allowed_schedule_mode')) {
                $table->string('allowed_schedule_mode', 32)->default('calendar');
            }
            if (! Schema::hasColumn('mentoria2_contests', 'fixed_days_duration')) {
                $table->unsignedInteger('fixed_days_duration')->nullable();
            }
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('mentoria2_contests')) {
            return;
        }

        Schema::table('mentoria2_contests', function (Blueprint $table): void {
            $columns = [];
            foreach (['onboarding_visible', 'allowed_schedule_mode', 'fixed_days_duration'] as $column) {
                if (Schema::hasColumn('mentoria2_contests', $column)) {
                    $columns[] = $column;
                }
            }
            if ($columns !== []) {
                $table->dropColumn($columns);
            }
        });
    }
};
