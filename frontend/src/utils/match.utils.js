export const getTeamName = (team) => {
  if (typeof team === "string") {
    return team;
  }

  return team?.name || "Unknown Team";
};

export const getTeamShortName = (team) => {
  if (typeof team === "string") {
    return team
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 3)
      .toUpperCase();
  }

  return team?.shortName || getTeamName(team).slice(0, 3).toUpperCase();
};

export const getMatchStatus = (status) => {
  const statuses = {
    live: {
      label: "LIVE",
      color: "text-red-400",
      dot: "bg-red-400",
    },
    paused: {
      label: "PAUSED",
      color: "text-amber-400",
      dot: "bg-amber-400",
    },
    upcoming: {
      label: "UPCOMING",
      color: "text-sky-400",
      dot: "bg-sky-400",
    },
    completed: {
      label: "COMPLETED",
      color: "text-slate-400",
      dot: "bg-slate-400",
    },
  };

  return (
    statuses[status?.toLowerCase()] || {
      label: status?.toUpperCase() || "UNKNOWN",
      color: "text-slate-400",
      dot: "bg-slate-400",
    }
  );
};

