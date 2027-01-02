// المؤقت الذكي: يزيد 5 دقايق لما تكمل، ويقل 5 لما توقف
const nextMinutes = (mins, success) => success ? Math.min(45, mins + 5) : Math.max(5, mins - 5);
