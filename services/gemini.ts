import { GoogleGenAI, Type } from "@google/genai";
import { BillData, GeoLocation } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = async (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const base64Data = base64String.split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const extractBillData = async (file: File): Promise<BillData> => {
  const imagePart = await fileToGenerativePart(file);

  const prompt = `
    Analyze this Indian electricity bill image. 
    Extract the following details carefully:
    - Consumer Name
    - Billing Date (or Bill Date)
    - Due Date
    - Units Consumed (Total units)
    - Total Amount Payable
    - Rate per Unit (if explicitly stated, otherwise calculate roughly or put 'N/A')
    - Full Service Address (Include as much detail as possible: House number, Building, Street, Area, City, Pincode)
    - Service Provider Name (e.g., BESCOM, TATA Power, Adani, etc.)
    - Sanctioned Load: Look for "Sanctioned Load", "SL", "Conn Load". usually in KW or HP.
    - Plot Area / Premise Area:
      - Look specifically for "Sqft", "Sq. Mtr", "Area". 
      - **DO NOT** use the Sanctioned Load (KW/HP) as the Area. 
      - If an area is found (e.g. 1000 Sqft), calculate an approximate rectangular dimension in feet (e.g. "1000 Sqft (Approx 25ft x 40ft)").
      - If no explicit area is found, leave it empty.
    
    Ensure the address is extracted as completely as possible.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: {
      parts: [imagePart, { text: prompt }],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          consumerName: { type: Type.STRING },
          billingDate: { type: Type.STRING },
          dueDate: { type: Type.STRING },
          unitsConsumed: { type: Type.STRING },
          totalAmount: { type: Type.STRING },
          ratePerUnit: { type: Type.STRING },
          address: { type: Type.STRING },
          provider: { type: Type.STRING },
          sanctionedLoad: { type: Type.STRING },
          plotArea: { type: Type.STRING },
        },
        required: ["consumerName", "totalAmount", "address"],
      },
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("No data returned from Gemini.");
  }

  try {
    return JSON.parse(text) as BillData;
  } catch (e) {
    console.error("Failed to parse JSON", e);
    throw new Error("Failed to parse extracted data.");
  }
};

export const resolveAddressLocation = async (address: string): Promise<GeoLocation | null> => {
  if (!address || address.length < 5) return null;

  // We use a specific prompt to clean the address before searching
  // This helps when the bill has "1, Building Name" or phone numbers mixed in
  const prompt = `
    I have a raw address string from an Indian electricity bill: "${address}".
    
    1. Identify the specific Building Name (e.g., "Kanishk Apartment") and Locality (e.g., "Kshire Colony"). 
    2. **Discard** phone numbers (like "MNO-942..."), flat numbers (like "1,"), and administrative prefixes (like "Ta:", "Dt:").
    3. Construct a clean, high-probability search query (e.g., "Kanishk Apartment, Kshire Colony, Dhule").
    4. Use the Google Maps tool with this *clean query* to find the precise building location.
    
    Return a JSON object:
    \`\`\`json
    {
      "lat": number,
      "lng": number,
      "formattedAddress": "Official Maps Address", 
      "searchQueryUsed": "The clean query you used"
    }
    \`\`\`
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { text: prompt },
      config: {
        tools: [{ googleMaps: {} }],
      },
    });

    const text = response.text;
    if (!text) return null;

    // Extract JSON from markdown code block or raw text
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as GeoLocation;
    }
    return null;
  } catch (error) {
    console.error("Location resolution failed:", error);
    return null;
  }
};