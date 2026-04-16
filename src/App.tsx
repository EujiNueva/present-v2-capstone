import { useState, useEffect } from 'react';
import {
    MapPin,
    Upload,
    Shield,
    Flame,
    HeartHandshake,
    AlertTriangle,
    Settings,
    Users,
    Clock,
    CheckCircle,
    Loader2,
    Navigation,
    Car,
    Zap,
    Sun,
    Moon,
    Timer,
    CircleDot
} from 'lucide-react';

// Types
interface Alert {
    id: string;
    category: 'police' | 'fire' | 'rescue';
    timestamp: Date;
    location: string;
    citizenLocation: { x: number; y: number };
    status: 'pending' | 'accepted' | 'arrived';
}

interface ActivityLog {
    id: string;
    message: string;
    timestamp: Date;
    type: 'critical' | 'info' | 'success' | 'dispatch';
}

interface EmergencyVehicle {
    id: string;
    type: 'police' | 'fire' | 'rescue';
    status: 'available' | 'busy';
    location: { x: number; y: number };
    name: string;
}



// Component 1: Mobile App (Citizen View)
interface MobileAppProps {
    onSendAlert: (category: 'police' | 'fire' | 'rescue') => void;
    setUploadedImage: (value: boolean) => void;
    theme: 'light' | 'dark';
    alert: Alert | null;
    onLocating: () => void;
    isLocating: boolean;
}

