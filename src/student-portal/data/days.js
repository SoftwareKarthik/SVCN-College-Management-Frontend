export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const todayName = () => new Date().toLocaleDateString("en-US", { weekday: "long", timeZone: "Asia/Kolkata" });
