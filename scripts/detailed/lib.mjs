// Small helpers for the detailed battle scripts.
/** Unit: u(id, side, name, kind, echelon, extra) */
export const u = (id, side, name, kind, echelon, extra = {}) => ({ id, side, name, kind, ...(echelon ? { echelon } : {}), ...extra });
/** Unit state at an event: at(position, status?) */
export const at = (pos, s) => ({ at: pos, ...(s ? { s } : {}) });
/** Arrow along points: arrow(side, kind, ...points) */
export const arrow = (side, kind, ...path) => ({ side, kind, path });
