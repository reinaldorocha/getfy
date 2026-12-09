<script setup>
import { computed } from 'vue';
import { Head, useForm, usePage } from '@inertiajs/vue3';

const props = defineProps({
    tenant: { type: Number, required: true },
    loginPage: { type: Object, required: true },
    invalidLink: { type: Boolean, default: false },
    accessExpired: { type: Boolean, default: false },
    supportUrl: { type: String, default: null },
    supportEmail: { type: String, default: null },
});

const form = useForm({ email: '', password: '', remember: false });
const page = usePage();
const isSplit = computed(() => props.loginPage.template === 'v2');
const title = computed(() => props.loginPage.title || 'Acesse sua mentoria');
const subtitle = computed(() => props.loginPage.subtitle || 'Entre com seu e-mail e senha para continuar seus estudos.');
const forgotPasswordUrl = computed(() => `/esqueci-senha?redirect=${encodeURIComponent(`/mentoria2-estudos/${props.tenant}/login`)}`);
const backgroundStyle = computed(() => ({
    backgroundColor: props.loginPage.background_color || '#0B0B0C',
    backgroundImage: props.loginPage.background_image ? `url("${props.loginPage.background_image}")` : undefined,
    '--login-primary': props.loginPage.primary_color || '#D7192A',
}));

function submit() {
    form.post(`/mentoria2-estudos/${props.tenant}/login`, { preserveScroll: true });
}
</script>

<template>
    <Head>
        <title>{{ title }}</title>
        <meta name="theme-color" :content="loginPage.primary_color || '#D7192A'" />
    </Head>

    <main class="relative flex min-h-screen items-center justify-center overflow-hidden bg-cover bg-center px-4 py-10" :style="backgroundStyle">
        <div
            v-if="loginPage.background_image"
            class="absolute inset-0 bg-black"
            :style="{ opacity: Math.min(100, Math.max(0, Number(loginPage.background_overlay_opacity ?? 50))) / 100 }"
            aria-hidden="true"
        />
        <section
            class="relative z-10 w-full overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/95 shadow-2xl"
            :class="isSplit ? 'max-w-5xl md:grid md:grid-cols-2' : 'max-w-md p-8 sm:p-10'"
        >
            <div v-if="isSplit" class="relative hidden min-h-[560px] flex-col justify-end overflow-hidden bg-zinc-900 p-10 md:flex">
                <div v-if="loginPage.background_image" class="absolute inset-0 bg-cover bg-center opacity-60" :style="{ backgroundImage: `url('${loginPage.background_image}')` }" />
                <div class="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black/5" />
                <img v-if="loginPage.logo" :src="loginPage.logo" :alt="title" class="relative mb-auto h-12 max-w-[200px] object-contain object-left" />
                <div class="relative">
                    <p class="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-white/70">Área do aluno</p>
                    <h1 class="text-4xl font-bold leading-tight text-white">{{ title }}</h1>
                    <p class="mt-4 max-w-sm text-sm leading-6 text-white/75">{{ subtitle }}</p>
                </div>
            </div>

            <div class="p-8 sm:p-10" :class="isSplit ? 'md:flex md:flex-col md:justify-center' : ''">
                <div v-if="isSplit" class="mb-8 text-center md:hidden">
                    <img v-if="loginPage.logo" :src="loginPage.logo" :alt="title" class="mx-auto mb-6 h-12 max-w-[200px] object-contain" />
                    <h2 class="text-2xl font-bold tracking-tight text-white">{{ title }}</h2>
                    <p class="mt-2 text-sm text-zinc-400">{{ subtitle }}</p>
                </div>
                <div class="mb-8 text-center" :class="isSplit ? 'hidden md:block md:text-left' : ''">
                    <img v-if="loginPage.logo && !isSplit" :src="loginPage.logo" :alt="title" class="mx-auto mb-6 h-12 max-w-[200px] object-contain" />
                    <h2 class="text-2xl font-bold tracking-tight text-white">{{ isSplit ? 'Entre na sua conta' : title }}</h2>
                    <p class="mt-2 text-sm text-zinc-400">{{ subtitle }}</p>
                </div>

                <div v-if="invalidLink" class="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200" role="status">
                    Este link expirou ou o acesso à mentoria não está ativo. Entre com sua conta para continuar.
                </div>

                <div v-if="accessExpired" class="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100" role="status">
                    Seu prazo de acesso à Mentoria e aos cursos vinculados terminou. Entre em contato com o suporte para renovar seu acesso.
                    <div v-if="supportUrl || supportEmail" class="mt-2 flex flex-wrap gap-3 font-semibold">
                        <a v-if="supportUrl" :href="supportUrl" target="_blank" rel="noopener noreferrer" class="underline underline-offset-2">Falar com o suporte</a>
                        <a v-if="supportEmail" :href="`mailto:${supportEmail}`" class="underline underline-offset-2">{{ supportEmail }}</a>
                    </div>
                </div>

                <div v-if="page.props.flash?.status" class="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200" role="status">
                    {{ page.props.flash.status }}
                </div>

                <form class="space-y-5" @submit.prevent="submit">
                    <div>
                        <label for="mentoria-email" class="mb-2 block text-sm font-medium text-zinc-200">E-mail</label>
                        <input id="mentoria-email" v-model="form.email" type="email" autocomplete="email" required class="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-white outline-none transition focus:border-[var(--login-primary)] focus:ring-2 focus:ring-[var(--login-primary)]/30" />
                        <p v-if="form.errors.email" class="mt-2 text-sm text-rose-400">{{ form.errors.email }}</p>
                    </div>
                    <div>
                        <label for="mentoria-password" class="mb-2 block text-sm font-medium text-zinc-200">Senha</label>
                        <input id="mentoria-password" v-model="form.password" type="password" autocomplete="current-password" required class="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-white outline-none transition focus:border-[var(--login-primary)] focus:ring-2 focus:ring-[var(--login-primary)]/30" />
                    </div>
                    <label class="flex items-center gap-2 text-sm text-zinc-400">
                        <input v-model="form.remember" type="checkbox" class="rounded border-zinc-600 bg-zinc-900 text-[var(--login-primary)] focus:ring-[var(--login-primary)]" />
                        Manter conectado
                    </label>
                    <button type="submit" :disabled="form.processing" class="w-full rounded-xl px-4 py-3 font-semibold text-white transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60" :style="{ backgroundColor: loginPage.primary_color || '#D7192A' }">
                        {{ form.processing ? 'Entrando…' : 'Entrar na mentoria' }}
                    </button>
                </form>
                <p class="mt-5 text-center">
                    <a :href="forgotPasswordUrl" class="text-sm font-medium text-zinc-300 underline underline-offset-4 hover:text-white">
                        Esqueci minha senha
                    </a>
                </p>
            </div>
        </section>
    </main>
</template>
