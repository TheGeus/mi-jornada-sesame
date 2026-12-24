(function (root) {
  'use strict';

  function dayNumber(iso) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return null;
    const date = new Date(`${iso}T00:00:00.000Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === iso
      ? Math.floor(date.getTime() / 86400000)
      : null;
  }

  function minutes(value) {
    const match = String(value || '').match(/^(\d{1,2}):(\d{2})$/);
    return match && Number(match[2]) < 60 ? Number(match[1]) * 60 + Number(match[2]) : 0;
  }

  function workdays(from, to, startDate, schedule, holidays) {
    const first = dayNumber(from);
    const last = dayNumber(to);
    const hired = dayNumber(startDate);
    if (first === null || last === null || hired === null || last < first || (last - first) > 3660) return null;
    const result = [];
    for (let day = first; day <= last; day++) {
      if (day < hired) continue;
      const date = new Date(day * 86400000);
      const weekday = date.getUTCDay() || 7;
      const iso = date.toISOString().slice(0, 10);
      if (minutes(schedule?.[String(weekday)]) > 0 && !holidays.has(iso)) result.push(iso);
    }
    return result;
  }

  function simulate({ earlyStart, earlyEnd, minutesEarly, recoverBy, startDate, schedule, holidayDates = [] }) {
    if (!Number.isInteger(minutesEarly) || minutesEarly < 1 || minutesEarly > 600) return { valid: false, reason: 'Indica entre 1 y 600 minutos por jornada.' };
    const earlyFirst = dayNumber(earlyStart);
    const earlyLast = dayNumber(earlyEnd);
    const recoveryLast = dayNumber(recoverBy);
    if (earlyFirst === null || earlyLast === null || recoveryLast === null || earlyLast < earlyFirst) return { valid: false, reason: 'Revisa las fechas del periodo.' };
    if (dayNumber(startDate) === null) return { valid: false, reason: 'Configura tu fecha de incorporación en Ajustes.' };
    if (recoveryLast <= earlyLast) return { valid: false, reason: 'El plazo de recuperación debe ser posterior al periodo de salida anticipada.' };
    const holidays = new Set(holidayDates);
    const earlyDays = workdays(earlyStart, earlyEnd, startDate, schedule, holidays);
    const recoveryStart = new Date((earlyLast + 1) * 86400000).toISOString().slice(0, 10);
    const recoveryDays = workdays(recoveryStart, recoverBy, startDate, schedule, holidays);
    if (!earlyDays || !recoveryDays) return { valid: false, reason: 'El periodo es demasiado largo o contiene fechas no válidas.' };
    const minutesToRecover = earlyDays.length * minutesEarly;
    return {
      valid: true,
      earlyDays: earlyDays.length,
      recoveryDays: recoveryDays.length,
      minutesToRecover,
      minutesExtraPerDay: recoveryDays.length ? Math.ceil(minutesToRecover / recoveryDays.length) : null,
      recoverable: recoveryDays.length > 0
    };
  }

  root.MJPlanner = { simulate };
})(globalThis);
