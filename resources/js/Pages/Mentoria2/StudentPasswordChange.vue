<script setup>
import { computed } from 'vue';
import { Head, useForm } from '@inertiajs/vue3';

const props = defineProps({
    tenant: { type: Number, required: true },
    loginPage: { type: Object, required: true },
});

const form = useForm({ password: '', password_confirmation: '' });
const title = computed(() => props.loginPage.title || 'Acesse sua mentoria');
const backgroundStyle = computed(() => ({
    backgroundColor: props.loginPage.background_color || '#0B0B0C',
    backgroundImage: props.loginPage.background_image ? `url("${props.loginPage.background_image}")` : undefined,
    '--login-primary': props.loginPage.primary_color || '#D7192A',
}));

function submit() {
    form.post(`/mentoria2-estudos/${props.tenant}/trocar-senha`, { preserveScroll: true });
}
</script>

<template>
    <Head><title>Crie sua senha</title></Head>
    <main class="relative flex min-h-screen items-center justify-center overflow-hidden bg-cover bg-center px-4 py-10" :style="backgroundStyle">
        <div v-if="loginPage.background_image" class="absolute inset-0 bg-black" :style="{ opacity: Math.min(100, Math.max(0, Number(loginPage.background_overlay_opacity ?? 50))) / 100 }" />
        <section class="relative z-10 w-full max-w-md rounded-3xl border border-white/10 bg-zinc-950/95 p-8 shadow-2xl sm:p-10">
            <img v-if="loginPage.logo" :src="loginPage.logo" :alt="title" class="mx-auto mb-6 h-12 max-w-[200px] object-contain" />
            <h1 class="text-center text-2xl font-bold text-white">Crie sua senha pessoal</h1>
            <p class="mt-3 text-center text-sm leading-6 text-zinc-400">Para proteger sua conta, escolha uma nova senha antes de continuar seus estudos.</p>
            <form class="mt-8 space-y-5" @submit.prevent="submit">
                <div>
                    <label for="new-password" class="mb-2 block text-sm font-medium text-zinc-200">Nova senha</label>
                    <input id="new-password" v-model="form.password" type="password" autocomplete="new-password" required minlength="8" class="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-white outline-none transition focus:border-[var(--login-primary)] focus:ring-2 focus:ring-[var(--login-primary)]/30" />
                    <p v-if="form.errors.password" class="mt-2 text-sm text-rose-400">{{ form.errors.password }}</p>
                </div>
                <div>
                    <label for="confirm-password" class="mb-2 block text-sm font-medium text-zinc-200">Confirme a nova senha</label>
                    <input id="confirm-password" v-model="form.password_confirmation" type="password" autocomplete="new-password" required class="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-white outline-none transition focus:border-[var(--login-primary)] focus:ring-2 focus:ring-[var(--login-primary)]/30" />
                    <p v-if="form.errors.password_confirmation" class="mt-2 text-sm text-rose-400">{{ form.errors.password_confirmation }}</p>
                </div>
                <button type="submit" :disabled="form.processing" class="w-full rounded-xl px-4 py-3 font-semibold text-white transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60" :style="{ backgroundColor: loginPage.primary_color || '#D7192A' }">
                    {{ form.processing ? 'Salvando…' : 'Salvar nova senha' }}
                </button>
            </form>
        </section>
    </main>
</template>
