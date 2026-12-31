export const affiliations = {
  friendly: 'Aliada',
  hostile: 'Enemiga',
  neutral: 'Neutral',
  unknown: 'Desconocida',
} as const;
export type Affiliation = keyof typeof affiliations;
export const affiliationOptions = Object.entries(affiliations);
