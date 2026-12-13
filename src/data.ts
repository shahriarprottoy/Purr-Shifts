// All data is hard-coded (no backend), as required by the assignment.

export type Skill = 'feeding' | 'cleaning' | 'medication' | 'adoption' | 'driving';
export type Role = 'coordinator' | 'student' | 'retired' | 'driver' | 'new' | 'regular';
export type ShiftType = 'morning' | 'evening' | 'adoption' | 'vet';

export interface User {
  id: string;
  name: string;
  first: string;
  role: Role;
  roleLabel: string;
  tagline: string;
  skills: Skill[];
  color: string;
  largeText?: boolean;
}

export interface Cat {
  id: string;
  name: string;
  look: string;
  color: string;
  note: string;
  kind: 'warning' | 'medication' | 'diet' | 'info';
}

export interface Spot {
  id: string;
  label: string;
  requires: Skill[];
  userId: string | null;
  swap: boolean;
}

export interface VetTrip {
  catId: string;
  reason: string;
  carrier: string;
  clinic: string;
  address: string;
  phone: string;
  pickup: string;
  appointment: string;
  bring: string;
}

export interface Shift {
  id: string;
  type: ShiftType;
  day: number; // 0 = Monday 14 Dec 2026
  start?: string;
  end?: string;
  spots: Spot[];
  cats: string[];
  vet?: VetTrip;
  notified?: boolean;
}

export const SKILL_LABEL: Record<Skill, string> = {
  feeding: 'Feeding',
  cleaning: 'Cleaning',
  medication: 'Medication',
  adoption: 'Adoption visits',
  driving: 'Driving',
};

export const USERS: User[] = [
  {
    id: 'liisa',
    name: 'Liisa Korhonen',
    first: 'Liisa',
    role: 'coordinator',
    roleLabel: 'Coordinator',
    tagline: 'Fills the shift list and finds cover',
    skills: ['feeding', 'cleaning', 'medication', 'adoption', 'driving'],
    color: '#6A55E0',
  },
  {
    id: 'aino',
    name: 'Aino Virtanen',
    first: 'Aino',
    role: 'student',
    roleLabel: 'Student volunteer',
    tagline: 'Free hours change every week',
    skills: ['feeding', 'cleaning', 'medication', 'adoption'],
    color: '#E8693A',
  },
  {
    id: 'pirkko',
    name: 'Pirkko Mäkinen',
    first: 'Pirkko',
    role: 'retired',
    roleLabel: 'Retired volunteer',
    tagline: 'Every Tuesday morning',
    skills: ['feeding', 'cleaning', 'medication'],
    color: '#1C9A73',
    largeText: true,
  },
  {
    id: 'mikko',
    name: 'Mikko Laine',
    first: 'Mikko',
    role: 'driver',
    roleLabel: 'Volunteer driver',
    tagline: 'Only vet trips',
    skills: ['driving'],
    color: '#178A9E',
  },
  {
    id: 'noah',
    name: 'Noah Berg',
    first: 'Noah',
    role: 'new',
    roleLabel: 'New volunteer',
    tagline: 'Not yet trained for medication',
    skills: ['feeding', 'cleaning', 'adoption'],
    color: '#D9467A',
  },
  // Other volunteers (not selectable, they fill the roster)
  { id: 'emma', name: 'Emma Nieminen', first: 'Emma', role: 'regular', roleLabel: 'Volunteer', tagline: '', skills: ['feeding', 'cleaning', 'medication', 'adoption'], color: '#C9820F' },
  { id: 'juha', name: 'Juha Heikkinen', first: 'Juha', role: 'regular', roleLabel: 'Volunteer', tagline: '', skills: ['feeding', 'cleaning', 'medication'], color: '#5B7CE6' },
  { id: 'sanna', name: 'Sanna Lehtonen', first: 'Sanna', role: 'regular', roleLabel: 'Volunteer', tagline: '', skills: ['feeding', 'cleaning', 'medication', 'adoption'], color: '#9B59B6' },
  { id: 'ville', name: 'Ville Salo', first: 'Ville', role: 'regular', roleLabel: 'Volunteer', tagline: '', skills: ['feeding', 'cleaning', 'medication', 'driving'], color: '#2E8B57' },
  { id: 'olli', name: 'Olli Rantanen', first: 'Olli', role: 'regular', roleLabel: 'Volunteer', tagline: '', skills: ['feeding', 'cleaning', 'adoption'], color: '#B5651D' },
];

export const PROFILE_IDS = ['liisa', 'aino', 'pirkko', 'mikko', 'noah'];

export const CATS: Cat[] = [
  { id: 'miro', name: 'Miro', look: 'Orange tabby', color: '#F2994A', note: 'Bites when picked up. Use the towel.', kind: 'warning' },
  { id: 'patka', name: 'Pätkä', look: 'Calico', color: '#B07A57', note: 'Medicine at 18:00: half a tablet in wet food.', kind: 'medication' },
  { id: 'kuura', name: 'Kuura', look: 'Grey', color: '#8E9AAF', note: 'Kidney diet: blue bowl only.', kind: 'diet' },
  { id: 'ressu', name: 'Ressu', look: 'Senior, black & white', color: '#4A4A5A', note: 'Senior cat, soft food only.', kind: 'diet' },
  { id: 'lumi', name: 'Lumi', look: 'White', color: '#D6CFC7', note: 'Shy. Let visitors sit and wait. Ready for adoption.', kind: 'info' },
  { id: 'nappi', name: 'Nappi', look: 'Black', color: '#2A2238', note: 'Loves everyone. Ready for adoption.', kind: 'info' },
];

