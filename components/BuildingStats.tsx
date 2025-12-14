import React from 'react';
import { SolarInsights } from '../types';
import { Ruler, Compass, Sun, Box } from 'lucide-react';

interface BuildingStatsProps {
  insights: SolarInsights;
}

export const BuildingStats: React.FC<BuildingStatsProps> = ({ insights }) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden mt-8 animate-fadeIn">
      <div className="bg-gradient-to-r from-sky-500 to-blue-600 px-6 py-4 flex items-center justify-between">
        <h2 className="text-xl font-bold text-white flex items-center">
          <Sun className="w-5 h-5 mr-2" />
          Satellite Building Analysis
        </h2>
        <span className="text-xs text-blue-100 bg-blue-700/30 px-2 py-1 rounded">Google Solar API</span>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Dimensions */}
        <div className="bg-sky-50 rounded-xl p-4 border border-sky-100">
            <div className="flex items-center mb-2">
                <div className="p-2 bg-white rounded-lg shadow-sm mr-3">
                    <Ruler className="w-5 h-5 text-sky-600" />
                </div>
                <span className="text-sm font-semibold text-gray-700">Roof Dimensions</span>
            </div>
            
            {insights.dimensions ? (
                <div className="mt-2">
                    <p className="text-2xl font-bold text-gray-900">
                        {Math.round(insights.dimensions.lengthFeet)}' <span className="text-gray-400 text-lg">x</span> {Math.round(insights.dimensions.widthFeet)}'
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                        Approx {insights.dimensions.lengthMeters.toFixed(1)}m x {insights.dimensions.widthMeters.toFixed(1)}m
                    </p>
                </div>
            ) : (
                <p className="text-gray-500 text-sm mt-2">Dimensions unavailable</p>
            )}
            <div className="mt-3 pt-3 border-t border-sky-100 flex justify-between items-center">
                <span className="text-xs text-gray-500">Total Area</span>
                <span className="text-sm font-bold text-sky-700">{Math.round(insights.roofAreaSqFt).toLocaleString()} sqft</span>
            </div>
        </div>

        {/* Orientation */}
        <div className="bg-orange-50 rounded-xl p-4 border border-orange-100">
            <div className="flex items-center mb-2">
                <div className="p-2 bg-white rounded-lg shadow-sm mr-3">
                    <Compass className="w-5 h-5 text-orange-600" />
                </div>
                <span className="text-sm font-semibold text-gray-700">Orientation</span>
            </div>
            <div className="mt-2">
                <p className="text-xl font-bold text-gray-900">
                    {insights.primaryOrientation}
                </p>
                <div className="flex items-center mt-1 space-x-2">
                    <span className="text-xs bg-orange-200 text-orange-800 px-1.5 py-0.5 rounded">
                        {Math.round(insights.azimuthDegrees)}°
                    </span>
                    <span className="text-xs text-gray-500">Azimuth</span>
                </div>
            </div>
            <div className="mt-3 pt-3 border-t border-orange-100 flex justify-between items-center">
                <span className="text-xs text-gray-500">Roof Pitch</span>
                <span className="text-sm font-bold text-orange-700">
                    {insights.pitchDegrees < 10 ? "Flat" : `${Math.round(insights.pitchDegrees)}° Slope`}
                </span>
            </div>
        </div>

        {/* Solar Potential */}
        <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
            <div className="flex items-center mb-2">
                <div className="p-2 bg-white rounded-lg shadow-sm mr-3">
                    <Sun className="w-5 h-5 text-emerald-600" />
                </div>
                <span className="text-sm font-semibold text-gray-700">Solar Potential</span>
            </div>
            <div className="mt-2">
                <p className="text-2xl font-bold text-gray-900">
                    {insights.maxPanelCount} Panels
                </p>
                <p className="text-xs text-gray-500 mt-1">
                    Max capacity based on roof area
                </p>
            </div>
            <div className="mt-3 pt-3 border-t border-emerald-100 flex justify-between items-center">
                <span className="text-xs text-gray-500">Sun Hours/Yr</span>
                <span className="text-sm font-bold text-emerald-700">{Math.round(insights.maxSunlightHoursPerYear).toLocaleString()} hr</span>
            </div>
        </div>

      </div>
    </div>
  );
};