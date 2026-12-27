export const formatOvers = (legalBalls = 0) => {
  const completedOvers = Math.floor(legalBalls / 6);
  const remainingBalls = legalBalls % 6;

  return `${completedOvers}.${remainingBalls}`;
};

export const calculateRunRate = (runs = 0, legalBalls = 0) => {
  if (legalBalls === 0) return "0.00";

  return ((runs * 6) / legalBalls).toFixed(2);
};

export const getCurrentInnings = (match) => {
  if (!match?.cards?.length) return null;

  const inningsIndex = Math.max(0, (match.innings || 1) - 1);

  return match.cards[inningsIndex] || match.cards[0];
};

export const getBattingTeam = (match) => {
  if (!match?.teams?.length) return "Unknown Team";

  const inningsIndex = Math.max(0, (match.innings || 1) - 1);
  const team = match.teams[inningsIndex] || match.teams[0];

  return typeof team === "string"
    ? team
    : team?.name || team?.shortName || "Unknown Team";
};
