function normalizeDate(date) {
    if (!date) {
        return null;
    }
    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
        return null;
    }

    const year = parsed.getFullYear();

    const month =
        String(
            parsed.getMonth() + 1
        ).padStart(2, "0");

    return `${year}-${month}`;
}

module.exports = normalizeDate;