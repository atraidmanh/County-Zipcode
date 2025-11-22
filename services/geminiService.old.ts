import { GoogleGenAI } from "@google/genai";
import type { UserLocation, SearchResult, GroundingSource } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const cleanJsonString = (str: string): string => {
  const cleaned = str.replace(/```json/g, '').replace(/```/g, '');
  return cleaned.trim();
};


export const fetchAddressInfo = async (addressInput: string, userLocation: UserLocation | null): Promise<{ results: SearchResult[], sources: GroundingSource[] }> => {
  const model = "gemini-2.5-flash";
  
  const prompt = `
    You are an expert US address validation and information retrieval system.
    The following text contains one or more US addresses, potentially separated by newlines, commas, or semicolons.
    First, identify each distinct address from the text. Then, for each identified address:
    1. Validate and standardize it.
    2. If the address is valid, provide its full details including standardized street address, city, state, ZIP code, and county.
    3. If an address is invalid or cannot be found, indicate this with an error message.

    Address Text:
    "${addressInput}"

    Respond ONLY with a single valid JSON array in the following format. Each object in the array must correspond to an address you identified from the input text.

    [
      {
        "originalAddress": "The original address string as you identified it from the input",
        "addressInfo": {
          "streetAddress": "string (standardized)",
          "city": "string",
          "state": "string",
          "zipCode": "string",
          "county": "string"
        },
        "error": null
      },
      {
        "originalAddress": "An invalid address from the list",
        "addressInfo": null,
        "error": "A brief explanation why it's invalid (e.g., 'Address not found or invalid')."
      }
    ]
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }, { googleSearch: {} }],
        ...(userLocation && {
          toolConfig: {
            retrievalConfig: {
              latLng: {
                latitude: userLocation.latitude,
                longitude: userLocation.longitude,
              },
            },
          },
        }),
      },
    });

    const rawText = response.text;
    const cleanedText = cleanJsonString(rawText);
    const results: SearchResult[] = JSON.parse(cleanedText);

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources: GroundingSource[] = groundingChunks
      .map((chunk: any) => {
        if (chunk.web) {
          return { uri: chunk.web.uri, title: chunk.web.title };
        }
        if (chunk.maps) {
          return { uri: chunk.maps.uri, title: chunk.maps.title };
        }
        return null;
      })
      .filter((source: GroundingSource | null): source is GroundingSource => source !== null && !!source.uri && !!source.title);
    
    const uniqueSources = Array.from(new Map(sources.map(s => [s.uri, s])).values());

    return { results, sources: uniqueSources };
  } catch (error) {
    console.error("Error fetching address info:", error);
    if (error instanceof SyntaxError) {
      throw new Error("Failed to parse address data from the AI. The format might be incorrect.");
    }
    throw new Error("Could not retrieve address information. Please check the address(es) and try again.");
  }
};