import type { UserLocation, SearchResult, GroundingSource } from '../types';

// Mock service to replace GoogleGenAI

export const fetchAddressInfo = async (addressInput: string, userLocation: UserLocation | null): Promise<{ results: SearchResult[], sources: GroundingSource[] }> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800));

  // Split input by newlines, commas, or semicolons
  const addresses = addressInput.split(/[\n,;]+/).map(a => a.trim()).filter(a => a.length > 0);

  const results: SearchResult[] = addresses.map(address => {
    // Simple mock logic to demonstrate error handling
    if (address.length < 5) {
        return {
            originalAddress: address,
            addressInfo: null,
            error: 'Address too short to be valid (Mock Validation)'
        };
    }
    
    if (address.toLowerCase().includes('error') || address.toLowerCase().includes('invalid')) {
      return {
        originalAddress: address,
        addressInfo: null,
        error: 'Address not found or invalid (Mock Error)'
      };
    }

    return {
      originalAddress: address,
      addressInfo: {
        streetAddress: address, // In a real mock, we might parse this better
        city: "Springfield",
        state: "IL",
        zipCode: "62704",
        county: "Sangamon County"
      },
      error: undefined
    };
  });

  const sources: GroundingSource[] = [
    { uri: "https://maps.google.com", title: "Google Maps (Mock)" },
    { uri: "https://www.usps.com", title: "USPS (Mock)" }
  ];

  return { results, sources };
};
