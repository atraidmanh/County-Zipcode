import type { UserLocation, SearchResult, GroundingSource } from '../types';

// Mock sources since we aren't searching the web anymore
const MOCK_SOURCE: GroundingSource = {
  uri: "https://www.usps.com/",
  title: "USPS (Mock)"
};

export const fetchAddressInfo = async (addressInput: string, userLocation: UserLocation | null): Promise<{ results: SearchResult[], sources: GroundingSource[] }> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800));

  const lines = addressInput.split(/[\n;]+/).map(line => line.trim()).filter(line => line.length > 0);
  
  const results: SearchResult[] = lines.map(line => {
    // Very basic heuristic parsing
    // Expected format: Street, City, State Zip
    // or: Street, City, State
    
    let tempLine = line;
    
    // Regex to find Zip Code (5 digits, optional -4) at the end
    const zipRegex = /(\b\d{5}(?:-\d{4})?\b)/;
    const zipMatch = tempLine.match(zipRegex);
    let zipCode = "";
    
    if (zipMatch) {
        zipCode = zipMatch[1];
        // Remove zip from the string for further processing
        tempLine = tempLine.replace(zipMatch[0], "").trim();
    }
    
    if (tempLine.endsWith(",")) tempLine = tempLine.slice(0, -1).trim();

    // State: Look for 2 letters at the end, possibly preceded by comma
    // We assume state is the last token now
    const tokens = tempLine.split(/[\s,]+/);
    let state = "";
    
    if (tokens.length > 0) {
        const lastToken = tokens[tokens.length - 1];
        if (lastToken.length === 2 && /^[a-zA-Z]+$/.test(lastToken)) {
            state = lastToken.toUpperCase();
            // Remove state from tempLine
             // Be careful to remove only the last instance
             const lastIndex = tempLine.lastIndexOf(lastToken);
             if (lastIndex !== -1) {
                 tempLine = tempLine.substring(0, lastIndex).trim();
             }
        }
    }
    
    if (tempLine.endsWith(",")) tempLine = tempLine.slice(0, -1).trim();
    
    // City: Now assume what's left ends with city.
    // If there is a comma, assume "Street, City"
    let city = "";
    let streetAddress = "";
    
    const lastCommaIndex = tempLine.lastIndexOf(",");
    if (lastCommaIndex !== -1) {
        city = tempLine.substring(lastCommaIndex + 1).trim();
        streetAddress = tempLine.substring(0, lastCommaIndex).trim();
    } else {
         // No comma left. If we have state/zip, maybe the last word is city?
         // This is very brittle without AI or DB.
         // Let's try to take the last word as city if we parsed a state.
         if (state) {
             const parts = tempLine.split(" ");
             if (parts.length > 1) {
                 city = parts.pop() || "";
                 streetAddress = parts.join(" ");
             } else {
                 streetAddress = tempLine;
             }
         } else {
             // Just treat it all as street
             streetAddress = tempLine;
         }
    }

    // Basic validation: needs at least street
    if (streetAddress.length > 0) {
        return {
            originalAddress: line,
            addressInfo: {
                streetAddress,
                city: city || "Unknown",
                state: state || "Unknown",
                zipCode: zipCode || "Unknown",
                county: "Unknown (Offline)"
            },
            error: null
        };
    } else {
        return {
             originalAddress: line,
             addressInfo: null,
             error: "Could not parse address. Format expected: Street, City, State Zip"
        };
    }
  });

  return { results, sources: [MOCK_SOURCE] };
};
