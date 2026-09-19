export const tokens = {
  color: {
    ink: "#16233B",
    inkSoft: "#3A4F63",
    paper: "#EDEEE8",
    paperDeep: "#E2E4DB",
    brass: "#B08D3E",
    brassSoft: "#D9C48C",
    green: "#2F6F4E",
    greenSoft: "#EAF3EE",
    oxblood: "#7A2E2E",
    oxbloodSoft: "#F5EAEA",
    amber: "#C97E2A",
    amberSoft: "#FDF3E7",
    line: "#C9CBC0",
    lineSoft: "#E8E9E3",
  },
  font: {
    serif: "'Source Serif 4', Georgia, serif",
    sans: "'IBM Plex Sans', system-ui, sans-serif",
    mono: "'IBM Plex Mono', ui-monospace, monospace",
  },
};
export const C = tokens.color;
export const F = tokens.font;
export const roleColors = {
  owner: C.brass,
  principal: C.ink,
  admin: C.oxblood,
  hod: C.amber,
  teacher: C.green,
  accountant: C.inkSoft,
};
export const statusStyles = {
  active: { color: C.green, bg: "#EAF3EE" },
  inactive: { color: C.inkSoft, bg: "#E8E9E3" },
  completed: { color: C.brass, bg: "#FDF3E7" },
  transferred: { color: C.inkSoft, bg: "#E8E9E3" },
  withdrawn: { color: C.oxblood, bg: "#F5EAEA" },
  scheduled: { color: C.amber, bg: "#FDF3E7" },
  cancelled: { color: C.oxblood, bg: "#F5EAEA" },
  present: { color: C.green, bg: "#EAF3EE" },
  absent: { color: C.oxblood, bg: "#F5EAEA" },
  late: { color: C.amber, bg: "#FDF3E7" },
  excused: { color: C.inkSoft, bg: "#E8E9E3" },
  password_change_required: { color: C.amber, bg: "#FDF3E7" },
};
