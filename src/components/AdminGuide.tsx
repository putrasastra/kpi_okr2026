import React from "react";
import Card from "./common/Card";

const Section = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="mb-6">
    <h3 className="text-lg font-bold text-slate-800 border-b-2 border-slate-200 pb-2 mb-3">
      {title}
    </h3>
    <div className="space-y-3 text-slate-700">{children}</div>
  </div>
);

const Tip = ({ children }: { children: React.ReactNode }) => (
  <div className="bg-yellow-50 border-l-4 border-yellow-500 text-yellow-800 p-4 my-2 rounded-md">
    <p className="font-bold">📝 Catatan Admin:</p>
    <div className="text-sm mt-1">{children}</div>
  </div>
);

const AdminGuide = () => {
  return (
    <Card className="mt-8" id="admin-guide">
      <h2 className="text-2xl font-bold text-slate-800 mb-4">
        Panduan Konfigurasi Admin Panel
      </h2>
      <p className="mb-6 text-slate-600">
        Dokumen ini menjelaskan setiap parameter yang dapat Anda atur di Admin
        Panel. Gunakan panduan ini untuk merancang skema bonus yang sesuai
        dengan tujuan bisnis perusahaan.
      </p>

      <Section title="Pengaturan Dasar">
        <p>
          Ini adalah variabel fundamental yang menjadi dasar perhitungan bonus.
        </p>
        <ul className="list-disc list-inside space-y-1 mt-2 text-sm">
          <li>
            <strong>Gaji Pokok:</strong> Gaji dasar advertiser sebelum bonus.
          </li>
          <li>
            <strong>Persentase Bonus Maksimal:</strong> Persentase dari gaji
            pokok yang menjadi 'pot' bonus maksimal yang bisa diraih jika
            seorang advertiser mencapai kategori kinerja tertinggi.
          </li>
          <li>
            <strong>Target Pendapatan, ROAS, Anggaran:</strong> Ini adalah
            baseline kinerja (100%) yang harus dicapai oleh advertiser.
          </li>
        </ul>
      </Section>

      <Section title="Konfigurasi KPI & Skor">
        <p>
          Bagian ini memberikan Anda kontrol penuh atas "mesin" perhitungan
          bonus. Anda bisa menentukan metrik mana yang paling penting dan
          bagaimana kinerja dinilai.
        </p>

        <div>
          <h4 className="font-bold text-md text-slate-800">A. Bobot KPI</h4>
          <p className="mt-1">
            Bobot menentukan seberapa besar pengaruh setiap KPI terhadap skor
            total. KPI dengan bobot lebih tinggi akan memiliki dampak yang lebih
            besar pada bonus final.
          </p>
          <Tip>
            Pastikan total dari ketiga bobot (ROAS, Revenue, Budget) adalah{" "}
            <strong>100%</strong>. Jika tidak, perhitungan skor tertimbang
            mungkin tidak intuitif. Gunakan bobot untuk menekankan prioritas
            bisnis, misalnya, naikkan bobot ROAS jika profitabilitas adalah
            fokus utama.
          </Tip>
        </div>

        <div className="mt-4">
          <h4 className="font-bold text-md text-slate-800">
            B. Aturan Skor ROAS
          </h4>
          <p className="mt-1">
            Bagian ini mengatur skor untuk KPI ROAS secara lebih detail.
          </p>
          <ul className="list-disc list-inside space-y-1 mt-2 text-sm">
            <li>
              <strong>Skor Maksimal:</strong> Batas atas untuk skor akhir ROAS.
              Ini mencegah skor menjadi terlalu tinggi dan tidak proporsional,
              bahkan jika advertiser mencapai ROAS yang ekstrim. Nilai umum
              adalah 120-130.
            </li>
            <li>
              <strong>Poin Booster:</strong> Poin tambahan yang diberikan ke
              skor ROAS jika advertiser melampaui target pendapatan. Ini
              menciptakan insentif kuat untuk tidak hanya mencapai ROAS yang
              baik, tetapi juga mendorong pertumbuhan pendapatan.
            </li>
            <li>
              <strong>Poin Booster Maksimal:</strong> Batas atas untuk poin
              booster yang bisa didapat.
            </li>
          </ul>
        </div>

        <div className="mt-4">
          <h4 className="font-bold text-md text-slate-800">
            C. Jenjang Skor (Pendapatan & Anggaran)
          </h4>
          <p className="mt-1">
            Ini adalah sistem berbasis aturan untuk memberikan skor. Kalkulator
            akan memeriksa setiap jenjang dari atas ke bawah dan menerapkan skor
            dari aturan pertama yang terpenuhi.
          </p>
          <Tip>
            Untuk <strong>Pendapatan</strong>, urutkan jenjang dari ambang batas
            tertinggi ke terendah (misalnya, {">="}120%, {">="}100%, dst.).
            Untuk <strong>Anggaran</strong>, urutkan dari ambang batas terendah
            ke tertinggi (misalnya, &lt;=80%, &lt;=95%, dst.), karena penggunaan
            yang lebih rendah lebih baik.
          </Tip>
        </div>

        <div className="mt-4">
          <h4 className="font-bold text-md text-slate-800">
            D. Kategori Kinerja & Pengali Bonus
          </h4>
          <p className="mt-1">
            Setelah Total Skor Kinerja dihitung (dari penjumlahan skor
            tertimbang), skor tersebut akan dicocokkan dengan jenjang ini untuk
            menentukan kategori kinerja dan pengali bonus final.
          </p>
          <ul className="list-disc list-inside space-y-1 mt-2 text-sm">
            <li>
              <strong>Jika total skor &gt;=:</strong> Ambang batas skor untuk
              masuk ke kategori ini.
            </li>
            <li>
              <strong>Nama Kategori:</strong> Label untuk tingkat kinerja
              (misal: "Luar Biasa").
            </li>
            <li>
              <strong>Pengali:</strong> Faktor yang akan dikalikan dengan bonus
              maksimal. Pengali 1.0 berarti advertiser mendapatkan 100% dari
              bonus yang dialokasikan, sedangkan 1.25 berarti mereka mendapatkan
              125%.
            </li>
          </ul>
          <Tip>
            Pastikan jenjang ini mencakup semua kemungkinan skor, dari yang
            tertinggi hingga terendah (termasuk kategori "Tidak Dapat Bonus"
            dengan pengali 0) untuk menghindari kasus yang tidak terdefinisi.
          </Tip>
        </div>
      </Section>
    </Card>
  );
};

export default AdminGuide;
