
export function checkAndTriggerPromoModal() {
  if (typeof window === 'undefined') return;
  const banners = window.M2Data?.mentorship?.promotional_banners || [];
  if (!banners.length) return;

  const activeContestId = String(state.contestId || window.M2Data?.contest?.id || window.M2Data?.contests?.[0]?.id || '');
  const activePromo = banners.find(b => {
    if (!b.is_active) return false;
    if (b.target === 'all') return true;
    if (b.target === 'contest' && String(b.contest_id) === activeContestId) return true;
    return false;
  });

  if (activePromo && activePromo.id) {
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem('m2_promo_dismissed_' + activePromo.id) === '1';
    } catch (_) {}

    if (!dismissed) {
      state.activePromoBanner = activePromo;
      state.modal = 'student-promo-modal';
    }
  }
}

/**
 * Mentoria 2.0 - Motor da Aplicação (Arquitetura Modular)
 * Coordenador central que orquestra módulos por domínio:
 * - core: estado reativo, contextos, utilitários, temas e navegação
 * - shell: topbar, sidebar, mini-timer flutuante, chat de IA e modais
 * - routine: rotina de estudos, onboarding, visão de hoje e planejamento
 * - curriculum: edital verticalizado, calculadora cebraspe e radar de editais
 * - study: questões, flashcards, revisões, simulados, cadernos e redação
 * - metrics: progresso, metas semanais e ranking
 * - mentor: radar do mentor, acompanhamento de alunos, turmas e moderação
 * - ai: tutor pedagógico, memória cognitiva e configurações
 * - events: manipuladores de eventos e atalhos de teclado
 */

import {
  state,
  navigate,
  showToast,
  toggleTheme,
  render as coreRender,
  setRenderer,
  applyTheme,
  getAppRoot,
  createMentoriaContext,
  hydrateDataFromPayload,
  icon,
  escapeHtml
} from './modules/core.js?v=bff511cc5eb7';

import {
  renderSidebar,
  renderStudentProfileCorner,
  renderDesktopNotification,
  renderTopbar,
  renderFloatingMiniTimer,
  renderFloatingAiChat,
  renderModals
} from './modules/shell.js?v=bff511cc5eb7';

import {
  viewEntry,
  viewOnboarding,
  viewToday,
  viewPlanning
} from './modules/routine.js?v=bff511cc5eb7';

import {
  viewSyllabus,
  viewCalculadora,
  viewRadarEditais
} from './modules/curriculum.js?v=bff511cc5eb7';

import {
  viewQuestions,
  viewStudySession,
  viewFlashcards,
  viewDeck,
  viewReviews,
  viewMockExams,
  viewMockTaking,
  viewMockResult,
  viewErrorNotebook,
  viewNotebooks,
  viewNoteEditor,
  viewMaterials,
  viewCourses,
  viewRedacao
} from './modules/study.js?v=bff511cc5eb7';

import {
  viewProgress,
  viewGoals,
  viewRanking
} from './modules/metrics.js?v=bff511cc5eb7';

import {
  viewMentorOverview,
  viewMentorStudents,
  viewMentorStudentProfile,
  viewMentorWorkspace,
  viewMentorCohorts,
  viewMentorCohortDetail,
  viewMentorContests,
  viewMentorContestDetail,
  viewMentorImportReview,
  viewMentorContents,
  viewMentorQuestions,
  viewMentorFlashcards,
  viewMentorDeckEditor,
  viewMentorMaterials,
  viewMentorMockExams,
  viewMentorGoals,
  viewMentorFeedback,
  viewMentorReports,
  viewMentorProducts,
  viewMentorSettings,
  viewMentorAudit,
  viewMentorPrompts,
  viewMentorAiCosts,
  viewMentorRadarEditais
} from './modules/mentor.js?v=bff511cc5eb7';

import {
  viewTutor,
  viewAiMemory,
  viewSettings,
  viewHelp
} from './modules/ai.js?v=bff511cc5eb7';

import {
  setupEvents,
  destroyEvents
} from './modules/events.js?v=bff511cc5eb7';
import { loadMentorResource } from './modules/mentor-resources.js?v=bff511cc5eb7';
import { api } from './modules/api/client.js?v=bff511cc5eb7';
import { sanitizeRenderedHtml } from './utils/escape-html.js?v=bff511cc5eb7';

/**
 * Router Principal que seleciona a tela conforme state.mode e state.screen
 */
