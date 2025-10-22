export interface AddressInfo {
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  county: string;
}

export interface GroundingSource {
  uri: string;
  title: string;
}

export interface SearchResult {
  originalAddress: string;
  addressInfo: AddressInfo | null; // Can be null if validation fails
  sources?: GroundingSource[]; // This will be populated later
  error?: string; // Error message if processing for this specific address fails
}

export interface UserLocation {
  latitude: number;
  longitude: number;
}
