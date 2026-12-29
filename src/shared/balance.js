(function (root) {
  'use strict';

  function minutes(value) {
    const match = String(value || '').match(/^(\d{1,2}):(\d{2})$/);
    return match && Number(match[2]) < 60 ? Number(match[1]) * 60 + Number(match[2]) : 0;
  }

  function target(date, schedule) {
    const parsed = new Date(`${date}T00:00:00.000Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) return 0;
    const weekday = parsed.getUTCDay() || 7;
    return minutes(schedule?.[String(weekday)]);
  }

  function summarize(days, settings, today) {
    let done = 0;
    let expected = 0;
    let count = 0;
    let unresolved = 0;
    let favourable = 0;
    let deficit = 0;

    for (const day of days) {
      if (!settings.start || day.date < settings.start || day.date >= today) continue;
      const planned = target(day.date, settings.schedule);
      if (day.status === 'closed' && Number.isInteger(day.registeredMinutes) && day.registeredMinutes >= 0) {
        const difference = day.registeredMinutes - planned;
        done += day.registeredMinutes;
        expected += planned;
        favourable += Math.max(0, difference);
        deficit += Math.max(0, -difference);
        count++;
      } else if (day.status !== 'holiday' && planned > 0) {
        unresolved++;
      }
    }

    return { done, expected, count, unresolved, favourable, deficit, delta: favourable - deficit };
  }

  root.MJBalance = { target, summarize };
})(globalThis);