export function renderScreen() {
  const s = state.screen;

  if (state.mode === 'mentor') {
    switch (s) {
      case 'mentor-overview': return viewMentorOverview();
      case 'mentor-students': return viewMentorStudents();
      case 'mentor-student-profile': return viewMentorStudentProfile();
      case 'mentor-workspace': return viewMentorWorkspace();
      case 'mentor-cohorts': return viewMentorCohorts();
      case 'mentor-cohort-detail': return viewMentorCohortDetail();
      case 'mentor-contests': return viewMentorContests();
      case 'mentor-contest-detail': return viewMentorContestDetail();
      case 'mentor-import-review': return viewMentorImportReview();
      case 'mentor-radar-editais': return viewMentorRadarEditais();
      case 'mentor-contents': return viewMentorContents();
      case 'mentor-questions': return viewMentorQuestions();
      case 'mentor-flashcards': return viewMentorFlashcards();
      case 'mentor-deck-editor': return viewMentorDeckEditor();
      case 'mentor-materials': return viewMentorMaterials();
      case 'mentor-mock-exams': return viewMentorMockExams();
      case 'mentor-goals': return viewMentorGoals();
      case 'mentor-feedback': return viewMentorFeedback();
      case 'mentor-reports': return viewMentorReports();
      case 'mentor-products': return viewMentorProducts();
      case 'mentor-settings': return viewMentorSettings();
      case 'mentor-audit': return viewMentorAudit();
      case 'mentor-prompts': return viewMentorPrompts();
      case 'mentor-ai-costs': return viewMentorAiCosts();
      case 'mentor-help': return viewHelp();
      default: return viewMentorOverview();
    }
  }

  const renderStudentScreen = () => {
  switch (s) {
    case 'entry': return viewEntry();
    case 'onboarding': return viewOnboarding();
    case 'today': return viewToday();
    case 'planning': return viewPlanning();
    case 'syllabus': return viewSyllabus();
    case 'questions': return viewQuestions();
    case 'study-session': return viewStudySession();
    case 'flashcards': return viewFlashcards();
    case 'deck': return viewDeck();
    case 'reviews': return viewReviews();
    case 'mock-exams': return viewMockExams();
    case 'mock-taking': return viewMockTaking();
    case 'mock-result': return viewMockResult();
    case 'error-notebook': return viewErrorNotebook();
    case 'notebooks': return viewNotebooks();
    case 'note-editor': return viewNoteEditor();
    case 'progress':
    case 'metrics':
      return viewProgress();
    case 'goals': return viewGoals();
    case 'ranking': return viewRanking();
    case 'materials': return viewMaterials();
    case 'courses': return viewCourses();
    case 'tutor': return viewTutor();
    case 'redacao': return viewRedacao();
    case 'ai-memory': return viewAiMemory();
    case 'calculadora': return viewCalculadora();
    case 'radar-editais': return viewRadarEditais();
    case 'settings': return viewSettings();
    case 'help': return viewHelp();
    default: return viewToday();
  }
  };

  if (state.mode === 'workspace') {
    return viewMentorWorkspace(renderStudentScreen());
  }

  return renderStudentScreen();
}

/**
 * Renderização Principal da Aplicação
 */
export function render() {
  const appRoot = getAppRoot();
  if (!appRoot) return;

  const markup = `
    <div class="m2-wrapper ${state.sidebarCollapsed ? 'sidebar-collapsed' : ''}">
      ${renderSidebar()}
      <main class="m2-main">
        ${renderDesktopNotification()}
        ${renderStudentProfileCorner()}
        ${renderTopbar()}
        <div id="m2-screen-container">
          ${renderScreen()}
        </div>
      </main>
    </div>

    <!-- Mini-Timer Flutuante e Modo Pomodoro -->
    ${(state.mode !== 'mentor' && (!state.screen || !state.screen.startsWith('mentor-'))) ? renderFloatingMiniTimer() : ''}

    <!-- Balão de Chat de IA Flutuante (Tutor IA 24h) -->
    ${(state.mode !== 'mentor' && (!state.screen || !state.screen.startsWith('mentor-'))) ? renderFloatingAiChat() : ''}

    <!-- Modais Interativos -->
    ${renderModals()}
  `;
  appRoot.innerHTML = sanitizeRenderedHtml(markup);
  applyTheme();

  const openProfileMenu = event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const isMentor = state.mode === 'mentor' || (state.screen && state.screen.startsWith('mentor-'));
    state.modal = isMentor ? 'mentor-profile-menu' : 'student-profile-menu';
    render();
  };
  const profileMenuButton = appRoot.querySelector('[data-action="open-student-profile-menu"], [data-action="open-mentor-profile-menu"]');
  if (profileMenuButton) profileMenuButton.onclick = openProfileMenu;
  appRoot.querySelectorAll('[data-action="close-modal"]').forEach(button => {
    button.onclick = event => { event.preventDefault(); event.stopImmediatePropagation(); state.modal = null; render(); };
  });
  appRoot.querySelectorAll('[data-action="open-profile-goals"], [data-action="open-profile-courses"], [data-action="open-profile-settings"]').forEach(button => {
    button.onclick = event => {
      event.preventDefault(); event.stopImmediatePropagation(); state.modal = null;
      const isMentor = state.mode === 'mentor' || (state.screen && state.screen.startsWith('mentor-'));
      if (isMentor) {
        navigate(button.dataset.action === 'open-profile-goals' ? 'mentor-reports' : (button.dataset.action === 'open-profile-settings' ? 'mentor-settings' : 'mentor-students'));
      } else {
        navigate(button.dataset.action === 'open-profile-goals' ? 'goals' : (button.dataset.action === 'open-profile-settings' ? 'settings' : 'courses'));
      }
    };
  });

  const mobileBtn = document.getElementById('m2-mobile-menu-btn');
  if (mobileBtn && typeof window !== 'undefined' && window.innerWidth <= 768) {
    mobileBtn.style.display = 'grid';
  }
}

