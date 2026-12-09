<?php

namespace Plugins\Mentoria2\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Plugins\Mentoria2\Services\StudentInitialPasswordService;
use Symfony\Component\HttpFoundation\Response;

class EnsureStudentPasswordChanged
{
    public function __construct(private readonly StudentInitialPasswordService $initialPasswords) {}

    public function handle(Request $request, Closure $next): Response
    {
        $tenant = (int) $request->route('tenant');
        $student = $request->user();

        if ($tenant > 0 && $student && $this->initialPasswords->changeRequired($tenant, $student)) {
            return redirect()->to('/mentoria2-estudos/'.$tenant.'/trocar-senha');
        }

        return $next($request);
    }
}
