/** Today as YYYY-MM-DD in UTC, matching how the server judges due dates. */
export const todayUtc = () => new Date().toISOString().slice(0, 10);

export const formatDateTime = (isoText) => new Date(isoText).toLocaleString();
