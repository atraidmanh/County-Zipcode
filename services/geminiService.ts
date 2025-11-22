import type { UserLocation, SearchResult, GroundingSource } from '../types';

// Mock data to simulate API behavior without actual calls
const MOCK_DELAY_MS = 1000;

export const fetchAddressInfo = async (addressInput: string, userLocation: UserLocation | null): Promise<{ results: SearchResult[], sources: GroundingSource[] }> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, MOCK_DELAY_MS));

  // Split by newlines or semicolons to handle multiple addresses
  const addresses = addressInput.split(/[\n;]+/).map(a => a.trim()).filter(a => a.length > 0);

  const results: SearchResult[] = addresses.map(addr => {
    // Simple mock logic: if address is very short, mark as invalid
    if (addr.length < 5) {
        return {
            originalAddress: addr,
            addressInfo: null,
            error: "Address too short or invalid (Mock validation)"
        };
    }

    // Attempt to parse simply (very naive mock parsing)
    // Heuristic: Try to split by comma. 
    // If 3 parts: Street, City, State Zip
    // If < 3 parts: Use whole string as Street, make up the rest.
    const parts = addr.split(',').map(p => p.trim());
    
    let street = parts[0];
    let city = "Mock City";
    let state = "MK";
    let zip = "00000";
    let county = "Mock County";

    if (parts.length >= 3) {
        city = parts[1];
        // Try to parse state and zip from the last part
        const stateZip = parts[2];
        const stateZipParts = stateZip.split(/\s+/);
        if (stateZipParts.length >= 2) {
             state = stateZipParts[0];
             zip = stateZipParts[stateZipParts.length - 1];
        } else {
             state = stateZip;
        }
    } else if (parts.length === 2) {
        city = parts[1];
    }

    // Randomly assign a county for demo purposes if not "real"
    const mockCounties = ["Fairfax County", "Montgomery County", "Cook County", "Maricopa County", "Orange County"];
    county = mockCounties[Math.floor(Math.random() * mockCounties.length)];

    return {
      originalAddress: addr,
      addressInfo: {
        streetAddress: street,
        city: city,
        state: state,
        zipCode: zip,
        county: county
      },
      error: null
    };
  });

  const sources: GroundingSource[] = [
      { uri: "https://maps.google.com", title: "Google Maps (Mock)" },
      { uri: "https://www.usps.com", title: "USPS (Mock)" }
  ];

  return { results, sources };
};
