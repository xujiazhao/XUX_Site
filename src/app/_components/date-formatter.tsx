import { isMonthOnly } from "@/lib/writing-date";

type Props = {
  dateString: string;
  lang?: string;
};

const EN_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function parseDateParts(dateString: string): { year: number; month: number; day: number } | null {
  const dateOnly = dateString.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (dateOnly) {
    return {
      year: Number(dateOnly[1]),
      month: Number(dateOnly[2]),
      day: Number(dateOnly[3]),
    };
  }
  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) return null;
  return {
    year: parsed.getUTCFullYear(),
    month: parsed.getUTCMonth() + 1,
    day: parsed.getUTCDate(),
  };
}

const DateFormatter = ({ dateString, lang }: Props) => {
  if (isMonthOnly(dateString)) {
    const [year, month] = dateString.split("-");
    return (
      <time dateTime={dateString}>
        {lang === "zh" ? `${year}.${month}` : `${EN_MONTHS[Number(month) - 1]} ${year}`}
      </time>
    );
  }

  const parts = parseDateParts(dateString);
  if (!parts) return <span>{dateString}</span>;

  const { year, month, day } = parts;
  if (lang === "zh") {
    const mm = String(month).padStart(2, "0");
    const dd = String(day).padStart(2, "0");
    return <time dateTime={dateString}>{`${year}.${mm}.${dd}`}</time>;
  }

  return (
    <time dateTime={dateString}>
      {`${EN_MONTHS[month - 1]}\t${day}, ${year}`}
    </time>
  );
};

export default DateFormatter;
