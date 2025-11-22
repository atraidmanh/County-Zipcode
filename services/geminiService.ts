import type { UserLocation, SearchResult, GroundingSource } from '../types';

/**
 * Mock implementation of address info fetching.
 * Parses the input string using simple heuristics and returns mock data.
 */
export const fetchAddressInfo = async (addressInput: string, userLocation: UserLocation | null): Promise<{ results: SearchResult[], sources: GroundingSource[] }> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800));

  const lines = addressInput.split(/[\n;]+/).map(line => line.trim()).filter(line => line.length > 0);

  const results: SearchResult[] = lines.map(originalAddress => {
    // Simple parsing logic to try and extract address components
    // Expecting format roughly like: "123 Main St, City, State 12345"
    
    // Remove any trailing periods
    const cleanAddress = originalAddress.replace(/\.$/, '');
    const parts = cleanAddress.split(',').map(p => p.trim());

    let streetAddress = '';
    let city = '';
    let state = '';
    let zipCode = '';
    let county = 'Mock County'; // Placeholder

    if (parts.length >= 3) {
        // Assuming: Street, City, State Zip
        streetAddress = parts[0];
        city = parts[1];
        
        const stateZipPart = parts[2];
        const stateZipMatch = stateZipPart.match(/([A-Za-z\s]+)\s+(\d{5}(-\d{4})?)/);
        
        if (stateZipMatch) {
            state = stateZipMatch[1].trim();
            zipCode = stateZipMatch[2];
        } else {
            state = stateZipPart;
            zipCode = 'N/A';
        }
    } else if (parts.length === 2) {
        // Assuming: Street, City (State/Zip missing) or City, State
        streetAddress = parts[0];
        city = parts[1];
        state = 'XX';
        zipCode = 'N/A';
    } else {
        // Just treat the whole thing as street
        streetAddress = parts[0];
        city = 'Unknown';
        state = 'XX';
        zipCode = 'N/A';
    }

    // Check if it looks vaguely valid (has some length)
    if (originalAddress.length < 5) {
         return {
            originalAddress,
            addressInfo: null,
            error: "Address too short or invalid format."
        };
    }

    return {
        originalAddress,
        addressInfo: {
            streetAddress,
            city,
            state,
            zipCode,
            county: `${city} County (Simulated)`
        }
    };
  });

  // Return some mock sources
  const sources: GroundingSource[] = [
      { uri: "https://tools.usps.com/go/ZipLookupAction!input.action", title: "USPS ZIP Code Lookup (Simulation)" },
      { uri: "https://www.google.com/maps", title: "Google Maps (Simulation)" }
  ];

  return { results, sources };
};
