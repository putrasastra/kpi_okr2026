
import React, { useState, useEffect } from 'react';
import type { Config, ScoreTier, PerformanceCategory, KpiWeights, RoasConfig } from '../types';
import AdminGuide from './AdminGuide';

interface AdminPanelProps {
    initialConfig: Config;
    saveConfig: (config: Config) => void;
    loadConfig: () => void;
}

const Toast = ({ message, show }: { message: string, show: boolean }) => (
    <div className={`fixed top-5 right-5 bg-green-600 text-white py-3 px-6 rounded-lg shadow-xl transition-opacity duration-300 ${show ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        {message}
    </div>
);

const AdminSection = ({ title, children }: { title: string, children: React.ReactNode }) => (
    <div className="mb-8">
        <h2 className="p-3 text-left font-semibold text-slate-800 text-lg border-b-2 border-slate-200 mb-4">{title}</h2>
        <div className="px-3 space-y-4">
            {children}
        </div>
    </div>
)

const basicSettings = [
    { id: 'gajiPokok', label: 'Gaji Pokok', unit: 'Rp' },
    { id: 'persenBonus', label: 'Persentase Bonus Maksimal', unit: '%' },
    { id: 'targetPendapatan', label: 'Target Pendapatan', unit: 'Rp' },
    { id: 'targetRoas', label: 'Target ROAS', unit: 'x' },
    { id: 'targetAnggaran', label: 'Anggaran Iklan (Maksimal)', unit: 'Rp' },
] as const;


const AdminPanel: React.FC<AdminPanelProps> = ({ initialConfig, saveConfig, loadConfig }) => {
    const [config, setConfig] = useState<Config>(initialConfig);
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [isGuideVisible, setIsGuideVisible] = useState(false);

    useEffect(() => {
        setConfig(initialConfig);
    }, [initialConfig]);

    const handleSimpleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setConfig(prev => ({ ...prev, [id]: value }));
    };
    
    const handleNestedChange = <T extends 'weights' | 'roasConfig'>(section: T, field: keyof Config[T], value: string) => {
        setConfig(prev => ({
            ...prev,
            [section]: {
                ...(prev[section] as object),
                [field]: Number(value) || 0,
            }
        }));
    };

    const handleTierChange = (
        listName: 'revenueTiers' | 'budgetTiers' | 'performanceTiers',
        index: number,
        field: keyof ScoreTier | keyof PerformanceCategory,
        value: string
    ) => {
         const updatedTiers = [...config[listName]].map((tier, i) => {
            if (i !== index) return tier;
            
            const newTier = { ...tier };
            if (field === 'name') {
                (newTier as PerformanceCategory).name = value;
            } else {
                // This works for 'threshold', 'score', and 'multiplier'
                (newTier as any)[field] = Number(value) || 0;
            }
            return newTier;
        });

        setConfig(prev => ({ ...prev, [listName]: updatedTiers as any }));
    };

    const addTier = (listName: 'revenueTiers' | 'budgetTiers' | 'performanceTiers') => {
        let newTier: ScoreTier | PerformanceCategory;
        if (listName === 'performanceTiers') {
            newTier = { threshold: 0, name: 'New Tier', multiplier: 0 };
        } else {
            newTier = { threshold: 0, score: 0 };
        }
        setConfig(prev => ({ ...prev, [listName]: [...prev[listName], newTier] }));
    };

    const removeTier = (listName: 'revenueTiers' | 'budgetTiers' | 'performanceTiers', index: number) => {
        const updatedTiers = [...config[listName]];
        updatedTiers.splice(index, 1);
        setConfig(prev => ({ ...prev, [listName]: updatedTiers }));
    }
    
    const triggerToast = (message: string) => {
        setToastMessage(message);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
    }

    const handleSave = () => {
        saveConfig(config);
        triggerToast('Pengaturan berhasil disimpan!');
    };

    const handleLoad = () => {
        loadConfig();
        triggerToast('Pengaturan terakhir berhasil dimuat.');
    };

    const inputClass = "input-cell bg-yellow-50 font-medium w-full p-2 rounded border border-slate-300 focus:ring-2 focus:ring-blue-400 focus:outline-none";

    return (
        <div className="max-w-4xl mx-auto">
            <div className="bg-white p-6 rounded-xl shadow-lg">
                <Toast message={toastMessage} show={showToast} />
                <div className="flex justify-between items-center border-b pb-4 mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Admin Panel: Pengaturan Bonus</h1>
                        <p className="text-slate-600 mt-1">Atur semua parameter, lalu klik "Simpan Pengaturan".</p>
                    </div>
                     <div className="flex gap-3 items-center">
                        <button 
                            onClick={() => setIsGuideVisible(!isGuideVisible)} 
                            className="px-4 py-2 rounded-lg font-semibold text-blue-700 bg-blue-100 hover:bg-blue-200 transition-colors"
                            aria-controls="admin-guide"
                            aria-expanded={isGuideVisible}
                        >
                            {isGuideVisible ? 'Sembunyikan Panduan' : 'Lihat Panduan'}
                        </button>
                        <button onClick={handleLoad} className="px-4 py-2 rounded-lg font-semibold text-white bg-slate-600 hover:bg-slate-700 transition-colors">
                            Muat
                        </button>
                        <button onClick={handleSave} className="px-4 py-2 rounded-lg font-semibold text-white bg-green-600 hover:bg-green-700 transition-colors">
                            Simpan Pengaturan
                        </button>
                    </div>
                </div>
                
                <AdminSection title="Pengaturan Dasar">
                    <table className="w-full text-sm">
                        <tbody className="divide-y divide-slate-200">
                        {basicSettings.map(({id, label, unit}) => (
                            <tr key={id}>
                                <th className="p-3 text-left font-medium text-slate-600 w-1/3">{label}</th>
                                <td className="p-3">
                                    <div className="flex items-center">
                                        <span className="mr-2 text-slate-500">{unit}</span>
                                        <input type="text" id={id} value={config[id]} onChange={handleSimpleChange} className={inputClass} />
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </AdminSection>

                <AdminSection title="Konfigurasi KPI & Skor">
                    {/* KPI Weights */}
                    <h3 className="font-semibold text-md text-slate-700 mb-2">Bobot KPI</h3>
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        {Object.keys(config.weights).map(key => (
                            <div key={key}>
                                <label className="capitalize block text-sm font-medium text-slate-600 mb-1">{key}</label>
                                <div className="flex items-center">
                                    <input type="number" value={config.weights[key as keyof KpiWeights]} onChange={e => handleNestedChange('weights', key as keyof KpiWeights, e.target.value)} className={inputClass} />
                                    <span className="ml-2 text-slate-500">%</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* ROAS Scoring */}
                    <h3 className="font-semibold text-md text-slate-700 mb-2">KPI 1: Aturan Skor ROAS</h3>
                    <div className="grid grid-cols-3 gap-4 mb-6">
                         <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Skor Maksimal</label>
                            <input type="number" value={config.roasConfig.maxScore} onChange={e => handleNestedChange('roasConfig', 'maxScore', e.target.value)} className={inputClass} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Poin Booster / 10% Omset</label>
                            <input type="number" value={config.roasConfig.boosterPointsPer10Percent} onChange={e => handleNestedChange('roasConfig', 'boosterPointsPer10Percent', e.target.value)} className={inputClass} />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-slate-600 mb-1">Poin Booster Maksimal</label>
                            <input type="number" value={config.roasConfig.boosterMaxPoints} onChange={e => handleNestedChange('roasConfig', 'boosterMaxPoints', e.target.value)} className={inputClass} />
                        </div>
                    </div>

                    {/* Revenue Tiers */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
                        <div>
                            <h3 className="font-semibold text-md text-slate-700 mb-2">KPI 2: Jenjang Skor Pendapatan</h3>
                            {config.revenueTiers.sort((a,b) => b.threshold - a.threshold).map((tier, i) => (
                                <div key={i} className="flex items-center gap-2 mb-2">
                                    <span className="text-sm">Jika pencapaian &gt;=</span>
                                    <input type="number" value={tier.threshold} onChange={e => handleTierChange('revenueTiers', i, 'threshold', e.target.value)} className={inputClass + " w-20"} />
                                    <span>% maka skor</span>
                                    <input type="number" value={tier.score} onChange={e => handleTierChange('revenueTiers', i, 'score', e.target.value)} className={inputClass + " w-20"} />
                                    <button onClick={() => removeTier('revenueTiers', i)} className="text-red-500 hover:text-red-700">&times;</button>
                                </div>
                            ))}
                            <button onClick={() => addTier('revenueTiers')} className="text-sm text-blue-600 hover:text-blue-800 font-semibold mt-2">+ Tambah Jenjang</button>
                        </div>
                         {/* Budget Tiers */}
                        <div>
                            <h3 className="font-semibold text-md text-slate-700 mb-2">KPI 3: Jenjang Skor Anggaran</h3>
                             {config.budgetTiers.sort((a,b) => a.threshold - b.threshold).map((tier, i) => (
                                <div key={i} className="flex items-center gap-2 mb-2">
                                    <span className="text-sm">Jika penggunaan &lt;=</span>
                                    <input type="number" value={tier.threshold} onChange={e => handleTierChange('budgetTiers', i, 'threshold', e.target.value)} className={inputClass + " w-20"} />
                                    <span>% maka skor</span>
                                    <input type="number" value={tier.score} onChange={e => handleTierChange('budgetTiers', i, 'score', e.target.value)} className={inputClass + " w-20"} />
                                    <button onClick={() => removeTier('budgetTiers', i)} className="text-red-500 hover:text-red-700">&times;</button>
                                </div>
                            ))}
                            <button onClick={() => addTier('budgetTiers')} className="text-sm text-blue-600 hover:text-blue-800 font-semibold mt-2">+ Tambah Jenjang</button>
                        </div>
                    </div>

                    {/* Performance Tiers */}
                    <div>
                        <h3 className="font-semibold text-md text-slate-700 mb-2">Kategori Kinerja & Pengali Bonus</h3>
                        {config.performanceTiers.sort((a,b) => b.threshold - a.threshold).map((tier, i) => (
                            <div key={i} className="grid grid-cols-4 items-center gap-2 mb-2">
                                <span className="text-sm">Jika total skor &gt;=</span>
                                <input type="number" value={tier.threshold} onChange={e => handleTierChange('performanceTiers', i, 'threshold', e.target.value)} className={inputClass} />
                                <input type="text" value={tier.name} placeholder="Nama Kategori" onChange={e => handleTierChange('performanceTiers', i, 'name', e.target.value)} className={inputClass} />
                                <div className="flex items-center">
                                    <input type="number" step="0.01" value={tier.multiplier} onChange={e => handleTierChange('performanceTiers', i, 'multiplier', e.target.value)} className={inputClass} />
                                    <span className="ml-2">x</span>
                                    <button onClick={() => removeTier('performanceTiers', i)} className="text-red-500 hover:text-red-700 ml-4">&times;</button>
                                </div>
                            </div>
                        ))}
                        <button onClick={() => addTier('performanceTiers')} className="text-sm text-blue-600 hover:text-blue-800 font-semibold mt-2">+ Tambah Kategori</button>
                    </div>

                </AdminSection>
            </div>
            
            {isGuideVisible && <AdminGuide />}
        </div>
    );
};

export default AdminPanel;
