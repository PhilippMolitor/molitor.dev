export type WebstreamDerivative = {
  fileSize: string;
  checksum: string;
  width: string;
  height: string;
};

export type WebstreamPhoto = {
  photoGuid: string;
  caption?: string;
  dateCreated?: string | number;
  batchDateCreated?: string | number;
  derivatives: Record<string, WebstreamDerivative>;
};

export type WebstreamResponse = {
  streamName?: string;
  streamCtag?: string;
  photos?: WebstreamPhoto[];
};

export type WebassetLocation = {
  scheme: string;
  hosts: string[];
};

export type WebassetItem = {
  url_expiry: string;
  url_location: string;
  url_path: string;
};

export type WebasseturlsResponse = {
  locations: Record<string, WebassetLocation>;
  items: Record<string, WebassetItem>;
};
