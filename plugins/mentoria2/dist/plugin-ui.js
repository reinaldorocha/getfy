import { Mentoria2Index } from './admin.js?v=f5346e7badc6';
import { Mentoria2Student } from './student.js?v=f5346e7badc6';
import { Mentoria2CourseBuilder, Mentoria2LessonExercises } from './course.js?v=f5346e7badc6';

const styleId = 'mentoria2-plugin-style';

function syncPluginStylesheet(component = null) {
    const app = document.getElementById('app');
    let currentComponent = component;
    if (!currentComponent && app?.dataset.page) {
        try {
            currentComponent = JSON.parse(app.dataset.page).component;
        } catch (_) {}
    }

    // The plugin bundle also runs for member area render zones, but its panel CSS has global selectors.
    const isMemberArea = typeof currentComponent === 'string' && currentComponent.startsWith('MemberAreaApp/');
    const shouldLoadStylesheet = document.documentElement.classList.contains('panel-app') && !isMemberArea;
    const existingLink = document.getElementById(styleId);

    if (!shouldLoadStylesheet) {
        existingLink?.remove();
        return;
    }

    const stylesheetHref = new URL('./plugin-ui.css?v=f5346e7badc6', import.meta.url).href;
    const link = existingLink || document.createElement('link');
    link.id = styleId;
    link.rel = 'stylesheet';

    // Refresh the URL when a newer plugin bundle is loaded.
    if (link.href !== stylesheetHref) {
        link.href = stylesheetHref;
    }
    if (!link.parentNode) {
        document.head.appendChild(link);
    }
}

if (typeof document !== 'undefined') {
    syncPluginStylesheet();
    window.addEventListener('inertia:navigate', (event) => {
        syncPluginStylesheet(event.detail?.page?.component ?? null);
    });
}

window.__GETFY_PLUGIN_UI__ = window.__GETFY_PLUGIN_UI__ || {};
window.__GETFY_PLUGIN_UI__.mentoria2 = {
    ...(window.__GETFY_PLUGIN_UI__.mentoria2 || {}),
    Mentoria2Index,
    Mentoria2Student,
    Mentoria2CourseBuilder,
    Mentoria2LessonExercises,
};

window.__GETFY_REGISTER_PLUGIN_UI__?.('mentoria2', 'Mentoria2Index', Mentoria2Index);
window.__GETFY_REGISTER_PLUGIN_UI__?.('mentoria2', 'Mentoria2Student', Mentoria2Student);
window.__GETFY_REGISTER_PLUGIN_UI__?.('mentoria2', 'Mentoria2CourseBuilder', Mentoria2CourseBuilder);
window.__GETFY_REGISTER_PLUGIN_UI__?.('mentoria2', 'Mentoria2LessonExercises', Mentoria2LessonExercises);

export {
    Mentoria2Index,
    Mentoria2Student,
    Mentoria2CourseBuilder,
    Mentoria2LessonExercises,
};

