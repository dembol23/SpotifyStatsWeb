export function formatDateRange(
    from: string,
    to: string
): string {
    const formatter = new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });

    return formatter.formatRange(
        new Date(`${from}T00:00:00`),
        new Date(`${to}T00:00:00`)
    );
}