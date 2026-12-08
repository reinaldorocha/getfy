<?php

namespace Plugins\Mentoria2\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;
use Plugins\Mentoria2\Services\AccessService;
use Plugins\Mentoria2\Services\StudentHomeBannerService;

class StudentLoginController extends Controller
{
    public function __construct(
        private readonly AccessService $access,
        private readonly StudentHomeBannerService $settings,
    ) {}

    public function showLogin(Request $request, int $tenant): Response|RedirectResponse
    {
        if (Auth::check() && Auth::user()->isAluno() && $this->access->studentHasTenantAccess(Auth::user(), $tenant)) {
            return redirect()->to('/mentoria2-estudos/'.$tenant);
        }

        return Inertia::render('Mentoria2/StudentLogin', [
            'tenant' => $tenant,
            'loginPage' => $this->settings->loginPageForTenant($tenant),
            'invalidLink' => $request->boolean('invalid_link'),
        ]);
    }

    public function login(Request $request, int $tenant): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
            'remember' => ['nullable', 'boolean'],
        ]);

        if (! Auth::attempt([
            'email' => $credentials['email'],
            'password' => $credentials['password'],
        ], $request->boolean('remember'))) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return back()->withErrors(['email' => 'E-mail ou senha inválidos.'])->onlyInput('email');
        }

        $user = Auth::user();
        if (! $user->isAluno() || ! $this->access->studentHasTenantAccess($user, $tenant)) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return back()->withErrors(['email' => 'Este usuário não possui acesso ativo a esta mentoria.'])->onlyInput('email');
        }

        $request->session()->regenerate();

        return redirect()->to('/mentoria2-estudos/'.$tenant);
    }

    public function magicAccess(Request $request, int $tenant, int $user): RedirectResponse
    {
        $student = User::query()->find($user);
        if (! $student || ! $student->isAluno() || ! $this->access->studentHasTenantAccess($student, $tenant)) {
            return redirect()->to('/mentoria2-estudos/'.$tenant.'/login?invalid_link=1');
        }

        Auth::login($student);
        $request->session()->regenerate();

        return redirect()->to('/mentoria2-estudos/'.$tenant);
    }
}
