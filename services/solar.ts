import { SolarInsights } from "../types";

const API_KEY = "AIzaSyDG8q-XGX4G7JGdiztdCk2OAXGatmKj8FA";

// Helper to convert degrees to cardinal direction
const getCardinalDirection = (azimuth: number): string => {
  const directions = ['North', 'North-East', 'East', 'South-East', 'South', 'South-West', 'West', 'North-West'];
  const index = Math.round(((azimuth %= 360) < 0 ? azimuth + 360 : azimuth) / 45) % 8;
  return directions[index];
};

// Haversine distance for rough bounding box dimensions
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371e3; // metres
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
          Math.cos(φ1) * Math.cos(φ2) *
          Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return R * c;
};

export const getBuildingInsights = async (lat: number, lng: number): Promise<SolarInsights | null> => {
  if (!API_KEY) {
    console.error("API Key missing for Solar API");
    return null;
  }

  try {
    // 1. Fetch Solar Building Insights
    // https://developers.google.com/maps/documentation/solar/building-insights
    const solarUrl = `https://solar.googleapis.com/v1/buildingInsights:findClosest?location.latitude=${lat}&location.longitude=${lng}&requiredQuality=HIGH&key=${API_KEY}`;
    
    const solarRes = await fetch(solarUrl);
    if (!solarRes.ok) {
        console.warn(`Solar API Error: ${solarRes.status} ${solarRes.statusText}`);
        return null; // Building might not be found or API not enabled
    }
    
    const solarData = await solarRes.json();
    
    // Check if we got valid data
    if (!solarData.solarPotential) return null;

    const stats = solarData.solarPotential;
    const wholeRoof = stats.wholeRoofStats;
    const roofSegments = stats.roofSegmentStats || [];

    // 2. Determine Primary Orientation (Segment with largest area)
    let primarySegment = roofSegments[0];
    if (roofSegments.length > 0) {
        primarySegment = roofSegments.reduce((prev: any, current: any) => 
            (prev.stats.areaMeters2 > current.stats.areaMeters2) ? prev : current
        );
    }

    const azimuth = primarySegment?.azimuthDegrees || 0;
    const pitch = primarySegment?.pitchDegrees || 0;
    const roofAreaM2 = wholeRoof.areaMeters2;
    
    // 3. Calculate Dimensions from Bounding Box
    let dimensions = undefined;
    if (solarData.boundingBox && solarData.boundingBox.sw && solarData.boundingBox.ne) {
        const sw = solarData.boundingBox.sw;
        const ne = solarData.boundingBox.ne;
        
        // Calculate approx width (West to East)
        const widthMeters = calculateDistance(sw.latitude, sw.longitude, sw.latitude, ne.longitude);
        // Calculate approx length (South to North)
        const lengthMeters = calculateDistance(sw.latitude, sw.longitude, ne.latitude, sw.longitude);
        
        dimensions = {
            widthMeters: widthMeters,
            lengthMeters: lengthMeters,
            widthFeet: widthMeters * 3.28084,
            lengthFeet: lengthMeters * 3.28084
        };
    }

    return {
        roofAreaSqM: roofAreaM2,
        roofAreaSqFt: roofAreaM2 * 10.7639,
        maxSunlightHoursPerYear: stats.maxSunshineHoursPerYear,
        maxPanelCount: stats.maxArrayPanelsCount,
        azimuthDegrees: azimuth,
        primaryOrientation: getCardinalDirection(azimuth),
        pitchDegrees: pitch,
        dimensions: dimensions
    };

  } catch (error) {
    console.error("Error fetching building insights:", error);
    return null;
  }
};