import React from 'react';
import { MapPin, Maximize, ExternalLink, Crosshair } from 'lucide-react';
import { GeoLocation } from '../types';

interface MapViewProps {
  address: string;
  plotArea?: string;
  geoLocation?: GeoLocation;
}

export const MapView: React.FC<MapViewProps> = ({ address, plotArea, geoLocation }) => {
  // Fallback if address is empty
  if (!address) return null;

  let mapSrc = "";
  const encodedAddress = encodeURIComponent(address);

  // If we have precise coordinates, use them
  if (geoLocation && geoLocation.lat && geoLocation.lng) {
      // q=lat,lng places a marker at that exact spot
      mapSrc = `https://maps.google.com/maps?q=${geoLocation.lat},${geoLocation.lng}&t=h&z=20&ie=UTF8&iwloc=&output=embed`;
  } else {
      // Fallback to address search
      mapSrc = `https://maps.google.com/maps?q=${encodedAddress}&t=h&z=20&ie=UTF8&iwloc=&output=embed`;
  }

  const openGoogleMaps = () => {
    if (geoLocation) {
        window.open(`https://www.google.com/maps/search/?api=1&query=${geoLocation.lat},${geoLocation.lng}`, '_blank');
    } else {
        window.open(`https://www.google.com/maps/search/?api=1&query=${encodedAddress}`, '_blank');
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden h-full flex flex-col relative group">
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-4 flex justify-between items-center">
        <h2 className="text-xl font-bold text-white flex items-center">
          <MapPin className="w-5 h-5 mr-2" />
          Terrace View
        </h2>
        <button 
            onClick={openGoogleMaps}
            className="text-white/90 hover:text-white hover:bg-white/20 px-3 py-1.5 rounded-lg text-sm transition-colors flex items-center"
        >
            <ExternalLink className="w-4 h-4 mr-1.5" />
            Open Maps
        </button>
      </div>
      
      <div className="relative flex-grow min-h-[400px] w-full bg-gray-900">
         <iframe
            width="100%"
            height="100%"
            style={{ border: 0, minHeight: '400px' }}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            src={mapSrc}
            title="Building Location"
            className="absolute inset-0 w-full h-full opacity-95 hover:opacity-100 transition-opacity"
          ></iframe>
          
          <div className="absolute top-4 right-4 flex flex-col gap-2">
             <div className="bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 text-white text-xs font-medium shadow-lg">
                Zoom Level: 20x
             </div>
          </div>

          <div className="absolute bottom-4 left-4 right-4 flex flex-col gap-2">
            {plotArea && (
                <div className="bg-white/95 backdrop-blur-sm p-3 rounded-lg shadow-lg border border-white/50 text-gray-800 flex items-center animate-in slide-in-from-bottom-2">
                    <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center mr-3 flex-shrink-0">
                        <Maximize className="w-4 h-4 text-purple-600" />
                    </div>
                    <div>
                        <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Approx Dimensions</p>
                        <p className="font-bold text-sm">{plotArea}</p>
                    </div>
                </div>
            )}

            {geoLocation ? (
                 <div className="bg-emerald-50/95 backdrop-blur-sm p-3 rounded-lg shadow-sm border border-emerald-200 text-xs text-emerald-900 animate-in slide-in-from-bottom-3">
                    <div className="flex items-center mb-1">
                        <Crosshair className="w-3 h-3 mr-1 text-emerald-600" />
                        <p className="font-semibold">Exact Coordinates Found</p>
                    </div>
                    <p className="font-mono text-[10px] mb-1">{geoLocation.lat.toFixed(6)}, {geoLocation.lng.toFixed(6)}</p>
                    <p className="opacity-75 truncate">{geoLocation.formattedAddress}</p>
                </div>
            ) : (
                <div className="bg-white/90 backdrop-blur-sm p-3 rounded-lg shadow-sm border border-white/50 text-xs text-gray-600">
                    <p className="font-semibold text-gray-800 mb-1">Searching by text...</p>
                    <span className="italic truncate block">{address}</span>
                </div>
            )}
            
          </div>
      </div>
    </div>
  );
};