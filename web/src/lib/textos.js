// Escolhe a forma da palavra pela quantidade: 1 → singular; 0 e 2+ → plural.
export const plural = (quantidade, singular, formaPlural) =>
  quantidade === 1 ? singular : formaPlural;
