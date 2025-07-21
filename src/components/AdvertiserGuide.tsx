
import React from 'react';
import Card from './common/Card';

const Section = ({ title, children }: { title: string, children: React.ReactNode }) => (
    <div className="mb-6">
        <h3 className="text-lg font-bold text-slate-800 border-b-2 border-slate-200 pb-2 mb-3">{title}</h3>
        <div className="space-y-3 text-slate-700">{children}</div>
    </div>
);

const Insight = ({ children }: { children: React.ReactNode }) => (
    <div className="bg-blue-50 border-l-4 border-blue-500 text-blue-800 p-4 my-2 rounded-md">
        <p className="font-bold">💡 Insight & Strategi:</p>
        <div className="text-sm mt-1">{children}</div>
    </div>
);

const AdvertiserGuide = () => {
    return (
        <Card className="mt-8" id="advertiser-guide">
            <h2 className="text-2xl font-bold text-slate-800 mb-4">Panduan Anda untuk Memaksimalkan Bonus</h2>
            <p className="mb-6 text-slate-600">
                Selamat datang di kalkulator bonus Anda! Dokumen ini adalah panduan Anda untuk memahami bagaimana kinerja iklan Anda diubah menjadi bonus. Gunakan ini untuk merencanakan strategi dan mencapai penghasilan tertinggi!
            </p>
            
            <Section title="Memahami KPI Anda">
                <p>Ada tiga Key Performance Indicators (KPI) utama yang menentukan skor Anda. Perhatikan <strong>Bobot</strong> setiap KPI, karena ini menunjukkan seberapa penting KPI tersebut bagi total bonus Anda.</p>
                
                <div className="mt-4">
                    <h4 className="font-bold text-md text-slate-800">A. KPI 1: ROAS (Return on Ad Spend)</h4>
                    <p className="mt-1">KPI ini mengukur keuntungan yang Anda hasilkan untuk setiap Rupiah yang dihabiskan untuk iklan. Ini seringkali menjadi KPI yang paling penting.</p>
                    <ul className="list-disc list-inside space-y-1 mt-2 text-sm">
                        <li><strong>Skor Dasar:</strong> Perbandingan langsung antara ROAS Anda dengan target. Jika Anda mencapai target, skor Anda 100. Jika Anda melampauinya, skor Anda di atas 100.</li>
                        <li><strong>Skor Booster:</strong> Ini adalah bonus spesial! Jika Anda berhasil melampaui <strong>Target Pendapatan</strong>, Anda akan mendapatkan poin ekstra untuk skor ROAS Anda. Semakin jauh Anda melampaui target pendapatan, semakin besar boosternya.</li>
                        <li><strong>Skor Akhir:</strong> Gabungan dari Skor Dasar dan Skor Booster.</li>
                    </ul>
                     <Insight>
                        Fokus untuk mendapatkan pendapatan setinggi mungkin dari biaya iklan serendah mungkin. Namun, jangan lupakan kekuatan <strong>Skor Booster</strong>. Terkadang, menaikkan sedikit biaya iklan untuk mengejar pendapatan yang jauh lebih besar bisa sangat menguntungkan karena akan memberikan Anda "bonus ganda": skor pendapatan yang lebih tinggi DAN skor ROAS yang di-boost.
                    </Insight>
                </div>
                
                <div className="mt-4">
                    <h4 className="font-bold text-md text-slate-800">B. KPI 2: Pencapaian Pendapatan</h4>
                    <p className="mt-1">KPI ini mengukur seberapa baik Anda mencapai target pendapatan yang telah ditetapkan.</p>
                     <ul className="list-disc list-inside space-y-1 mt-2 text-sm">
                        <li><strong>Pencapaian:</strong> Persentase realisasi pendapatan Anda dibandingkan dengan target. 110% berarti Anda melampaui target sebesar 10%.</li>
                        <li><strong>Skor Akhir:</strong> Skor Anda ditentukan oleh jenjang (tier) yang ditetapkan perusahaan. Biasanya, semakin tinggi persentase pencapaian, semakin tinggi skornya, dengan skor maksimal untuk pencapaian yang luar biasa (misal: di atas 120%).</li>
                    </ul>
                    <Insight>
                       Target utama Anda adalah melampaui target pendapatan sejauh mungkin. Ingat, melampaui target ini tidak hanya memberi Anda skor tinggi di sini, tetapi juga mengaktifkan <strong>Skor Booster</strong> untuk KPI ROAS Anda. Ini adalah kemenangan ganda!
                    </Insight>
                </div>

                <div className="mt-4">
                    <h4 className="font-bold text-md text-slate-800">C. KPI 3: Optimalisasi Anggaran</h4>
                    <p className="mt-1">KPI ini menilai efisiensi Anda. Apakah Anda bisa mencapai target tanpa menghabiskan seluruh anggaran?</p>
                     <ul className="list-disc list-inside space-y-1 mt-2 text-sm">
                        <li><strong>Penggunaan:</strong> Persentase dari total anggaran yang Anda gunakan.</li>
                        <li><strong>Skor Akhir:</strong> Anda mendapat skor lebih tinggi jika bisa efisien (menggunakan persentase anggaran yang lebih kecil). Menghabiskan anggaran berlebihan (di atas 100%) biasanya akan menghasilkan skor nol untuk KPI ini.</li>
                    </ul>
                    <Insight>
                       Ini adalah tentang keseimbangan. Cobalah untuk mencapai target ROAS dan Pendapatan Anda dengan biaya serendah mungkin. Namun, jangan terlalu hemat hingga Anda gagal mencapai Target Pendapatan, karena KPI Pendapatan biasanya memiliki bobot yang lebih besar. Prioritaskan target pendapatan, lalu efisiensikan biayanya.
                    </Insight>
                </div>
            </Section>

            <Section title="Bagaimana Skor Akhir Dihitung?">
                <p>
                    Total skor kinerja Anda <strong>BUKAN</strong> penjumlahan langsung dari skor akhir setiap KPI. Di sinilah konsep <strong>Bobot</strong> menjadi sangat penting.
                </p>
                <p className="font-semibold mt-2">Skor Tertimbang: Kontribusi Nyata Setiap KPI</p>
                <p>Setiap skor akhir KPI akan dikalikan dengan bobotnya. Hasilnya adalah "Skor Tertimbang".</p>
                <div className="bg-slate-100 p-3 rounded-md text-sm text-slate-800 font-mono my-2">
                    Skor Tertimbang = Skor Akhir KPI * Bobot KPI (%)
                </div>
                <p><strong>Total Skor Kinerja</strong> Anda adalah jumlah dari ketiga Skor Tertimbang tersebut.</p>
                <Insight>
                    Perhatikan baik-baik bobot setiap KPI. Jika ROAS memiliki bobot 50%, maka setengah dari bonus Anda bergantung pada KPI tersebut. Pusatkan strategi Anda pada KPI dengan bobot tertinggi untuk dampak maksimal pada bonus Anda.
                </Insight>
            </Section>

            <Section title="Dari Total Skor Menjadi Bonus Final">
                 <p>Total Skor Kinerja Anda akan menempatkan Anda dalam sebuah <strong>Kategori Kinerja</strong> (misalnya "Target Tercapai" atau "Luar Biasa"). Setiap kategori memiliki <strong>Pengali Bonus</strong>-nya sendiri.</p>
                 <div className="bg-slate-100 p-3 rounded-md text-sm text-slate-800 font-mono my-2">
                    Bonus Final = (Gaji Pokok * Persen Bonus Maksimal) * Pengali Bonus Anda
                </div>
                 <Insight>
                    Tujuan akhir Anda adalah mencapai Total Skor setinggi mungkin untuk masuk ke kategori kinerja teratas. Ini akan memberi Anda pengali bonus terbesar. Gunakan kalkulator ini sebagai simulator: "Bagaimana jika saya menaikkan pendapatan 10%?" atau "Bagaimana jika saya bisa menekan biaya 5%?". Ini akan membantu Anda menemukan jalan terbaik menuju bonus maksimal.
                </Insight>
            </Section>
        </Card>
    );
};

export default AdvertiserGuide;
