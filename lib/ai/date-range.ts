
const BANGLADESH_UTC_OFFSET_MS = 6 * 60 * 60 * 1000;

function getBangladeshMidnightUTC(date: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);

  if (!match) {
    throw new Error(`Invalid date format: ${date}. Expected YYYY-MM-DD.`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const calendarDate = new Date(Date.UTC(year, month - 1, day));

  if (
    calendarDate.getUTCFullYear() !== year ||
    calendarDate.getUTCMonth() !== month - 1 ||
    calendarDate.getUTCDate() !== day
  ) {
    throw new Error(`Invalid calendar date: ${date}`);
  }

  return new Date(
    Date.UTC(year, month - 1, day) - BANGLADESH_UTC_OFFSET_MS
  );
}

export function getBangladeshDateRange(
  startDate?: string,
  endDate?: string
) {
  return {
    startDate: startDate
      ? getBangladeshMidnightUTC(startDate)
      : undefined,

    endDate: endDate
      ? new Date(
          getBangladeshMidnightUTC(endDate).getTime() +
            24 * 60 * 60 * 1000 -
            1
        )
      : undefined,
  };
}
