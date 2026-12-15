import { DateTime, Settings } from "luxon";

Settings.defaultLocale = "es-MX";

export const getTodayFormat = () => DateTime.now().toFormat("dd/LLL/yyyy");

export const dateFormatYYYYMMDD = (date) =>
  DateTime.fromISO(date).toFormat("yyyy-MM-dd");

export const dateShortFormat = (date) =>
  DateTime.fromISO(date).setLocale("es").toLocaleString(DateTime.DATE_SHORT);

export const dateMedFormat = (date) => {
  return DateTime.fromISO(date, {
    zone: "local",
  })
    .setLocale("es")
    .toLocaleString(DateTime.DATE_MED);
};

export const dateAndTimeFormat = (date) =>
  DateTime.fromISO(date).toLocaleString(DateTime.DATETIME_SHORT);

export const timeFormat = (date) =>
  DateTime.fromISO(date).toLocaleString(DateTime.TIME_SIMPLE);

export const totalHours = (date1, date2) => {
  const start = DateTime.fromISO(date1);
  const end = DateTime.fromISO(date2);

  const diff = end.diff(start, ["hours", "minutes", "seconds"]);

  return diff.toObject();
};

export const unixFormatToDate = (unix) =>
  DateTime.fromSeconds(unix).toLocaleString(DateTime.DATETIME_SHORT);

export const dayOfDate = (date) => {
  const day = DateTime.fromISO(date).weekdayLong;
  return day;
};

export const getTimeWorked = (time = "00:00:00") => {
  const [hours, minutes] = time.split(":");
  return `${hours}h ${minutes}m`;
};

export const dateFormatSlash = (date) =>
  DateTime.fromISO(date).toFormat("dd/LLL/yyyy");
