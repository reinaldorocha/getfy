<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('mentoria2_preferences') || ! Schema::hasTable('mentoria2_contests')) {
            return;
        }

        DB::table('mentoria2_preferences')->where('tour_completed', true)->orderBy('id')->chunk(100, function ($preferences): void {
            foreach ($preferences as $preference) {
                $settings = json_decode((string) ($preference->settings ?? ''), true);
                if (! is_array($settings)) {
                    $settings = [];
                }

                $contestIds = array_map('strval', is_array($settings['onboarded_contest_ids'] ?? null) ? $settings['onboarded_contest_ids'] : []);
                if (Schema::hasTable('mentoria2_student_contests')) {
                    $contestIds = array_merge($contestIds, DB::table('mentoria2_student_contests')
                        ->where('tenant_id', $preference->tenant_id)
                        ->where('student_id', $preference->student_id)
                        ->where('is_active', true)
                        ->pluck('contest_id')->map(fn ($id) => (string) $id)->all());
                }
                if (! empty($settings['active_contest_id'])) {
                    $contestIds[] = (string) $settings['active_contest_id'];
                }
                if (Schema::hasTable('mentoria2_schedules')) {
                    $contestIds = array_merge($contestIds, DB::table('mentoria2_schedules')
                        ->where('tenant_id', $preference->tenant_id)
                        ->where('student_id', $preference->student_id)
                        ->whereNotNull('contest_id')
                        ->pluck('contest_id')->map(fn ($id) => (string) $id)->all());
                }

                if (Schema::hasTable('product_user') && Schema::hasTable('mentoria2_products')) {
                    $productSettings = DB::table('product_user')
                        ->join('mentoria2_products', 'mentoria2_products.product_id', '=', 'product_user.product_id')
                        ->where('product_user.user_id', $preference->student_id)
                        ->where('mentoria2_products.tenant_id', $preference->tenant_id)
                        ->where('mentoria2_products.is_active', true)
                        ->pluck('mentoria2_products.settings');
                    foreach ($productSettings as $productSetting) {
                        $productSetting = is_array($productSetting) ? $productSetting : json_decode((string) $productSetting, true);
                        $productContestIds = is_array($productSetting['contest_ids'] ?? null) ? $productSetting['contest_ids'] : [];
                        $contestIds = array_merge($contestIds, array_map('strval', $productContestIds));
                    }
                }

                $settings['onboarded_contest_ids'] = array_values(array_unique($contestIds));
                DB::table('mentoria2_preferences')->where('id', $preference->id)->update([
                    'settings' => json_encode($settings, JSON_UNESCAPED_UNICODE),
                    'updated_at' => now(),
                ]);
            }
        });
    }

    public function down(): void
    {
        // Keep the per-contest onboarding history on rollback to avoid re-prompting students.
    }
};