export const DAYS = [
  { short: 'Mon', long: 'Monday', date: 14 },
  { short: 'Tue', long: 'Tuesday', date: 15 },
  { short: 'Wed', long: 'Wednesday', date: 16 },
  { short: 'Thu', long: 'Thursday', date: 17 },
  { short: 'Fri', long: 'Friday', date: 18 },
  { short: 'Sat', long: 'Saturday', date: 19 },
  { short: 'Sun', long: 'Sunday', date: 20 },
];

export const SHIFT_META: Record<
  ShiftType,
  { title: string; short: string; start: string; end: string; icon: string; gradient: [string, string]; tint: string; color: string; tasks: string[] }
> = {
  morning: {
    title: 'Morning feeding & cleaning',
    short: 'Morning',
    start: '07:00',
    end: '10:00',
    icon: 'weather-sunset-up',
    gradient: ['#FFC07A', '#F2784B'],
    tint: '#FFF1E6',
    color: '#E8693A',
    tasks: ['Feed all cats (portions on the whiteboard)', 'Clean litter boxes', 'Fresh water and wash bowls', 'Sweep the cat rooms'],
  },
  evening: {
    title: 'Evening feeding',
    short: 'Evening',
    start: '17:00',
    end: '19:00',
    icon: 'weather-night',
    gradient: ['#A394FF', '#6A55E0'],
    tint: '#F0EDFF',
    color: '#6A55E0',
    tasks: ['Evening feeding', 'Pätkä’s medicine at 18:00 (medication spot)', 'Top up water bowls', 'Lock the outer door'],
  },
  adoption: {
    title: 'Adoption visits',
    short: 'Adoption',
    start: '09:30',
    end: '12:30',
    icon: 'home-heart',
    gradient: ['#FFA3BE', '#E2557F'],
    tint: '#FFEFF4',
    color: '#D9467A',
    tasks: ['Welcome visitors at the door', 'Introduce the cats ready for adoption', 'Fill in the visitor form'],
  },
  vet: {
    title: 'Vet trip',
    short: 'Vet trip',
    start: '10:00',
    end: '12:00',
    icon: 'car-side',
    gradient: ['#62D6C3', '#16917E'],
    tint: '#E4F6F3',
    color: '#178A78',
    tasks: ['Pick up the cat and carrier at the shelter', 'Drive to the clinic', 'Bring the cat back and tell the coordinator'],
  },
};

const CARE: Skill[] = ['feeding', 'cleaning'];

let n = 0;
const spot = (label: string, requires: Skill[], userId: string | null = null, swap = false): Spot => ({
  id: `spot-${++n}`,
  label,
  requires,
  userId,
  swap,
});

const morning = (day: number, a: string | null, b: string | null, swapA = false): Shift => ({
  id: `d${day}-morning`,
  type: 'morning',
  day,
  spots: [spot('Feeding & cleaning', CARE, a, swapA), spot('Feeding & cleaning', CARE, b)],
  cats: ['miro', 'kuura', 'ressu'],
});

const evening = (day: number, feeder: string | null, med: string | null): Shift => ({
  id: `d${day}-evening`,
  type: 'evening',
  day,
  spots: [spot('Feeding', CARE, feeder), spot('Medication', ['feeding', 'medication'], med)],
  cats: ['patka', 'miro', 'kuura'],
});

const adoption = (day: number, a: string | null, b: string | null): Shift => ({
  id: `d${day}-adoption`,
  type: 'adoption',
  day,
  spots: [spot('Adoption host', ['adoption'], a), spot('Adoption host', ['adoption'], b)],
  cats: ['lumi', 'nappi'],
});

export const INITIAL_SHIFTS: Shift[] = [
  // Monday
  morning(0, 'emma', 'juha'),
  evening(0, 'sanna', null),
  // Tuesday
  morning(1, 'pirkko', null),
  {
    id: 'd1-vet',
    type: 'vet',
    day: 1,
    start: '10:00',
    end: '12:00',
    spots: [spot('Driver', ['driving'], 'mikko')],
    cats: ['patka'],
    vet: {
      catId: 'patka',
      reason: 'Thyroid check-up',
      carrier: 'Large grey carrier (opens on top), shelf B',
      clinic: 'Kissakulma Vet Clinic',
      address: 'Savilahdenkatu 12, 50100 Mikkeli',
      phone: '+358 40 123 4567',
      pickup: '10:00',
      appointment: '10:30',
      bring: 'Medication list (red folder by the door)',
    },
  },
  evening(1, 'ville', 'aino'),
  // Wednesday
  morning(2, 'aino', 'olli', true),
  evening(2, null, null),
  // Thursday
  morning(3, 'juha', null),
  {
    id: 'd3-vet',
    type: 'vet',
    day: 3,
    start: '13:30',
    end: '15:30',
    spots: [spot('Driver', ['driving'], null)],
    cats: ['miro'],
    vet: {
      catId: 'miro',
      reason: 'Yearly vaccination',
      carrier: 'Small blue carrier + thick towel (he bites)',
      clinic: 'Saimaa Animal Hospital',
      address: 'Graanintie 5, 50190 Mikkeli',
      phone: '+358 40 765 4321',
      pickup: '13:30',
      appointment: '14:00',
      bring: 'Vaccination card (red folder by the door)',
    },
  },
  evening(3, 'noah', 'sanna'),
  // Friday
  morning(4, 'emma', 'ville'),
  evening(4, 'olli', null),
  // Saturday
  morning(5, null, null),
  adoption(5, 'aino', null),
  evening(5, 'juha', 'emma'),
  // Sunday
  morning(6, 'sanna', 'olli'),
  adoption(6, null, null),
  evening(6, null, 'ville'),
];