function MobileApp({ onSendAlert, setUploadedImage, theme, alert, onLocating, isLocating }: MobileAppProps) {
    const [selectedCategory, setSelectedCategory] = useState<'police' | 'fire' | 'rescue' | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [vehicleEta, setVehicleEta] = useState<number | null>(null);
    const [vehiclePosition, setVehiclePosition] = useState<{ x: number; y: number } | null>(null);

    useEffect(() => {
        if (alert?.status === 'accepted') {
            // Start ETA countdown
            let eta = 5;
            setVehicleEta(eta);
            const interval = setInterval(() => {
                eta--;
                if (eta <= 0) {
                    clearInterval(interval);
                    setVehicleEta(null);
                } else {
                    setVehicleEta(eta);
                }
            }, 1000);

            // Simulate vehicle approaching
            const startPos = { x: 80, y: 80 };
            const endPos = { x: 40, y: 50 };
            let progress = 0;
            const vehicleInterval = setInterval(() => {
                progress += 0.02;
                if (progress >= 1) {
                    clearInterval(vehicleInterval);
                    setVehiclePosition(endPos);
                } else {
                    setVehiclePosition({
                        x: startPos.x + (endPos.x - startPos.x) * progress,
                        y: startPos.y + (endPos.y - startPos.y) * progress
                    });
                }
            }, 100);

            return () => {
                clearInterval(interval);
                clearInterval(vehicleInterval);
            };
        } else if (alert?.status === 'arrived') {
            setVehiclePosition(null);
            setVehicleEta(null);
        }
    }, [alert?.status]);

    const handleUpload = () => {
        setIsUploading(true);
        setTimeout(() => {
            setIsUploading(false);
            setShowSuccess(true);
            setUploadedImage(true);
        }, 1000);
    };

    const handleSendAlert = () => {
        if (!selectedCategory) return;
        onLocating();
        setIsSending(true);
        setTimeout(() => {
            setIsSending(false);
            onSendAlert(selectedCategory);
        }, 1500);
    };

    const bgColor = theme === 'light' ? 'bg-white' : 'bg-slate-900';
    const subTextColor = theme === 'light' ? 'text-slate-500' : 'text-slate-400';
    const headerBg = theme === 'light'
        ? 'bg-gradient-to-r from-orange-500 to-orange-600'
        : 'bg-gradient-to-r from-slate-800 to-slate-900';

    return (
        <div className={`w-[340px] h-[580px] ${bgColor} rounded-[36px] border-4 shadow-2xl overflow-hidden flex flex-col ${theme === 'light' ? 'border-orange-200' : 'border-slate-700'}`}>
            {/* Header */}
            <div className={`${headerBg} p-4 pt-6`}>
                <div className="flex items-center justify-between">
                    <h1 className="text-white text-base font-bold">Emergency Response</h1>
                    <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse"></div>
                        <span className="text-white/80 text-xs font-medium">LIVE</span>
                    </div>
                </div>
            </div>

            {/* Map Area */}
            <div className={`flex-1 relative ${theme === 'light' ? 'bg-slate-100' : 'bg-slate-800'}`}>
                {/* Map Grid */}
                <div className="absolute inset-0 opacity-30"
                    style={{
                        backgroundImage: theme === 'light'
                            ? 'linear-gradient(rgba(249,115,22,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(249,115,22,0.1) 1px, transparent 1px)'
                            : 'linear-gradient(rgba(249,115,22,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(249,115,22,0.05) 1px, transparent 1px)',
                        backgroundSize: '20px 20px'
                    }}
                ></div>

                {/* Citizen Location */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <div className="relative">
                        <div className={`w-4 h-4 rounded-full ${theme === 'light' ? 'bg-orange-500' : 'bg-orange-400'} animate-ping absolute`}></div>
                        <div className={`w-4 h-4 rounded-full ${theme === 'light' ? 'bg-orange-600' : 'bg-orange-500'} relative z-10`}></div>
                    </div>
                </div>

                {/* Vehicle Animation */}
                {vehiclePosition && (
                    <div
                        className="absolute transition-all duration-100 z-20"
                        style={{ top: `${vehiclePosition.y}%`, left: `${vehiclePosition.x}%`, transform: 'translate(-50%, -50%)' }}
                    >
                        <div className={`relative ${theme === 'light' ? 'text-orange-600' : 'text-orange-400'}`}>
                            <Car className="w-8 h-8" />
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                        </div>
                    </div>
                )}

                {/* ETA Display */}
                {vehicleEta !== null && (
                    <div className="absolute top-4 left-4 right-4">
                        <div className={`${theme === 'light' ? 'bg-white' : 'bg-slate-700'} rounded-xl p-3 shadow-lg border border-orange-500/30`}>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Car className={`w-5 h-5 ${theme === 'light' ? 'text-orange-600' : 'text-orange-400'}`} />
                                    <span className={`font-semibold ${theme === 'light' ? 'text-slate-800' : 'text-white'}`}>Vehicle En Route</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Timer className={`w-4 h-4 ${theme === 'light' ? 'text-orange-600' : 'text-orange-400'}`} />
                                    <span className={`font-bold ${theme === 'light' ? 'text-orange-600' : 'text-orange-400'}`}>{vehicleEta}s</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Status Message */}
                {isLocating && !alert && (
                    <div className="absolute top-4 left-4 right-4">
                        <div className={`${theme === 'light' ? 'bg-orange-50' : 'bg-orange-900/30'} rounded-lg p-2 flex items-center gap-2`}>
                            <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                            <span className={`text-xs ${subTextColor}`}>Locating your position...</span>
                        </div>
                    </div>
                )}

                {/* Location Button */}
                <button
                    className={`absolute bottom-4 right-4 w-12 h-12 rounded-full shadow-lg flex items-center justify-center ${theme === 'light'
                        ? 'bg-orange-500 hover:bg-orange-600 text-white'
                        : 'bg-orange-600 hover:bg-orange-700 text-white'
                        }`}
                >
                    <Navigation className="w-5 h-5" />
                </button>
            </div>

            {/* Bottom Sheet */}
            <div className={`${theme === 'light' ? 'bg-white' : 'bg-slate-900'} p-4 pb-4`}>
                {/* Upload Button */}
                <button
                    onClick={handleUpload}
                    disabled={isUploading || showSuccess}
                    className={`w-full py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-300 ${showSuccess
                        ? 'bg-green-500 text-white'
                        : theme === 'light'
                            ? 'bg-orange-50 text-orange-700 hover:bg-orange-100'
                            : 'bg-slate-800 text-orange-400 hover:bg-slate-700'
                        }`}
                >
                    {isUploading ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Uploading...
                        </>
                    ) : showSuccess ? (
                        <>
                            <CheckCircle className="w-4 h-4" />
                            Uploaded
                        </>
                    ) : (
                        <>
                            <Upload className="w-4 h-4" />
                            Upload Photo
                        </>
                    )}
                </button>

                {/* Category Buttons */}
                <div className="flex gap-2 mt-3">
                    <button
                        onClick={() => setSelectedCategory('police')}
                        className={`flex-1 py-2.5 rounded-xl font-semibold text-xs flex flex-col items-center gap-1 transition-all duration-300 ${selectedCategory === 'police'
                            ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30'
                            : theme === 'light'
                                ? 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                                : 'bg-slate-800 text-blue-400 hover:bg-slate-700'
                            }`}
                    >
                        <Shield className="w-5 h-5" />
                        <span>PNP</span>
                    </button>
                    <button
                        onClick={() => setSelectedCategory('fire')}
                        className={`flex-1 py-2.5 rounded-xl font-semibold text-xs flex flex-col items-center gap-1 transition-all duration-300 ${selectedCategory === 'fire'
                            ? 'bg-red-500 text-white shadow-lg shadow-red-500/30'
                            : theme === 'light'
                                ? 'bg-red-50 text-red-700 hover:bg-red-100'
                                : 'bg-slate-800 text-red-400 hover:bg-slate-700'
                            }`}
                    >
                        <Flame className="w-5 h-5" />
                        <span>BFP</span>
                    </button>
                    <button
                        onClick={() => setSelectedCategory('rescue')}
                        className={`flex-1 py-2.5 rounded-xl font-semibold text-xs flex flex-col items-center gap-1 transition-all duration-300 ${selectedCategory === 'rescue'
                            ? 'bg-green-500 text-white shadow-lg shadow-green-500/30'
                            : theme === 'light'
                                ? 'bg-green-50 text-green-700 hover:bg-green-100'
                                : 'bg-slate-800 text-green-400 hover:bg-slate-700'
                            }`}
                    >
                        <HeartHandshake className="w-5 h-5" />
                        <span>CDRRMO</span>
                    </button>
                </div>

                {/* Send Button */}
                <button
                    onClick={handleSendAlert}
                    disabled={!selectedCategory || isSending || isLocating}
                    className={`w-full mt-3 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-300 ${selectedCategory && !isSending && !isLocating
                        ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/40 hover:from-orange-600 hover:to-orange-700'
                        : theme === 'light'
                            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                        }`}
                >
                    {isSending || isLocating ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            {isLocating ? 'Locating...' : 'Sending...'}
                        </>
                    ) : (
                        <>
                            <AlertTriangle className="w-5 h-5" />
                            Send Emergency Alert
                        </>
                    )}
                </button>
            </div>

            {/* Home Indicator */}
            <div className={`h-6 ${theme === 'light' ? 'bg-slate-100' : 'bg-slate-800'} flex items-end justify-center pb-2`}>
                <div className={`w-28 h-1 ${theme === 'light' ? 'bg-slate-300' : 'bg-slate-600'} rounded-full`}></div>
            </div>
        </div>
    );
}

