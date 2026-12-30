import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const pluginRoot = new URL('../..', import.meta.url);
const source = (path) => readFileSync(new URL(path, pluginRoot), 'utf8');

test('Mentoria2 owns its slug, routes, exports and isolated table prefix', () => {
    assert.equal(existsSync(new URL('plugin.json', pluginRoot)), true);

    const manifest = JSON.parse(source('plugin.json'));
    const manifestText = source('plugin.json');
    const bootstrap = source('bootstrap.php');
    const student = source('frontend/src/student.js');
    const entry = source('frontend/src/plugin-ui.js');
    const migration = source('migrations/2026_10_28_000001_create_mentoria2_schema.php');
    const all = [manifestText, bootstrap, student, entry, migration].join('\n');

    assert.equal(manifest.slug, 'mentoria2');
    assert.match(bootstrap, /register\('mentoria2', 'mentoria2'/);
    assert.match(bootstrap, /prefix\('mentoria2-estudos'\)/);
    assert.match(bootstrap, /prefix\('mentoria2-course'\)/);
    assert.match(student, /\/mentoria2-estudos\//);
    assert.match(entry, /Mentoria2Index/);
    assert.match(entry, /Mentoria2Student/);
    assert.match(migration, /mentoria2_products/);
    const legacyIdentifier = new RegExp(['c', 'jc'].join(''), 'i');
    assert.doesNotMatch(all, legacyIdentifier);
});

test('scheduled reviews are linked to one 30-minute schedule reservation', () => {
    const migrationPath = new URL('migrations/2026_10_28_000001_create_mentoria2_schema.php', pluginRoot);
    const servicePath = new URL('src/Services/ReviewScheduleService.php', pluginRoot);

    assert.equal(existsSync(migrationPath), true);
    assert.equal(existsSync(servicePath), true);

    const migration = source('migrations/2026_10_28_000001_create_mentoria2_schema.php');
    const service = source('src/Services/ReviewScheduleService.php');
    assert.match(migration, /scheduled_review_id/);
    assert.match(service, /function syncForContest\(int \$tenantId, int \$studentId, string \$contestId\): void/);
    assert.match(service, /REVIEW_DURATION_MINUTES = 30/);
    assert.match(service, /whereNotNull\('scheduled_review_id'\)/);
});

test('review changes synchronize before reprogramming only study items', () => {
    const engine = source('src/Services/ScheduleEngineService.php');
    const student = source('src/Http/Controllers/StudentController.php');
    const study = source('src/Http/Controllers/StudyController.php');

    assert.match(engine, /whereNull\('scheduled_review_id'\)/);
    assert.match(engine, /whereNotNull\('scheduled_review_id'\)/);
    assert.match(student, /reviewSchedule->syncForContest/);
    assert.match(study, /reviewSchedule->syncForContest/);
});

test('the verticalized edict and schedule-owned review cards replace virtual calendar reviews', () => {
    const student = source('frontend/src/student.js');

    assert.match(student, /Edital verticalizado/);
    assert.match(student, /scheduled_review_id/);
    assert.doesNotMatch(student, /const calendarReviews=/);
    assert.match(student, /item\.scheduled_review_id/);
});

test('student workspace keeps the global timer launcher available to mentors using a student workspace', () => {
    const student = source('frontend/src/student.js');
    const stylesheet = source('frontend/src/plugin-ui.css');

    assert.match(student, /function renderTimerLauncher\(\)/);
    assert.match(student, /class:'mentoria2-timer-launcher/);
    assert.match(student, /renderTimerLauncher\(\)/);
    assert.doesNotMatch(student, /readOnly\.value\?null:renderTimerLauncher\(\)/);
    assert.match(stylesheet, /\.mentoria2-timer-launcher\s*\{/);
});

test('a scheduled study opens one completion form that records study before resolving the task', () => {
    const student = source('frontend/src/student.js');

    assert.match(student, /function openScheduleCompletion\(item\)/);
    assert.match(student, /type:'scheduleCompletion'/);
    assert.match(student, /schedule_item_id:item\.id/);
    assert.match(student, /create_session:false/);
    assert.match(student, /Estudo parcial/);
    assert.match(student, /Concluir assunto/);
});

test('subjects per day can be configured per weekday and reaches the schedule engine', () => {
    const engine = source('src/Services/ScheduleEngineService.php');
    const study = source('src/Http/Controllers/StudyController.php');
    const routine = source('frontend/src/modules/routine.js');
    const events = source('frontend/src/modules/events.js');
    const shell = source('frontend/src/modules/shell.js');
    const planning = source('frontend/src/modules/controllers/planning-controller.js');

    // Engine: per-weekday subjects, derived block minutes, distinct subjects.
    assert.match(engine, /function subjectsPerDay\(array \$configuration, string \$weekday\)/);
    assert.match(engine, /materiasPorDiaSemana/);
    assert.match(engine, /function reprogramBySubjectsPerDay\(/);
    assert.match(engine, /'duration_minutes' => \$blockMinutes/);

    // "Automático" (0) never skips the weekday: reprogramming and
    // generation resolve it through effectiveSubjectsPerDay.
    assert.match(engine, /function effectiveSubjectsPerDay\(array \$configuration, string \$weekday, int \$capacityMinutes\)/);
    assert.match(engine, /\$subjectsTarget = \$this->effectiveSubjectsPerDay\(\$configuration, \$weekday, \$capacity\)/);
    assert.match(engine, /\? \$this->effectiveSubjectsPerDay\(\$configuration, \$dayKey, \$availableStudyMinutes\)/);

    // Endpoint: accepts and persists the new configuration on reprogram.
    assert.match(study, /'materias_por_dia_semana' => \['nullable', 'array'\]/);
    assert.match(study, /\$configuration\['materiasPorDiaSemana'\] = \$normalized/);

    // UI: onboarding global choice + per-weekday choice in configure modal.
    assert.match(routine, /m2-ob-subjects-per-day/);
    assert.match(routine, /Matérias por dia/);
    assert.match(events, /materiasPorDia: Math\.max\(0, Math\.min\(6, Number\(draft\.subjectsPerDay\)/);
    assert.match(shell, /m2-cfg-day-subjects/);
    assert.match(planning, /materias_por_dia_semana: subjectsWeekday/);
});

test('quick wins: ownership guards, replan summary and honest onboarding', () => {
    const essay = source('src/Services/EssayService.php');
    const report = source('src/Services/QuestionReportService.php');
    const engine = source('src/Services/ScheduleEngineService.php');
    const study = source('src/Http/Controllers/StudyController.php');
    const planning = source('frontend/src/modules/controllers/planning-controller.js');
    const routine = source('frontend/src/modules/routine.js');

    // Essay submission id can only be reused by its owner.
    assert.match(essay, /Foreign ids are discarded/);
    assert.match(essay, /\$submissionId = null;/);
    // Question reports are tenant-scoped on create and on listing.
    assert.match(report, /where\('tenant_id', \$tenantId\)\s*\n\s*->where\('id', \$questionId\)/);
    assert.match(report, /on\('q\.tenant_id', '=', 'r\.tenant_id'\)/);
    // Reprogram reports placed vs unscheduled instead of hiding overflow.
    assert.match(engine, /function reprogramWithSummary\(/);
    assert.match(engine, /'unscheduled' => \$unscheduled/);
    assert.match(study, /reprogramWithSummary/);
    // Replan buttons lock while running and warn about unscheduled items.
    assert.match(planning, /state\.replanning/);
    assert.match(planning, /ficaram sem data/);
    // Onboarding has no decorative area step.
    assert.doesNotMatch(routine, /ob-area/);
});

test('saved planning configuration is read back into the modal', () => {
    const student = source('src/Http/Controllers/StudentController.php');
    const planning = source('frontend/src/modules/controllers/planning-controller.js');
    const shell = source('frontend/src/modules/shell.js');

    // configuration is stored as JSON string; payload must decode it and
    // the frontend must tolerate the string form, otherwise saved
    // subjects-per-day values reset to Automático on reopen.
    assert.match(student, /json_decode\(\$scheduleRow->configuration, true\)/);
    assert.match(planning, /typeof rawCfg === 'string'/);
    assert.match(shell, /typeof rawCfg === 'string'/);
    // M2Data.schedule is the items array; the modal must read the schedule
    // row exposed as activeSchedule or saved values reset on reopen.
    const core = source('frontend/src/modules/core.js');
    assert.match(core, /window\.M2Data\.activeSchedule = payload\.schedule/);
    assert.match(planning, /activeSchedule\?\.configuration/);
    assert.match(shell, /activeSchedule\?\.configuration/);
});

test('edict coverage cards read the same completed flag as the syllabus page', () => {
    const routine = source('frontend/src/modules/routine.js');
    const metrics = source('frontend/src/modules/metrics.js');
    assert.match(routine, /topics\.filter\(topic => topic\.completed\)/);
    assert.doesNotMatch(routine, /topic\.status === 'completed'/);
    assert.match(metrics, /syllabusTopics\.filter\(topic => topic\.completed\)/);
});
