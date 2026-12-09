<?php

use App\PluginSdk\Getfy;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Plugins\Mentoria2\Services\AccessService;

return static function (): void {
    Getfy::productTypes()->register('mentoria2', 'mentoria2', [
        'maps_to' => 'link',
        'label' => 'Mentoria2 - Plataforma de estudos',
        'description' => 'Libera o Mentoria2 para o comprador.',
        'available' => true,
        'icon' => 'graduation-cap',
    ]);

    getfy_add_filter('inertia.shared', static function (array $shared, $request): array {
        $path = trim((string) $request->path(), '/');
        if (str_starts_with($path, 'mentoria2-estudos/') || str_starts_with($path, 'mentoria2/students/')) {
            $shared['plugin_ui'] = \App\Plugins\PluginExtensionRegistry::inertiaPayload();
            $shared['pageTitle'] = 'Mentoria2 - Minha preparação';
        }

        return $shared;
    });

    getfy_add_action('order.completed', static function ($order): void {
        if (! Schema::hasTable('mentoria2_products')) {
            return;
        }

        $productId = (string) ($order->product_id ?? '');
        if ($productId === '') {
            return;
        }

        $product = DB::table('products')->where('id', $productId)->first(['id', 'tenant_id', 'checkout_config']);
        if (! $product || ! $product->tenant_id) {
            return;
        }

        $config = is_string($product->checkout_config)
            ? json_decode($product->checkout_config, true)
            : (array) $product->checkout_config;
        $marker = is_array($config) ? ($config['_plugin_product'] ?? null) : null;
        if (! is_array($marker) || ($marker['slug'] ?? null) !== 'mentoria2') {
            return;
        }

        $existing = DB::table('mentoria2_products')->where('product_id', $productId)->first();
        if ($existing) {
            DB::table('mentoria2_products')->where('product_id', $productId)->update([
                'tenant_id' => (int) $product->tenant_id,
                'is_active' => true,
                'updated_at' => now(),
            ]);
        } else {
            DB::table('mentoria2_products')->insert([
                'product_id' => $productId,
                'tenant_id' => (int) $product->tenant_id,
                'is_active' => true,
                'capabilities' => json_encode(AccessService::DEFAULT_CAPABILITIES, JSON_UNESCAPED_UNICODE),
                'settings' => json_encode([], JSON_UNESCAPED_UNICODE),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $config['deliverable_link'] = url('/mentoria2-estudos/'.(int) $product->tenant_id);
        DB::table('products')->where('id', $productId)->update([
            'checkout_config' => json_encode($config, JSON_UNESCAPED_UNICODE),
            'updated_at' => now(),
        ]);
    });

    $courseRoutes = __DIR__.DIRECTORY_SEPARATOR.'routes-course.php';
    if (is_file($courseRoutes)) {
        Route::middleware(['web', 'auth'])
            ->prefix('mentoria2-course')
            ->name('mentoria2.course.')
            ->group($courseRoutes);
    }

    $routes = __DIR__.DIRECTORY_SEPARATOR.'routes-student.php';
    if (is_file($routes)) {
        Route::middleware(['web'])
            ->prefix('mentoria2-estudos')
            ->name('mentoria2.student.')
            ->group(function (): void {
                Route::post('/{tenant}/logout', [\Plugins\Mentoria2\Http\Controllers\StudentLoginController::class, 'logout'])
                    ->whereNumber('tenant')->middleware(['auth', 'role:aluno'])->name('logout');
                Route::get('/{tenant}', [\Plugins\Mentoria2\Http\Controllers\StudentController::class, 'index'])
                    ->whereNumber('tenant')->name('index');
                Route::get('/{tenant}/login', [\Plugins\Mentoria2\Http\Controllers\StudentLoginController::class, 'showLogin'])
                    ->whereNumber('tenant')->name('login');
                Route::get('/{tenant}/trocar-senha', [\Plugins\Mentoria2\Http\Controllers\StudentLoginController::class, 'showPasswordChange'])
                    ->whereNumber('tenant')->middleware(['auth', 'role:aluno'])->name('password.change');
                Route::post('/{tenant}/trocar-senha', [\Plugins\Mentoria2\Http\Controllers\StudentLoginController::class, 'changePassword'])
                    ->whereNumber('tenant')->middleware(['auth', 'role:aluno', 'throttle:platform-login'])->name('password.change.store');
                Route::post('/{tenant}/login', [\Plugins\Mentoria2\Http\Controllers\StudentLoginController::class, 'login'])
                    ->whereNumber('tenant')->middleware('throttle:member-login')->name('login.post');
                Route::get('/{tenant}/access/{user}', [\Plugins\Mentoria2\Http\Controllers\StudentLoginController::class, 'magicAccess'])
                    ->whereNumber('tenant')->whereNumber('user')->middleware(['signed', 'throttle:magic-access'])->name('magic-access');
            });

        Route::middleware(['web', 'auth', 'role:aluno', \Plugins\Mentoria2\Http\Middleware\EnsureStudentPasswordChanged::class])
            ->prefix('mentoria2-estudos')
            ->name('mentoria2.student.')
            ->group($routes);
    }
};