// Component 2: Web Dashboard (Dispatcher View)
interface WebDashboardProps {
    incomingAlert: Alert | null;
    activityLogs: ActivityLog[];
    uploadedImage: boolean;
    theme: 'light' | 'dark';
    vehicles: EmergencyVehicle[];
    onAcceptAlert: () => void;
}

function WebDashboard({ incomingAlert, activityLogs, uploadedImage, theme, vehicles, onAcceptAlert }: WebDashboardProps) {
    const [activeTab, setActiveTab] = useState<'map' | 'organizations' | 'settings'>('map');
    const [showAlertAnimation, setShowAlertAnimation] = useState(false);

    useEffect(() => {
        if (incomingAlert) {
            setShowAlertAnimation(true);
            const timer = setTimeout(() => setShowAlertAnimation(false), 3000);
            return () => clearTimeout(timer);
        }
    }, [incomingAlert]);

    const getCategoryIcon = (category: string) => {
        switch (category) {
            case 'police':
                return <Shield className="w-5 h-5 text-blue-400" />;
            case 'fire':
                return <Flame className="w-5 h-5 text-red-400" />;
            case 'rescue':
                return <HeartHandshake className="w-5 h-5 text-green-400" />;
            default:
                return <AlertTriangle className="w-5 h-5 text-orange-400" />;
        }
    };

    const getCategoryColor = (category: string) => {
        switch (category) {
            case 'police':
                return 'bg-blue-500/20 border-blue-500/50';
            case 'fire':
                return 'bg-red-500/20 border-red-500/50';
            case 'rescue':
                return 'bg-green-500/20 border-green-500/50';
            default:
                return 'bg-orange-500/20 border-orange-500/50';
        }
    };

    const bgColor = theme === 'light' ? 'bg-slate-50' : 'bg-slate-900';
    const sidebarBg = theme === 'light' ? 'bg-white' : 'bg-slate-950';
    const panelBg = theme === 'light' ? 'bg-white' : 'bg-slate-900';
    const subTextColor = theme === 'light' ? 'text-slate-500' : 'text-slate-400';
    const borderColor = theme === 'light' ? 'border-slate-200' : 'border-slate-800';

    return (
        <div className={`flex-1 h-[580px] ${panelBg} rounded-2xl overflow-hidden flex shadow-2xl border ${borderColor}`}>
            {/* Left Sidebar */}
            <div className={`w-16 ${sidebarBg} flex flex-col items-center py-4 border-r ${borderColor}`}>
                <div className="mb-6">
                    <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                        <Zap className="w-5 h-5 text-white" />
                    </div>
                </div>

                <nav className="flex flex-col gap-3 flex-1">
                    <button
                        onClick={() => setActiveTab('map')}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${activeTab === 'map'
                            ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30'
                            : theme === 'light'
                                ? 'text-slate-500 hover:bg-orange-50 hover:text-orange-500'
                                : 'text-slate-500 hover:bg-slate-800 hover:text-orange-400'
                            }`}
                    >
                        <MapPin className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => setActiveTab('organizations')}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${activeTab === 'organizations'
                            ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30'
                            : theme === 'light'
                                ? 'text-slate-500 hover:bg-orange-50 hover:text-orange-500'
                                : 'text-slate-500 hover:bg-slate-800 hover:text-orange-400'
                            }`}
                    >
                        <Users className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => setActiveTab('settings')}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${activeTab === 'settings'
                            ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30'
                            : theme === 'light'
                                ? 'text-slate-500 hover:bg-orange-50 hover:text-orange-500'
                                : 'text-slate-500 hover:bg-slate-800 hover:text-orange-400'
                            }`}
                    >
                        <Settings className="w-5 h-5" />
                    </button>
                </nav>

                <div className="mt-auto">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-sm">
                        JD
                    </div>
                </div>
            </div>

            {/* Center Workspace */}
            <div className="flex-1 flex flex-col">
                {activeTab === 'map' ? (
                    <div className={`flex-1 ${theme === 'light' ? 'bg-slate-100' : 'bg-slate-900'} relative overflow-hidden`}>
                        {/* Grid Pattern */}
                        <div className="absolute inset-0 opacity-20"
                            style={{
                                backgroundImage: `linear-gradient(${theme === 'light' ? 'rgba(249,115,22,0.1)' : 'rgba(249,115,22,0.05)'} 1px, transparent 1px), linear-gradient(90deg, ${theme === 'light' ? 'rgba(249,115,22,0.1)' : 'rgba(249,115,22,0.05)'} 1px, transparent 1px)`,
                                backgroundSize: '30px 30px'
                            }}
                        ></div>

                        {/* Map Base - Show emergency vehicles */}
                        {vehicles.map((vehicle) => (
                            <div
                                key={vehicle.id}
                                className="absolute transform -translate-x-1/2 -translate-y-1/2"
                                style={{ top: `${vehicle.location.y}%`, left: `${vehicle.location.x}%` }}
                            >
                                <div className={`relative ${vehicle.status === 'available' ? 'text-green-500' : 'text-red-500'}`}>
                                    {vehicle.type === 'police' && <Shield className="w-6 h-6" />}
                                    {vehicle.type === 'fire' && <Flame className="w-6 h-6" />}
                                    {vehicle.type === 'rescue' && <HeartHandshake className="w-6 h-6" />}
                                    {vehicle.status === 'busy' && (
                                        <div className="absolute -top-1 -right-1">
                                            <CircleDot className="w-3 h-3 text-red-500 animate-pulse" />
                                        </div>
                                    )}
                                    {vehicle.status === 'available' && (
                                        <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
                                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                        </div>
                                    )}
                                </div>
                                <div className={`text-xs font-medium mt-1 text-center ${theme === 'light' ? 'text-slate-600' : 'text-slate-400'}`}>
                                    {vehicle.name}
                                </div>
                            </div>
                        ))}

                        {/* Alert Animation */}
                        {showAlertAnimation && incomingAlert && (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="relative">
                                    <div className={`absolute inset-0 rounded-full ${getCategoryColor(incomingAlert.category)} animate-radar-ping`}></div>
                                    <div className={`relative w-20 h-20 rounded-full ${getCategoryColor(incomingAlert.category)} flex items-center justify-center animate-pulse`}>
                                        {getCategoryIcon(incomingAlert.category)}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Incoming Alert Card */}
                        {incomingAlert && (
                            <div className="absolute top-4 left-4 right-4">
                                <div className={`${getCategoryColor(incomingAlert.category)} border rounded-xl p-3 animate-slide-in`}>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-slate-900/50 rounded-lg">
                                                {getCategoryIcon(incomingAlert.category)}
                                            </div>
                                            <div>
                                                <h3 className="text-white font-bold text-sm">
                                                    {incomingAlert.category === 'police' ? 'POLICE ALERT' :
                                                        incomingAlert.category === 'fire' ? 'FIRE ALERT' : 'RESCUE ALERT'}
                                                </h3>
                                                <p className="text-slate-400 text-xs">{incomingAlert.location}</p>
                                            </div>
                                        </div>
                                        {incomingAlert.status === 'pending' && (
                                            <button
                                                onClick={onAcceptAlert}
                                                className="px-3 py-1.5 bg-green-500 hover:bg-green-600 text-white text-xs font-semibold rounded-lg flex items-center gap-1"
                                            >
                                                <CheckCircle className="w-3 h-3" />
                                                Accept
                                            </button>
                                        )}
                                        {incomingAlert.status === 'accepted' && (
                                            <div className="px-3 py-1.5 bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1">
                                                <Car className="w-3 h-3" />
                                                Dispatched
                                            </div>
                                        )}
                                        {incomingAlert.status === 'arrived' && (
                                            <div className="px-3 py-1.5 bg-green-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1">
                                                <CheckCircle className="w-3 h-3" />
                                                Arrived
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Stats Bar */}
                        <div className="absolute bottom-4 left-4 right-4 flex gap-3">
                            <div className={`${theme === 'light' ? 'bg-white/80' : 'bg-slate-800/80'} backdrop-blur px-3 py-1.5 rounded-lg flex items-center gap-2`}>
                                <Shield className="w-3.5 h-3.5 text-blue-400" />
                                <span className={`text-xs ${subTextColor}`}>{vehicles.filter(v => v.type === 'police' && v.status === 'available').length} Available</span>
                            </div>
                            <div className={`${theme === 'light' ? 'bg-white/80' : 'bg-slate-800/80'} backdrop-blur px-3 py-1.5 rounded-lg flex items-center gap-2`}>
                                <Flame className="w-3.5 h-3.5 text-red-400" />
                                <span className={`text-xs ${subTextColor}`}>{vehicles.filter(v => v.type === 'fire' && v.status === 'available').length} Available</span>
                            </div>
                            <div className={`${theme === 'light' ? 'bg-white/80' : 'bg-slate-800/80'} backdrop-blur px-3 py-1.5 rounded-lg flex items-center gap-2`}>
                                <HeartHandshake className="w-3.5 h-3.5 text-green-400" />
                                <span className={`text-xs ${subTextColor}`}>{vehicles.filter(v => v.type === 'rescue' && v.status === 'available').length} Available</span>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className={`flex-1 ${bgColor} flex items-center justify-center`}>
                        <div className="text-center">
                            {activeTab === 'organizations' ? (
                                <Users className={`w-20 h-20 mx-auto mb-4 ${theme === 'light' ? 'text-orange-300' : 'text-slate-700'}`} />
                            ) : (
                                <Settings className={`w-20 h-20 mx-auto mb-4 ${theme === 'light' ? 'text-orange-300' : 'text-slate-700'}`} />
                            )}
                            <h2 className={`${subTextColor} text-lg font-medium capitalize`}>{activeTab} View</h2>
                            <p className={`${subTextColor} text-sm mt-1 opacity-60`}>Coming soon...</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Right Panel */}
            <div className={`w-72 ${panelBg} border-l ${borderColor} flex flex-col`}>
                {/* Evidence Box */}
                <div className={`p-3 border-b ${borderColor}`}>
                    <h3 className={`${subTextColor} text-xs font-semibold uppercase tracking-wider mb-2`}>Evidence</h3>
                    <div className={`aspect-video rounded-lg border-2 border-dashed flex flex-col items-center justify-center transition-all duration-500 ${uploadedImage
                        ? 'border-green-500/50 bg-green-500/10'
                        : theme === 'light'
                            ? 'border-slate-200 bg-slate-50'
                            : 'border-slate-700 bg-slate-800/50'
                        }`}>
                        {uploadedImage ? (
                            <div className="text-center">
                                <div className="w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center">
                                    <CheckCircle className="w-6 h-6 text-white" />
                                </div>
                                <p className="text-green-400 font-medium text-sm">Image Received</p>
                            </div>
                        ) : (
                            <div className="text-center">
                                <Upload className={`w-8 h-8 mx-auto mb-2 ${subTextColor}`} />
                                <p className={`${subTextColor} text-xs`}>Awaiting Media</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Activity Log */}
                <div className="flex-1 p-3 overflow-hidden flex flex-col">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className={`${subTextColor} text-xs font-semibold uppercase tracking-wider`}>Live Activity</h3>
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                            <span className={`${subTextColor} text-xs`}>Live</span>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                        {activityLogs.map((log) => (
                            <div
                                key={log.id}
                                className={`p-2 rounded-lg border animate-slide-in text-xs ${log.type === 'critical'
                                    ? 'bg-red-500/10 border-red-500/30'
                                    : log.type === 'success'
                                        ? 'bg-green-500/10 border-green-500/30'
                                        : log.type === 'dispatch'
                                            ? 'bg-orange-500/10 border-orange-500/30'
                                            : theme === 'light'
                                                ? 'bg-slate-50 border-slate-200'
                                                : 'bg-slate-800 border-slate-700'
                                    }`}
                            >
                                <div className="flex items-start gap-2">
                                    {log.type === 'critical' ? (
                                        <AlertTriangle className="w-3.5 h-3.5 text-red-400 mt-0.5 flex-shrink-0" />
                                    ) : log.type === 'success' ? (
                                        <CheckCircle className="w-3.5 h-3.5 text-green-400 mt-0.5 flex-shrink-0" />
                                    ) : log.type === 'dispatch' ? (
                                        <Car className="w-3.5 h-3.5 text-orange-400 mt-0.5 flex-shrink-0" />
                                    ) : (
                                        <Clock className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${subTextColor}`} />
                                    )}
                                    <div>
                                        <p className={
                                            log.type === 'critical'
                                                ? 'text-red-400 font-medium'
                                                : log.type === 'success'
                                                    ? 'text-green-400'
                                                    : log.type === 'dispatch'
                                                        ? 'text-orange-400'
                                                        : theme === 'light'
                                                            ? 'text-slate-700'
                                                            : 'text-slate-300'
                                        }>
                                            {log.message}
                                        </p>
                                        <p className={`${subTextColor} text-xs mt-0.5`}>
                                            {log.timestamp.toLocaleTimeString()}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

