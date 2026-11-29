<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('mentoria2_question_bank') && ! Schema::hasColumn('mentoria2_question_bank', 'subtopic')) {
            Schema::table('mentoria2_question_bank', function (Blueprint $table): void {
                $table->string('subtopic', 190)->nullable()->after('topic');
                $table->index(['tenant_id', 'subject', 'topic', 'subtopic'], 'm2_qbank_hierarchy_idx');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('mentoria2_question_bank') && Schema::hasColumn('mentoria2_question_bank', 'subtopic')) {
            Schema::table('mentoria2_question_bank', function (Blueprint $table): void {
                $table->dropIndex('m2_qbank_hierarchy_idx');
                $table->dropColumn('subtopic');
            });
        }
    }
};
