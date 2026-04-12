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
