<?php

declare(strict_types=1);

namespace Plugins\Mentoria2\Services;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class MentorAnnouncementService
{
    public function forMentor(int $tenantId): array
    {
        return DB::table('mentoria2_announcements')
            ->where('tenant_id', $tenantId)
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (object $row): array => $this->format($row))
            ->all();
    }

    public function forStudent(int $tenantId, int $studentId): array
    {
        return DB::table('mentoria2_announcements as a')
            ->where('a.tenant_id', $tenantId)
            ->where(function ($query) use ($tenantId, $studentId): void {
                $query->where('a.target_type', 'all')
                    ->orWhere(function ($target) use ($studentId): void {
                        $target->where('a.target_type', 'student')->where('a.target_id', (string) $studentId);
                    })
                    ->orWhere(function ($target) use ($tenantId, $studentId): void {
                        $target->where('a.target_type', 'contest')->whereExists(function ($assigned) use ($tenantId, $studentId): void {
                            $assigned->selectRaw('1')->from('mentoria2_student_contests as sc')
                                ->whereColumn('sc.contest_id', 'a.target_id')
                                ->where('sc.tenant_id', $tenantId)
                                ->where('sc.student_id', $studentId)
                                ->where('sc.is_active', true);
                        });
                    });
            })
            ->orderByDesc('a.created_at')
            ->get(['a.id', 'a.title', 'a.content', 'a.target_type', 'a.target_id', 'a.target_label', 'a.priority', 'a.mentor_name', 'a.created_at'])
            ->map(fn (object $row): array => $this->format($row))
            ->all();
    }

    public function create(int $tenantId, User $mentor, array $data, AccessService $access): array
    {
        $targetType = $data['target_type'];
        $targetId = $data['target_id'] ?? null;
        $targetLabel = 'Todos os alunos';

        if ($targetType === 'contest') {
            $contest = DB::table('mentoria2_contests')->where('tenant_id', $tenantId)->where('id', $targetId)->where('is_active', true)->first();
            abort_unless($contest, 404);
            $targetLabel = $contest->name;
        } elseif ($targetType === 'student') {
            $student = $access->assertStudentInTenant($mentor, (int) $targetId);
            $targetLabel = $student->name;
        }

        $now = now();
        $row = [
            'id' => (string) Str::uuid(),
            'tenant_id' => $tenantId,
            'mentor_id' => $mentor->id,
            'title' => $data['title'],
            'content' => $data['content'],
            'target_type' => $targetType,
            'target_id' => $targetId,
            'target_label' => $targetLabel,
            'priority' => $data['priority'] ?? 'normal',
            'mentor_name' => $mentor->name,
            'created_at' => $now,
            'updated_at' => $now,
        ];

        DB::table('mentoria2_announcements')->insert($row);

        return $this->format((object) $row);
    }

    public function delete(int $tenantId, string $announcementId): int
    {
        return DB::table('mentoria2_announcements')
            ->where('tenant_id', $tenantId)
            ->where('id', $announcementId)
            ->delete();
    }

    private function format(object $row): array
    {
        return [
            'id' => (string) $row->id,
            'title' => $row->title,
            'content' => $row->content,
            'target_type' => $row->target_type,
            'target_id' => $row->target_id,
            'target_label' => $row->target_label,
            'priority' => $row->priority,
            'mentor_name' => $row->mentor_name,
            'created_at' => $row->created_at,
        ];
    }
}
