<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use App\Services\UserProductAccessService;
use Symfony\Component\HttpFoundation\Response;

class EnsureMemberAreaAccess
{
    /**
     * Require auth and that the user has access to the member area product.
     *
     * @param  \Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user()) {
            $accessType = $request->attributes->get('member_area_access_type');
            if (in_array($accessType, ['subdomain', 'custom'], true)) {
                return redirect()->to('/login')->with('error', 'Faça login para acessar a área de membros.');
            }

            $slug = $request->route('slug') ?? $request->attributes->get('member_area_slug');
            if ($slug) {
                return redirect()->route('member-area.login', ['slug' => $slug])
                    ->with('error', 'Faça login para acessar a área de membros.');
            }

            return redirect()->route('login')->with('error', 'Faça login para acessar.');
        }

        $product = $request->route('product') ?? $request->attributes->get('member_area_product');
        if (! $product) {
            abort(404, 'Área de membros não encontrada.');
        }

        if (! $product->hasMemberAreaAccess($request->user())) {
            $expiredGrant = app(UserProductAccessService::class)
                ->expiredMentoriaCourseGrantDetails($request->user(), $product);
            if ($expiredGrant) {
                $contact = $expiredGrant['support_url'] ?: $expiredGrant['support_email'];
                $message = 'Seu prazo de acesso a este curso, liberado pela Mentoria, terminou. Entre em contato com o suporte para renovar.';
                if ($contact) {
                    $message .= ' Suporte: '.$contact;
                }
                abort(403, $message);
            }

            return redirect()->route('checkout.show', ['slug' => $product->checkout_slug])
                ->with('error', 'Você não tem acesso a esta área. Adquira o produto para continuar.');
        }

        return $next($request);
    }
}
