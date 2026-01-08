
import React, { useState } from 'react';
import KpiManager from './KpiManager';
import SchemeManager from './SchemeManager';

const KpiConfigInstruction: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md overflow-hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center p-5 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white">Petunjuk Konfigurasi KPI</h2>
                <i className={`bx bx-chevron-down text-2xl text-slate-500 dark:text-slate-400 transition-transform transform ${isOpen ? 'rotate-180' : ''}`}></i>
            </button>
            {isOpen && (
                <div className="px-5 pb-6 text-slate-600 dark:text-slate-300 space-y-4 border-t border-slate-200 dark:border-slate-700 pt-4">
                    <p>Halaman ini adalah pusat kendali untuk semua perhitungan insentif. Semua pengaturan di sini bersifat spesifik untuk divisi yang sedang dipilih.</p>
                    <ol className="list-decimal list-inside space-y-3">
                        <li><b>Pengaturan Matriks KPI:</b>
                            <ul className="list-disc list-inside pl-4 text-sm space-y-1 mt-1">
                                <li><b>Metode Kalkulasi:</b> Pilih cara bonus dihitung: berbasis omset, poin, atau mode non-sales untuk pelacakan saja.</li>
                                <li><b>Tambah/Edit KPI:</b> Gunakan formulir di bawah tabel untuk menambahkan KPI baru atau mengedit yang sudah ada.</li>
                                <li><b>Platform/Grup:</b> Tentukan grup untuk KPI tersebut (misal: Shopee, Tim CS). Ini akan mengelompokkan KPI di halaman kalkulator.</li>
                                <li><b>Tipe Target:</b> Pilih apakah target KPI berupa Rupiah (Rp), Persentase (%), atau Angka biasa.</li>
                                <li><b>Tipe Kalkulasi:</b> Tentukan apakah nilai yang lebih tinggi lebih baik (misal: Omset) atau nilai yang lebih rendah lebih baik (misal: Biaya).</li>
                                <li><b>Total Bobot:</b> Pastikan total bobot dari semua KPI untuk satu divisi adalah 100%.</li>
                            </ul>
                        </li>
                        <li><b>Pengaturan Skema & Indikator:</b>
                            <ul className="list-disc list-inside pl-4 text-sm space-y-1 mt-1">
                                <li><b>Skema Bonus (Multiplier):</b> Atur tingkatan bonus berdasarkan pencapaian omset total atau poin. Bagian ini tidak akan muncul jika metode "Non Sales" dipilih.</li>
                                <li><b>Indikator KPI:</b> Atur tingkatan performa kualitatif berdasarkan total poin yang dicapai.</li>
                            </ul>
                        </li>
                    </ol>
                </div>
            )}
        </div>
    );
}

const AdminView: React.FC = () => {
    return (
        <div className="space-y-8">
            <KpiConfigInstruction />
            <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-xl shadow-md">
                <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white">Pengaturan Matriks KPI</h2>
                <KpiManager />
            </div>
            <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-xl shadow-md">
                <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-white">Pengaturan Skema & Indikator</h2>
                <SchemeManager />
            </div>
        </div>
    );
};

export default AdminView;