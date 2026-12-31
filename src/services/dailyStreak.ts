const STORAGE_KEY = "heardle.dailyStreak";

type DailyStreakRecord = {
  date: string;
  count: number;
};

const toDayNumber = (date: string): number => {
  const match = /^(\d{4})\/(\d{2})\/(\d{2})$/.exec(date);
  if (!match) {
    throw new Error(`Invalid daily streak date: ${date}`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const timestamp = Date.UTC(year, month - 1, day);
  const parsedDate = new Date(timestamp);

  if (
    parsedDate.getUTCFullYear() !== year ||
    parsedDate.getUTCMonth() !== month - 1 ||
    parsedDate.getUTCDate() !== day
  ) {
    throw new Error(`Invalid daily streak date: ${date}`);
  }

  return Math.floor(timestamp / 86400000);
};

const isDailyStreakRecord = (value: unknown): value is DailyStreakRecord => {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    typeof record.date === "string" &&
    typeof record.count === "number" &&
    Number.isSafeInteger(record.count) &&
    record.count > 0
  );
};

export const recordDailyPlay = (gameDate: string): number => {
  const currentDay = toDayNumber(gameDate);
  const storedValue = localStorage.getItem(STORAGE_KEY);
  let previousRecord: DailyStreakRecord | null = null;

  if (storedValue !== null) {
    try {
      const parsedValue: unknown = JSON.parse(storedValue);
      if (!isDailyStreakRecord(parsedValue)) {
        throw new Error("Stored value does not contain a valid streak record.");
      }
      toDayNumber(parsedValue.date);
      previousRecord = parsedValue;
    } catch (error) {
      console.error("Invalid daily streak data in localStorage; resetting it.", error);
    }
  }

  if (previousRecord) {
    const previousDay = toDayNumber(previousRecord.date);
    if (currentDay <= previousDay) {
      return previousRecord.count;
    }
  }

  const nextCount =
    previousRecord && currentDay - toDayNumber(previousRecord.date) === 1
      ? previousRecord.count + 1
      : 1;
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ date: gameDate, count: nextCount })
  );

  return nextCount;
};
