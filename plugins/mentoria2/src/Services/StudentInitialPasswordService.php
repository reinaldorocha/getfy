<?php

namespace Plugins\Mentoria2\Services;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class StudentInitialPasswordService
{
    public function configured(int $tenantId): bool
    {
        return $this->storedPassword($tenantId) !== null;
    }

    public function passwordForTenant(int $tenantId): ?string
    {
        $encrypted = $this->storedPassword($tenantId);
        if ($encrypted === null) {
            return null;
        }

        try {
            $password = decrypt($encrypted);
            return is_string($password) && $password !== '' ? $password : null;
        } catch (\Throwable) {
            return null;
        }
    }

    public function setPassword(int $tenantId, ?string $password): void
    {
        if (! Schema::hasTable('mentoria2_tenant_settings') || ! Schema::hasColumn('mentoria2_tenant_settings', 'initial_password_encrypted')) {
            return;
        }

        DB::table('mentoria2_tenant_settings')->updateOrInsert(
            ['tenant_id' => $tenantId],
            [
                'initial_password_encrypted' => $password === null || $password === '' ? null : encrypt($password),
                'created_at' => now(),
                'updated_at' => now(),
            ],
        );
    }

    public function requireChange(int $tenantId, User $student): void
    {
        if (! Schema::hasTable('mentoria2_student_password_changes')) {
            return;
        }

        DB::table('mentoria2_student_password_changes')->updateOrInsert(
            ['tenant_id' => $tenantId, 'user_id' => $student->id],
            ['created_at' => now(), 'updated_at' => now()],
        );
    }

    public function changeRequired(int $tenantId, User|int $student): bool
    {
        if (! Schema::hasTable('mentoria2_student_password_changes')) {
            return false;
        }

        $studentId = $student instanceof User ? $student->id : $student;
        return DB::table('mentoria2_student_password_changes')
            ->where('tenant_id', $tenantId)
            ->where('user_id', $studentId)
            ->exists();
    }

    public function completeChange(int $tenantId, User $student): void
    {
        if (Schema::hasTable('mentoria2_student_password_changes')) {
            DB::table('mentoria2_student_password_changes')
                ->where('tenant_id', $tenantId)
                ->where('user_id', $student->id)
                ->delete();
        }
    }

    private function storedPassword(int $tenantId): ?string
    {
        if (! Schema::hasTable('mentoria2_tenant_settings') || ! Schema::hasColumn('mentoria2_tenant_settings', 'initial_password_encrypted')) {
            return null;
        }

        $value = DB::table('mentoria2_tenant_settings')->where('tenant_id', $tenantId)->value('initial_password_encrypted');
        return is_string($value) && $value !== '' ? $value : null;
    }
}
