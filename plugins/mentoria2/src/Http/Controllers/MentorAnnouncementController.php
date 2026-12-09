<?php

declare(strict_types=1);

namespace Plugins\Mentoria2\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Plugins\Mentoria2\Services\AccessService;
use Plugins\Mentoria2\Services\MentorAnnouncementService;

class MentorAnnouncementController extends Controller
{
    public function __construct(
        private readonly AccessService $access,
        private readonly MentorAnnouncementService $announcements,
    ) {}

    public function store(Request $request): JsonResponse
    {
        $actor = $request->user();
        $tenantId = $this->access->tenantId($actor);
        $data = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'content' => ['required', 'string', 'max:10000'],
            'target_type' => ['required', 'in:all,contest,student'],
            'target_id' => ['nullable', 'string', 'required_if:target_type,contest,student'],
            'priority' => ['nullable', 'in:normal,important,urgent'],
        ]);

        $announcement = $this->announcements->create($tenantId, $actor, $data, $this->access);

        return response()->json(['announcement' => $announcement], 201);
    }

    public function destroy(Request $request, string $announcement): JsonResponse
    {
        $tenantId = $this->access->tenantId($request->user());
        $deleted = $this->announcements->delete($tenantId, $announcement);

        abort_if($deleted === 0, 404);

        return response()->json(['ok' => true]);
    }
}
