import React, { useState } from 'react';
import { BillUploader } from './components/BillUploader';
import { ExtractedInfo } from './components/ExtractedInfo';
import { MapView } from './components/MapView';
import { BuildingStats } from './components/BuildingStats';
import { extractBillData, resolveAddressLocation } from './services/gemini';
import { getBuildingInsights } from './services/solar';
import { BillData } from './types';
import { Zap, AlertCircle, MapPinCheck, Satellite } from 'lucide-react';

export default function App() {
  const [data, setData] = useState<BillData | null>(null);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [analyzingBuilding, setAnalyzingBuilding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (file: File) => {
    setLoading(true);
    setError(null);
    setData(null);
    setLocating(false);
    setAnalyzingBuilding(false);

    try {
      // Step 1: Extract Bill Data (Text)
      const extractedData = await extractBillData(file);
      setData(extractedData);
      setLoading(false);

      // Step 2: Verify Location (Map)
      if (extractedData.address) {
        setLocating(true);
        let locationData = null;
        try {
          locationData = await resolveAddressLocation(extractedData.address);
          if (locationData) {
            setData(prev => prev ? ({ ...prev, geoLocation: locationData }) : null);
          }
        } catch (locErr) {
          console.error("Could not resolve specific location", locErr);
        } finally {
          setLocating(false);
        }

        // Step 3: Fetch Building Insights (Solar & Elevation)
        if (locationData && locationData.lat && locationData.lng) {
            setAnalyzingBuilding(true);
            try {
                const solarInsights = await getBuildingInsights(locationData.lat, locationData.lng);
                if (solarInsights) {
                    setData(prev => prev ? ({ ...prev, solarInsights }) : null);
                }
            } catch (solarErr) {
                console.error("Could not fetch solar insights", solarErr);
            } finally {
                setAnalyzingBuilding(false);
            }
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to extract data. Please try again with a clearer image.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
                <Zap className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">BillExtract <span className="text-indigo-600">AI</span></h1>
          </div>
          <div className="text-sm text-gray-500 hidden sm:block">
            Powered by Gemini 2.5 Flash
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Hero Text */}
        {!data && !loading && (
            <div className="text-center mb-10 mt-4">
                <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl mb-4">
                    Instantly Analyze Electricity Bills
                </h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                    Upload a photo of any Indian electricity bill. We'll extract the details, pinpoint the building, and calculate dimensions using satellite data.
                </p>
            </div>
        )}

        {/* Upload Section */}
        <BillUploader onFileSelect={handleFileSelect} isLoading={loading} />

        {/* Progress States */}
        {!loading && (locating || analyzingBuilding) && (
           <div className="max-w-xl mx-auto mb-8 p-4 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-center text-blue-700">
              {locating ? (
                  <>
                    <MapPinCheck className="w-5 h-5 mr-2 animate-bounce" />
                    <span className="font-medium">Pinpointing exact building location on Maps...</span>
                  </>
              ) : (
                  <>
                    <Satellite className="w-5 h-5 mr-2 animate-spin-slow" />
                    <span className="font-medium">Analyzing building dimensions & orientation...</span>
                  </>
              )}
           </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="max-w-xl mx-auto mb-8 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start text-red-700 animate-fadeIn">
            <AlertCircle className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
            <div>
                <p className="font-semibold">Extraction Failed</p>
                <p className="text-sm mt-1 opacity-90">{error}</p>
            </div>
          </div>
        )}

        {/* Results Section */}
        {data && (
          <div className="animate-fadeIn space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="h-full">
                    <ExtractedInfo data={data} />
                </div>
                <div className="h-full min-h-[500px]">
                    <MapView 
                    address={data.address} 
                    plotArea={data.plotArea} 
                    geoLocation={data.geoLocation}
                    />
                </div>
            </div>

            {/* New Building Stats Section */}
            {data.solarInsights && (
                <BuildingStats insights={data.solarInsights} />
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto py-8 text-center text-gray-400 text-sm">
        <p>&copy; {new Date().getFullYear()} BillExtract AI. Not affiliated with any electricity board.</p>
      </footer>
    </div>
  );
}