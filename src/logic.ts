import { CATS, DAYS, SHIFT_META, SKILL_LABEL, Shift, Spot, User, USERS } from './data';

export const getUser = (id: string | null | undefined) => USERS.find((u) => u.id === id);
export const getCat = (id: string) => CATS.find((c) => c.id === id)!;

export const startOf = (s: Shift) => s.start ?? SHIFT_META[s.type].start;
export const endOf = (s: Shift) => s.end ?? SHIFT_META[s.type].end;
export const timeRange = (s: Shift) => `${startOf(s)}–${endOf(s)}`;

const mins = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

export const dayLabel = (day: number) => {
  if (day === 0) return 'Today';
  if (day === 1) return 'Tomorrow';
  return DAYS[day].long;
};
export const dayDate = (day: number) => `${DAYS[day].short} ${DAYS[day].date} Dec`;

export const missingSkills = (user: User, spot: Spot) => spot.requires.filter((k) => !user.skills.includes(k));
export const isQualified = (user: User, spot: Spot) => missingSkills(user, spot).length === 0;

export const lockReason = (user: User, spot: Spot) => {
  const miss = missingSkills(user, spot);
  if (miss.length === 0) return null;
  if (miss.includes('medication')) return 'Needs medication training';
  if (miss.includes('driving')) return 'For volunteer drivers';
  return `Needs ${miss.map((m) => SKILL_LABEL[m].toLowerCase()).join(' & ')} training`;
};

export const isOn = (user: User, shift: Shift) => shift.spots.some((sp) => sp.userId === user.id);
export const mySpot = (user: User, shift: Shift) => shift.spots.find((sp) => sp.userId === user.id);

export const overlaps = (a: Shift, b: Shift) =>
  a.day === b.day && mins(startOf(a)) < mins(endOf(b)) && mins(startOf(b)) < mins(endOf(a));

/** Another shift the user is already on at the same time (prevents double booking). */
export const conflictFor = (user: User, shift: Shift, all: Shift[]) =>
  all.find((o) => o.id !== shift.id && isOn(user, o) && overlaps(o, shift));

export const openSpots = (s: Shift) => s.spots.filter((sp) => sp.userId === null);
export const swapSpots = (s: Shift) => s.spots.filter((sp) => sp.swap && sp.userId !== null);

/** Spots that this user could take right now (open or offered for swap by someone else). */
export const takeableSpots = (user: User, shift: Shift, all: Shift[]) => {
  if (isOn(user, shift) || conflictFor(user, shift, all)) return [];
  return shift.spots.filter(
    (sp) => isQualified(user, sp) && (sp.userId === null || (sp.swap && sp.userId !== user.id)),
  );
};

/** Volunteers who are qualified for an open spot and free at that time. */
export const eligibleVolunteers = (shift: Shift, all: Shift[]) =>
  USERS.filter(
    (u) =>
      u.role !== 'coordinator' &&
      !isOn(u, shift) &&
      !conflictFor(u, shift, all) &&
      shift.spots.some((sp) => (sp.userId === null || sp.swap) && isQualified(u, sp)),
  );

export const needsAttention = (s: Shift) => openSpots(s).length > 0 || swapSpots(s).length > 0;

export const coverage = (shifts: Shift[]) => {
  const total = shifts.reduce((a, s) => a + s.spots.length, 0);
  const filled = shifts.reduce((a, s) => a + s.spots.filter((sp) => sp.userId).length, 0);
  return { total, filled, pct: total ? Math.round((filled / total) * 100) : 0 };
};

export const sortShifts = (a: Shift, b: Shift) => a.day - b.day || mins(startOf(a)) - mins(startOf(b));