// Main App Component
export default function App() {
    const [theme, setTheme] = useState<'light' | 'dark'>('light');
    const [incomingAlert, setIncomingAlert] = useState<Alert | null>(null);
    const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([
        {
            id: '1',
            message: 'System initialized',
            timestamp: new Date(Date.now() - 300000),
            type: 'info'
        },
        {
            id: '2',
            message: 'Dispatcher connected: John Doe',
            timestamp: new Date(Date.now() - 240000),
            type: 'success'
        },
        {
            id: '3',
            message: 'All units monitoring',
            timestamp: new Date(Date.now() - 180000),
            type: 'info'
        }
    ]);
    const [uploadedImage, setUploadedImage] = useState(false);
    const [isLocating, setIsLocating] = useState(false);
    const [vehicles, setVehicles] = useState<EmergencyVehicle[]>([
        { id: '1', type: 'police', status: 'available', location: { x: 20, y: 30 }, name: 'PNP 101' },
        { id: '2', type: 'police', status: 'busy', location: { x: 35, y: 45 }, name: 'PNP 102' },
        { id: '3', type: 'fire', status: 'available', location: { x: 60, y: 25 }, name: 'BFP 1' },
        { id: '4', type: 'fire', status: 'available', location: { x: 75, y: 60 }, name: 'BFP 2' },
        { id: '5', type: 'rescue', status: 'available', location: { x: 45, y: 70 }, name: 'CDR 1' },
        { id: '6', type: 'rescue', status: 'busy', location: { x: 30, y: 55 }, name: 'CDR 2' },
    ]);

    const handleSendAlert = (category: 'police' | 'fire' | 'rescue') => {
        const location = category === 'police'
            ? 'Quezon City Hall, Philippines'
            : category === 'fire'
                ? 'San Nicolas, Iriga City'
                : 'Makati City Center';

        const newAlert: Alert = {
            id: Date.now().toString(),
            category,
            timestamp: new Date(),
            location,
            citizenLocation: { x: 40, y: 50 },
            status: 'pending'
        };

        const categoryText = category === 'police' ? 'Police' : category === 'fire' ? 'Fire' : 'Rescue';

        const newLog: ActivityLog = {
            id: Date.now().toString(),
            message: `CRITICAL: ${categoryText} Alert at ${location}`,
            timestamp: new Date(),
            type: 'critical'
        };

        setIncomingAlert(newAlert);
        setActivityLogs(prev => [newLog, ...prev]);
    };

    const handleLocating = () => {
        setIsLocating(true);
        setTimeout(() => {
            setIsLocating(false);
        }, 2000);
    };

    const handleAcceptAlert = () => {
        if (!incomingAlert) return;

        // Update alert status
        setIncomingAlert(prev => prev ? { ...prev, status: 'accepted' } : null);

        // Update vehicle status
        setVehicles(prev => prev.map(v =>
            v.type === incomingAlert.category && v.status === 'available'
                ? { ...v, status: 'busy' as const }
                : v
        ));

        // Add dispatch log
        const categoryText = incomingAlert.category === 'police' ? 'Police' : incomingAlert.category === 'fire' ? 'Fire' : 'Rescue';
        const dispatchLog: ActivityLog = {
            id: Date.now().toString(),
            message: `Dispatched ${categoryText} Unit to ${incomingAlert.location}`,
            timestamp: new Date(),
            type: 'dispatch'
        };
        setActivityLogs(prev => [dispatchLog, ...prev]);

        // Simulate arrival after 15 seconds
        setTimeout(() => {
            setIncomingAlert(prev => prev ? { ...prev, status: 'arrived' } : null);

            const arrivalLog: ActivityLog = {
                id: Date.now().toString(),
                message: `Unit arrived at ${incomingAlert.location}`,
                timestamp: new Date(),
                type: 'success'
            };
            setActivityLogs(prev => [arrivalLog, ...prev]);

            // Clear after 3 seconds
            setTimeout(() => {
                setIncomingAlert(null);
                // Make a vehicle available again
                setVehicles(prev => prev.map(v =>
                    v.type === incomingAlert.category && v.status === 'busy'
                        ? { ...v, status: 'available' as const }
                        : v
                ));
            }, 3000);
        }, 15000);
    };

    const mainBg = theme === 'light'
        ? 'bg-gradient-to-br from-orange-50 via-white to-orange-100'
        : 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900';

    return (
        <div className={`min-h-screen ${mainBg} flex flex-col p-4`}>
            {/* Header */}
            <div className="flex items-center justify-between mb-4 px-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30">
                        <Zap className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className={`text-xl font-bold ${theme === 'light' ? 'text-slate-800' : 'text-white'}`}>
                            Emergency Response <span className="text-orange-500">System</span>
                        </h1>
                        <p className={`text-xs ${theme === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>Real-time Coordination Platform</p>
                    </div>
                </div>

                <button
                    onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                    className={`p-2.5 rounded-xl transition-all duration-300 ${theme === 'light'
                        ? 'bg-white shadow-lg hover:bg-orange-50 text-orange-500'
                        : 'bg-slate-800 shadow-lg hover:bg-slate-700 text-orange-400'
                        }`}
                >
                    {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                </button>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex items-center justify-center gap-4 min-h-0">
                {/* Mobile App */}
                <MobileApp
                    onSendAlert={handleSendAlert}
                    setUploadedImage={setUploadedImage}
                    theme={theme}
                    alert={incomingAlert}
                    onLocating={handleLocating}
                    isLocating={isLocating}
                />

                {/* Web Dashboard */}
                <WebDashboard
                    incomingAlert={incomingAlert}
                    activityLogs={activityLogs}
                    uploadedImage={uploadedImage}
                    theme={theme}
                    vehicles={vehicles}
                    onAcceptAlert={handleAcceptAlert}
                />
            </div>

            {/* Footer */}
            <div className="text-center mt-3 px-4">
                <p className={`text-xs ${theme === 'light' ? 'text-slate-400' : 'text-slate-500'}`}>
                    City Emergency Response System v2.0 • Secure Connection
                </p>
            </div>
        </div>
    );
}

