<?php

namespace Plugins\Mentoria2\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;
use Plugins\Mentoria2\Services\AccessService;
use Plugins\Mentoria2\Services\StudentInitialPasswordService;
use Illuminate\Validation\Rules\Password;
use Plugins\Mentoria2\Services\StudentHomeBannerService;

class StudentLoginController extends Controller
{
    public function __construct(
        private readonly AccessService $access,
        private readonly StudentHomeBannerService $settings,
        private readonly StudentInitialPasswordService $initialPasswords,
    ) {}

    public function showLogin(Request $request, int $tenant): Response|RedirectResponse
    {
        $expiredDetails = null;
        if (Auth::check() && Auth::user()->isAluno()) {
            if ($this->access->studentHasTenantAccess(Auth::user(), $tenant)) {
                if ($this->initialPasswords->changeRequired($tenant, Auth::user())) {
                    return redirect()->to('/mentoria2-estudos/'.$tenant.'/trocar-senha');
                }
                return redirect()->to('/mentoria2-estudos/'.$tenant);
            }

            $expiredDetails = $this->access->expiredAccessDetails(Auth::user(), $tenant);
            if ($expiredDetails) {
                Auth::logout();
            }
        }

        return Inertia::render('Mentoria2/StudentLogin', [
            'tenant' => $tenant,
            'loginPage' => $this->settings->loginPageForTenant($tenant),
            'invalidLink' => $request->boolean('invalid_link'),
            'accessExpired' => $request->boolean('access_expired') || (bool) $expiredDetails || (bool) $request->session()->get('mentoria_access_expired'),
            'supportUrl' => $expiredDetails['support_url'] ?? $request->session()->get('mentoria_expired_support_url'),
            'supportEmail' => $expiredDetails['support_email'] ?? $request->session()->get('mentoria_expired_support_email'),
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
            $expiredDetails = $user->isAluno() ? $this->access->expiredAccessDetails($user, $tenant) : null;
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            if ($expiredDetails) {
                return redirect()->to('/mentoria2-estudos/'.$tenant.'/login?access_expired=1')
                    ->with('mentoria_access_expired', true)
                    ->with('mentoria_expired_support_url', $expiredDetails['support_url'])
                    ->with('mentoria_expired_support_email', $expiredDetails['support_email']);
            }

            return back()->withErrors(['email' => 'Este usuário não possui acesso ativo a esta mentoria.'])->onlyInput('email');
        }

        $request->session()->regenerate();

        if ($this->initialPasswords->changeRequired($tenant, $user)) {
            return redirect()->to('/mentoria2-estudos/'.$tenant.'/trocar-senha');
        }

        return redirect()->to('/mentoria2-estudos/'.$tenant);
    }

    public function magicAccess(Request $request, int $tenant, int $user): RedirectResponse
    {
        $student = User::query()->find($user);
        if (! $student || ! $student->isAluno() || ! $this->access->studentHasTenantAccess($student, $tenant)) {
            $expiredDetails = $student?->isAluno() ? $this->access->expiredAccessDetails($student, $tenant) : null;
            if ($expiredDetails) {
                return redirect()->to('/mentoria2-estudos/'.$tenant.'/login?access_expired=1')
                    ->with('mentoria_access_expired', true)
                    ->with('mentoria_expired_support_url', $expiredDetails['support_url'])
                    ->with('mentoria_expired_support_email', $expiredDetails['support_email']);
            }

            return redirect()->to('/mentoria2-estudos/'.$tenant.'/login?invalid_link=1');
        }

        Auth::login($student);
        $request->session()->regenerate();

        if ($this->initialPasswords->changeRequired($tenant, $student)) {
            return redirect()->to('/mentoria2-estudos/'.$tenant.'/trocar-senha');
        }

        return redirect()->to('/mentoria2-estudos/'.$tenant);
    }

    public function showPasswordChange(Request $request, int $tenant): Response|RedirectResponse
    {
        $student = $request->user();
        abort_unless($student && $student->isAluno() && $this->access->studentHasTenantAccess($student, $tenant), 403);

        if (! $this->initialPasswords->changeRequired($tenant, $student)) {
            return redirect()->to('/mentoria2-estudos/'.$tenant);
        }

        return Inertia::render('Mentoria2/StudentPasswordChange', [
            'tenant' => $tenant,
            'loginPage' => $this->settings->loginPageForTenant($tenant),
        ]);
    }

    public function changePassword(Request $request, int $tenant): RedirectResponse
    {
        $student = $request->user();
        abort_unless($student && $student->isAluno() && $this->access->studentHasTenantAccess($student, $tenant), 403);

        $data = $request->validate([
            'password' => ['required', 'confirmed', Password::defaults()],
        ], [
            'password.required' => 'Informe sua nova senha.',
            'password.confirmed' => 'A confirmação da senha não confere.',
            'password.min' => 'A senha deve ter pelo menos 8 caracteres.',
        ]);

        $student->forceFill(['password' => Hash::make($data['password'])])->save();
        $this->initialPasswords->completeChange($tenant, $student);

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->to('/mentoria2-estudos/'.$tenant.'/login')->with('status', 'Senha alterada. Entre novamente com sua nova senha.');
    }

    public function logout(Request $request, int $tenant): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->to('/mentoria2-estudos/'.$tenant.'/login');
    }
}
