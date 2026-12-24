(function (root) {
  'use strict';

  function remaining(session, now = Date.now()) {
    if (!session || !Number.isFinite(session.startedAt) || !Number.isInteger(session.durationSeconds) || session.durationSeconds < 1) {
      return null;
    }
    const elapsed = Math.max(0, Math.floor((now - session.startedAt) / 1000));
    const remainingSeconds = Math.max(0, session.durationSeconds - elapsed);
    return {
      remainingSeconds,
      remainingMinutes: Math.ceil(remainingSeconds / 60),
      complete: remainingSeconds === 0
    };
  }

  root.MJBreakTimer = { remaining };
})(globalThis);
