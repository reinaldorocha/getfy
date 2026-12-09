const WEEKDAY_KEYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function parseDate(value) {
  const [year, month, day] = String(value || '').slice(0, 10).split('-').map(Number);
  return year && month && day ? new Date(year, month - 1, day) : null;
}

/**
 * The smart-cycle API can return valid topics without planned_date. In a
 * fixed-day contest, place those topics in the visible day sequence using the
 * student's weekly availability so the calendar does not show an empty cycle.
 */
export function mapCycleItemsToFixedDays(items, { startDate, totalDays, weeklyHours, minutesPerTopic } = {}) {
  const rows = Array.isArray(items) ? items : [];
  const start = parseDate(startDate);
  const days = Math.max(1, Number(totalDays) || 1);
  if (!start || !rows.some(item => !item.planned_date && !item.is_fixed && !item.scheduled_review_id)) return rows;

  const topicMinutes = Math.max(1, Number(minutesPerTopic) || 60);
  const hours = weeklyHours && typeof weeklyHours === 'object' ? weeklyHours : {};
  const cycleItems = rows
    .filter(item => !item.planned_date && !item.is_fixed && !item.scheduled_review_id)
    .sort((a, b) => (Number(a.cycle_position || a.position) || 0) - (Number(b.cycle_position || b.position) || 0));
  const placements = new Map();
  let itemIndex = 0;

  for (let offset = 0; offset < days && itemIndex < cycleItems.length; offset += 1) {
    const date = addDays(start, offset);
    const availableHours = Math.max(0, Number(hours[WEEKDAY_KEYS[date.getDay()]]) || 0);
    if (!availableHours) continue;

    const dailyCapacity = Math.max(1, Math.floor((availableHours * 60) / topicMinutes));
    const dateString = dateKey(date);
    for (let position = 1; position <= dailyCapacity && itemIndex < cycleItems.length; position += 1) {
      const item = cycleItems[itemIndex++];
      placements.set(String(item.id), {
        ...item,
        planned_date: dateString,
        position,
        duration_minutes: Math.min(Number(item.duration_minutes) || topicMinutes, topicMinutes),
      });
    }
  }

  return rows.map(item => placements.get(String(item.id)) || item);
}