setRenderer(render);

/**
 * Desmontagem e Limpeza Completa
 */
export function destroyMentoria2App() {
  destroyEvents();
}

function resolveScreenFromHash(mode) {
  if (typeof window === 'undefined' || !window.location.hash) return null;
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return null;
  const parts = raw.split('/');
  if (parts.length >= 2) {
    const hashMode = parts[0].toLowerCase();
    const hashScreen = parts[1];
    if (hashMode === mode.toLowerCase() || (mode.toLowerCase() === 'student' && hashMode === 'aluno')) {
      return hashScreen;
    }
  }
  if (parts.length === 1 && parts[0]) {
    const candidate = parts[0];
    if (mode === 'mentor' && candidate.startsWith('mentor-')) return candidate;
    if (mode === 'student' && !candidate.startsWith('mentor-') && !candidate.startsWith('workspace-')) return candidate;
    if (mode === 'workspace' && candidate.startsWith('workspace-')) return candidate;
  }
  return null;
}

/**
 * Inicialização e Bootstrapping
 */
export function initMentoria2App(options = {}) {
  destroyMentoria2App();

  const context = createMentoriaContext(options);
  state.context = context;
  state.mode = context.mode;
  if (context.tenantId) state.tenantId = context.tenantId;
  state.workspaceBase = context.workspaceBase;

  // Resolução da tela inicial respeitando a URL:
  // 1. Se houver hash na URL compatível com o modo autorizado, ele tem prioridade máxima
  // 2. Caso contrário, usa options.screen se fornecido explicitamente
  // 3. Fallback padrão: 'mentor-overview' para mentor, 'today' para student/workspace
  const hashScreen = resolveScreenFromHash(context.mode);
  state.screen = hashScreen || options.screen || (context.mode === 'mentor' ? 'mentor-overview' : 'today');

  if (options.payload) {
    hydrateDataFromPayload(options.payload);
  }
  const pendingOnboardingContestIds = Array.isArray(options.payload?.pending_onboarding_contest_ids)
    ? options.payload.pending_onboarding_contest_ids
    : [];
  state.onboardingPendingContestId = pendingOnboardingContestIds[0] || null;
  if (
    context.mode === 'student'
    && options.payload
    && state.onboardingPendingContestId
  ) {
    state.screen = 'onboarding';
    state.planDraft = null;
    state.onboardingStep = 1;
  } else if (
    context.mode === 'student'
    && !hashScreen
    && !options.screen
    && options.payload
    && options.payload.preferences?.tour_completed !== true
    && options.payload.preferences?.tour_completed !== 1
  ) {
    state.screen = 'onboarding';
  }
  applyTheme();
  setupEvents();

  // Aciona modal flutuante de oferta promocional quando o aluno entra na plataforma
  if (context.mode !== 'mentor') {
    checkAndTriggerPromoModal();
  }

  render();

  // Sincroniza dados assíncronos da tela inicial quando vinda do hash
  if (typeof window !== 'undefined' && context.mode === 'mentor' && state.screen !== 'mentor-overview') {
    loadMentorResource(state.screen, api).then(loaded => {
      if (loaded) render();
    }).catch(() => {});
  }
}

export { state, navigate, showToast, toggleTheme };

if (typeof window !== 'undefined') {
  window.M2App = {
    state,
    navigate,
    showToast,
    toggleTheme,
    render,
    initMentoria2App,
    destroyMentoria2App
  };
}

export default {
  state,
  navigate,
  showToast,
  toggleTheme,
  render,
  initMentoria2App,
  destroyMentoria2App
};


