/** Mirrors HolidayConstants on the server. */
export const HOLIDAY_NAME_MAX = 100;

/** Last year, this year and the next two: the years worth planning holidays for. */
export const holidayYears = (current: number) => [current - 1, current, current + 1, current + 2];
