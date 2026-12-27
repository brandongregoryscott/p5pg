const MINUTE = 60_000;

const HOUR = 60 * MINUTE;

const DAY = 24 * HOUR;

const WEEK = 7 * DAY;

class DateUtils {
    static formatTime(timestamp: number): string {
        const date = new Date(timestamp);

        return [date.getHours(), date.getMinutes(), date.getSeconds()]
            .map((part) => part.toString().padStart(2, "0"))
            .join(":");
    }

    static getTimeAgo(timestamp: number, now: number = Date.now()): string {
        const diff = now - timestamp;

        if (diff < MINUTE) {
            return "just now";
        }

        if (diff < HOUR) {
            return `${Math.floor(diff / MINUTE)}m ago`;
        }

        if (diff < DAY) {
            return `${Math.floor(diff / HOUR)}h ago`;
        }

        if (diff < 2 * WEEK) {
            return `${Math.floor(diff / DAY)}d ago`;
        }

        return `${Math.floor(diff / WEEK)}w ago`;
    }
}

export { DateUtils };
