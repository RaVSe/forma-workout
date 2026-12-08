import type { EquipmentType, MuscleGroup } from '../types/workout';

export interface MuscleMeta {
  id: MuscleGroup;
  label: string;
  shortLabel: string;
  pastelBg: string;
  pastelBorder: string;
  accentColor: string;
  dotColor: string;
}

export const MUSCLE_GROUPS: MuscleMeta[] = [
  {
    id: 'chest',
    label: 'Грудь',
    shortLabel: 'Грудь',
    pastelBg: '#FCEEE8',
    pastelBorder: '#F7D4C6',
    accentColor: '#C96F53',
    dotColor: '#E99A7E',
  },
  {
    id: 'back',
    label: 'Спина',
    shortLabel: 'Спина',
    pastelBg: '#E8F2FC',
    pastelBorder: '#C7DFF8',
    accentColor: '#4A7FB5',
    dotColor: '#7CB0E4',
  },
  {
    id: 'legs',
    label: 'Ноги',
    shortLabel: 'Ноги',
    pastelBg: '#E6F6EF',
    pastelBorder: '#BFE8D6',
    accentColor: '#3E8B6E',
    dotColor: '#6DC4A3',
  },
  {
    id: 'glutes',
    label: 'Ягодицы',
    shortLabel: 'Ягодицы',
    pastelBg: '#FBEBF3',
    pastelBorder: '#F4CCE0',
    accentColor: '#B55D88',
    dotColor: '#DF8DB6',
  },
  {
    id: 'shoulders',
    label: 'Плечи',
    shortLabel: 'Плечи',
    pastelBg: '#EFEAFC',
    pastelBorder: '#D8CCF7',
    accentColor: '#6D56B0',
    dotColor: '#9E8AE0',
  },
  {
    id: 'biceps',
    label: 'Бицепс',
    shortLabel: 'Бицепс',
    pastelBg: '#E7F5F8',
    pastelBorder: '#BFE4EC',
    accentColor: '#3C8596',
    dotColor: '#70BACC',
  },
  {
    id: 'triceps',
    label: 'Трицепс',
    shortLabel: 'Трицепс',
    pastelBg: '#FBF4E4',
    pastelBorder: '#F2DFB6',
    accentColor: '#A97D32',
    dotColor: '#DBB262',
  },
  {
    id: 'core',
    label: 'Пресс и кор',
    shortLabel: 'Пресс',
    pastelBg: '#EFF6E8',
    pastelBorder: '#D3E8BF',
    accentColor: '#5B873C',
    dotColor: '#90BC6E',
  },
  {
    id: 'calves_forearms',
    label: 'Икры и предплечья',
    shortLabel: 'Икры/Руки',
    pastelBg: '#F2F0F7',
    pastelBorder: '#DDD8EB',
    accentColor: '#6A6385',
    dotColor: '#9D95BA',
  },
  {
    id: 'cardio',
    label: 'Кардио',
    shortLabel: 'Кардио',
    pastelBg: '#FCECEF',
    pastelBorder: '#F6CCD3',
    accentColor: '#BD586B',
    dotColor: '#E58A9B',
  },
];

export const MUSCLE_META_MAP: Record<MuscleGroup, MuscleMeta> = MUSCLE_GROUPS.reduce(
  (acc, m) => {
    acc[m.id] = m;
    return acc;
  },
  {} as Record<MuscleGroup, MuscleMeta>
);

export const EQUIPMENT_LABELS: Record<EquipmentType, string> = {
  barbell: 'Штанга',
  dumbbell: 'Гантели',
  machine: 'Тренажер',
  cable: 'Блок',
  bodyweight: 'Свой вес',
  kettlebell: 'Гиря',
  cardio_machine: 'Кардио',
};

export const EQUIPMENT_LIST: { id: EquipmentType; label: string }[] = [
  { id: 'barbell', label: 'Штанга' },
  { id: 'dumbbell', label: 'Гантели' },
  { id: 'machine', label: 'Тренажер' },
  { id: 'cable', label: 'Блок' },
  { id: 'bodyweight', label: 'Свой вес' },
  { id: 'kettlebell', label: 'Гиря' },
  { id: 'cardio_machine', label: 'Кардио' },
];
