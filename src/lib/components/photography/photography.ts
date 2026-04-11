export type PhotographyImage = {
  thumbnail: string;
  original: string;
};

export type PhotographyMetadata = {
  camera?: string;
  lens?: string;
  location?: string;
  date?: Date;
};

export type PhotographyItem = {
  id: string;
  image: PhotographyImage;
  title: string;
  metadata?: PhotographyMetadata;
};

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
