import React from 'react';
import { BillData } from '../types';
import { Calendar, Zap, IndianRupee, MapPin, Building, User, Maximize, MapPinCheck, BatteryCharging } from 'lucide-react';

interface ExtractedInfoProps {
  data: BillData;
}

export const ExtractedInfo: React.FC<ExtractedInfoProps> = ({ data }) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
        <h2 className="text-xl font-bold text-white flex items-center">
          <FileTextIcon className="w-5 h-5 mr-2" />
          Bill Details
        </h2>
      </div>
      
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Provider & User */}
        <div className="col-span-1 md:col-span-2 flex flex-col md:flex-row md:items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
             <div className="flex items-center mb-4 md:mb-0">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                    <Building className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Service Provider</p>
                    <p className="text-lg font-bold text-gray-900">{data.provider || "N/A"}</p>
                </div>
             </div>
             <div className="flex items-center">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mr-3">
                    <User className="w-5 h-5 text-green-600" />
                </div>
                <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Consumer Name</p>
                    <p className="text-lg font-bold text-gray-900">{data.consumerName || "N/A"}</p>
                </div>
             </div>
        </div>

        {/* Dates */}
        <div className="space-y-4">
            <InfoItem 
                icon={<Calendar className="w-4 h-4 text-orange-500" />}
                label="Billing Date"
                value={data.billingDate}
            />
             <InfoItem 
                icon={<Calendar className="w-4 h-4 text-red-500" />}
                label="Due Date"
                value={data.dueDate}
                highlight={true}
            />
        </div>

        {/* Consumption & Rates */}
        <div className="space-y-4">
            <InfoItem 
                icon={<Zap className="w-4 h-4 text-yellow-500" />}
                label="Units Consumed"
                value={data.unitsConsumed}
                suffix="kWh"
            />
             <InfoItem 
                icon={<IndianRupee className="w-4 h-4 text-teal-500" />}
                label="Rate Per Unit"
                value={data.ratePerUnit}
            />
        </div>
        
        {/* Load & Area */}
        <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
             {data.sanctionedLoad && (
                <InfoItem 
                    icon={<BatteryCharging className="w-4 h-4 text-blue-500" />}
                    label="Sanctioned Load"
                    value={data.sanctionedLoad}
                />
             )}
             
             {data.plotArea && (
                <InfoItem 
                    icon={<Maximize className="w-4 h-4 text-purple-500" />}
                    label="Plot Area"
                    value={data.plotArea}
                    highlight={false}
                />
            )}
        </div>

        {/* Total Amount - Full Width */}
        <div className="col-span-1 md:col-span-2 mt-2">
            <div className="flex items-center justify-between bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                <span className="text-indigo-900 font-medium">Total Payable Amount</span>
                <span className="text-2xl font-bold text-indigo-700 flex items-center">
                    <IndianRupee className="w-6 h-6 mr-1" />
                    {data.totalAmount || "0.00"}
                </span>
            </div>
        </div>

        {/* Address - Full Width */}
        <div className="col-span-1 md:col-span-2">
            <div className="flex items-start p-4 bg-orange-50 rounded-xl border border-orange-100">
                <MapPin className="w-5 h-5 text-orange-600 mt-1 mr-3 flex-shrink-0" />
                <div>
                    <p className="text-xs text-orange-800 uppercase tracking-wider font-semibold mb-1">Service Address (On Bill)</p>
                    <p className="text-gray-800 leading-relaxed text-sm">{data.address || "Address not found on bill"}</p>
                </div>
            </div>
        </div>

        {/* Resolved Location - Full Width */}
        {data.geoLocation && (
            <div className="col-span-1 md:col-span-2">
                <div className="flex items-start p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                    <MapPinCheck className="w-5 h-5 text-emerald-600 mt-1 mr-3 flex-shrink-0" />
                    <div>
                        <p className="text-xs text-emerald-800 uppercase tracking-wider font-semibold mb-1">Maps Verified Location</p>
                        <p className="text-gray-800 leading-relaxed text-sm font-medium">{data.geoLocation.formattedAddress}</p>
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-emerald-600 font-mono">
                           <span>Lat: {data.geoLocation.lat.toFixed(5)}</span>
                           <span>Lng: {data.geoLocation.lng.toFixed(5)}</span>
                           {data.geoLocation.searchQueryUsed && (
                             <span className="text-emerald-500 opacity-75 w-full block mt-1 font-sans">
                               Search used: "{data.geoLocation.searchQueryUsed}"
                             </span>
                           )}
                        </div>
                    </div>
                </div>
            </div>
        )}

      </div>
    </div>
  );
};

const InfoItem = ({ icon, label, value, suffix, highlight }: { icon: React.ReactNode, label: string, value: string, suffix?: string, highlight?: boolean }) => (
    <div className={`flex items-center justify-between p-3 rounded-lg border ${highlight ? 'bg-red-50 border-red-100' : 'bg-white border-gray-100'}`}>
        <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center mr-3 shadow-sm">
                {icon}
            </div>
            <span className="text-sm text-gray-600 font-medium">{label}</span>
        </div>
        <span className={`font-semibold ${highlight ? 'text-red-600' : 'text-gray-900'}`}>
            {value || "--"} {suffix && <span className="text-gray-400 text-xs ml-1">{suffix}</span>}
        </span>
    </div>
);

const FileTextIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/></svg>
);