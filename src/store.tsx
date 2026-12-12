import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { INITIAL_SHIFTS, Shift, User } from './data';
import { eligibleVolunteers, getUser } from './logic';

interface Toast {
  id: number;
  text: string;
  icon: string;
}

interface AppState {
  shifts: Shift[];
  user: User | undefined;
  largeText: boolean;
  scale: number;
  toast: Toast | null;
  selectUser: (id: string) => void;
  setLargeText: (v: boolean) => void;
  takeSpot: (shiftId: string, spotId: string) => void;
  offerSwap: (shiftId: string, spotId: string) => void;
  cancelSwap: (shiftId: string, spotId: string) => void;
  notify: (shiftId: string) => void;
  resetDemo: () => void;
}

const Ctx = createContext<AppState | null>(null);

const clone = () => INITIAL_SHIFTS.map((s) => ({ ...s, spots: s.spots.map((sp) => ({ ...sp })) }));

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [shifts, setShifts] = useState<Shift[]>(clone);
  const [userId, setUserId] = useState<string | null>(null);
  const [largeText, setLargeText] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const user = getUser(userId);

  const show = useCallback((text: string, icon = 'check-circle') => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ id: Date.now(), text, icon });
    timer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const updateSpot = (shiftId: string, spotId: string, patch: (sp: Shift['spots'][number]) => Shift['spots'][number]) =>
    setShifts((prev) =>
      prev.map((s) => (s.id !== shiftId ? s : { ...s, spots: s.spots.map((sp) => (sp.id === spotId ? patch(sp) : sp)) })),
    );

  const value = useMemo<AppState>(
    () => ({
      shifts,
      user,
      largeText,
      scale: largeText ? 1.25 : 1,
      toast,
      selectUser: (id) => {
        setUserId(id);
        // The retired volunteer gets large text automatically; others keep their own choice.
        if (getUser(id)?.largeText) setLargeText(true);
      },
      setLargeText,
      takeSpot: (shiftId, spotId) => {
        if (!user) return;
        const sp = shifts.find((s) => s.id === shiftId)?.spots.find((x) => x.id === spotId);
        const tookSwap = !!sp?.userId;
        updateSpot(shiftId, spotId, (x) => ({ ...x, userId: user.id, swap: false }));
        show(tookSwap ? `You took over from ${getUser(sp?.userId)?.first}` : 'You’re on this shift. Thank you!', 'paw');
      },
      offerSwap: (shiftId, spotId) => {
        updateSpot(shiftId, spotId, (x) => ({ ...x, swap: true }));
        show('Swap posted. Trained volunteers can now take it.', 'swap-horizontal');
      },
      cancelSwap: (shiftId, spotId) => {
        updateSpot(shiftId, spotId, (x) => ({ ...x, swap: false }));
        show('Swap request withdrawn. You’re still on it.', 'undo');
      },
      notify: (shiftId) => {
        const shift = shifts.find((s) => s.id === shiftId);
        if (!shift) return;
        const count = eligibleVolunteers(shift, shifts).length;
        setShifts((prev) => prev.map((s) => (s.id === shiftId ? { ...s, notified: true } : s)));
        show(`Notification sent to ${count} free, trained volunteer${count === 1 ? '' : 's'}`, 'bell-ring');
      },
      resetDemo: () => {
        setShifts(clone());
        show('Demo data reset', 'restore');
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shifts, user, largeText, toast],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useApp = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp outside provider');
  return v;
};
