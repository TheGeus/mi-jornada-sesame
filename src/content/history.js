(function (root) {
  'use strict';

  function monthsBefore(startDate, currentPeriod, limit = 120) {
    const empty = { months: [], limited: false, valid: false };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate || '') || !/^20\d{2}-(0[1-9]|1[0-2])$/.test(currentPeriod || '')) return empty;
    const date = new Date(`${startDate}T00:00:00.000Z`);
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== startDate) return empty;

    const startPeriod = startDate.slice(0, 7);
    if (!/^(19|20)\d{2}-(0[1-9]|1[0-2])$/.test(startPeriod) || startPeriod > currentPeriod) return empty;

    const [startYear, startMonth] = startPeriod.split('-').map(Number);
    const [endYear, endMonth] = currentPeriod.split('-').map(Number);
    const span = (endYear - startYear) * 12 + endMonth - startMonth;
    const limited = span > limit;
    const firstMonth = limited
      ? endYear * 12 + endMonth - 1 - limit
      : startYear * 12 + startMonth - 1;

    const months = [];
    let year = Math.floor(firstMonth / 12);
    let month = firstMonth % 12 + 1;
    while (months.length < limit) {
      const period = `${year}-${String(month).padStart(2, '0')}`;
      if (period >= currentPeriod) break;
      months.push(period);
      if (++month === 13) {
        month = 1;
        year++;
      }
    }

    return { months, limited, valid: true };
  }

  function eligiblePeriods(recordedPeriods, startDate, currentDate) {
    const currentPeriod = /^\d{4}-\d{2}-\d{2}$/.test(currentDate || '') ? currentDate.slice(0, 7) : '';
    if (!currentPeriod) return [];
    const startPeriod = /^\d{4}-\d{2}-\d{2}$/.test(startDate || '') ? startDate.slice(0, 7) : currentPeriod;
    return [...new Set(recordedPeriods)]
      .filter(period => /^\d{4}-(0[1-9]|1[0-2])$/.test(period) && period >= startPeriod && period <= currentPeriod)
      .sort().reverse();
  }

  root.MJHistory = { monthsBefore, eligiblePeriods };
})(globalThis);
