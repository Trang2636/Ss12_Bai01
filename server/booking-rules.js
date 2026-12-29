export function getCurrentDateTime(nowIso = process.env.NOW_ISO) {
  if (nowIso) {
    const parsed = new Date(nowIso);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return new Date();
}

export function parseBookingStart(date, startTime) {
  if (typeof date !== 'string' || typeof startTime !== 'string') return null;
  const dateMatch = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const timeMatch = startTime.match(/^(\d{2}):(\d{2})$/);
  if (!dateMatch || !timeMatch) return null;

  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]);
  const day = Number(dateMatch[3]);
  const hour = Number(timeMatch[1]);
  const minute = Number(timeMatch[2]);
  return new Date(year, month - 1, day, hour, minute, 0, 0);
}

export function hasBookingStarted(date, startTime, now = getCurrentDateTime()) {
  const start = parseBookingStart(date, startTime);
  if (!start) return false;
  return start.getTime() <= now.getTime();
}
