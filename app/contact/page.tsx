'use client';

import { useEffect, useState } from 'react';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { db } from '@/lib/firebase';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import toast from 'react-hot-toast';

export default function ContactPage() {
  useEffect(() => {
    AOS.init({ duration: 800, once: true });
  }, []);

  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [subjek, setSubjek] = useState('');
  const [pesan, setPesan] = useState('');
  const [lastSubmitTime, setLastSubmitTime] = useState<number | null>(null); // 🛡️ Anti-spam timer

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!nama || !email || !subjek || !pesan) {
      toast.error('Semua kolom harus diisi.');
      return;
    }

    const now = Date.now();
    if (lastSubmitTime && now - lastSubmitTime < 30000) {
      toast.error('Tunggu 30 detik sebelum mengirim ulang.');
      return;
    }
    setLastSubmitTime(now);

    try {
      await addDoc(collection(db, 'pesan'), {
        nama,
        email,
        subjek,
        pesan,
        dibuat: Timestamp.now(),
      });
      toast.success('Pesan berhasil dikirim!');
      setNama('');
      setEmail('');
      setSubjek('');
      setPesan('');
    } catch (error) {
      console.error('Error kirim pesan:', error);
      toast.error('Gagal mengirim pesan.');
    }
  };

  return (
    <div className="pt-10 bg-gradient-to-b from-rose-200 via-white to-pink-100">
      {/* === FULL BANNER === */}
      <section
        data-aos="fade-down"
        className="relative w-full min-h-[85vh] px-6 md:px-12 py-16 overflow-hidden flex items-center justify-center"
      >
        <div className="absolute inset-0 bg-[url('/images/bg-pattern.svg')] bg-cover opacity-10 z-0 pointer-events-none" />
        <div className="absolute top-[-50px] left-[-50px] w-48 h-48 bg-pink-300 opacity-30 rounded-full blur-3xl z-0" />
        <div className="absolute bottom-[-60px] right-[-60px] w-64 h-64 bg-pink-200 opacity-40 rounded-full blur-2xl z-0" />
        <div className="relative z-10 flex flex-col items-center text-center space-y-6 max-w-3xl">
          <h1 className="text-4xl md:text-6xl font-extrabold text-pink-900">
            Contact <span className="text-pink-600">Me</span>
          </h1>
          <p className="text-lg md:text-xl text-pink-700">
            Hubungi saya melalui sosial media atau formulir di bawah ini.
          </p>
        </div>
      </section>

      <section className="px-6 md:px-12 lg:px-24 py-12 lg:py-20">
        <div className="max-w-5xl mx-auto bg-white/70 backdrop-blur-md rounded-3xl shadow-xl p-8 md:p-14 space-y-16">
          <div data-aos="fade-up" className="space-y-4">
            <h2 className="text-2xl font-semibold text-pink-800">Sosial Media</h2>
            <div className="space-y-2 text-pink-700 font-medium">
              <p>📨 Instagram: <span>@janumelah</span></p>
              <p>📨 GitHub: <span className="underline">github.com/Janumelah</span></p>
              <p>📨 Email: <span>janumelah@gmail.com</span></p>
            </div>
          </div>

          <div data-aos="fade-up" data-aos-delay="100" className="space-y-6">
            <h2 className="text-2xl font-semibold text-pink-800">Formulir Pesan</h2>
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <input
                  type="text"
                  placeholder="Nama"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full border border-pink-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-pink-300"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-pink-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-pink-300"
                />
              </div>
              <input
                type="text"
                placeholder="Subjek"
                value={subjek}
                onChange={(e) => setSubjek(e.target.value)}
                className="w-full border border-pink-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-pink-300"
              />
              <textarea
                placeholder="Pesan"
                rows={5}
                value={pesan}
                onChange={(e) => setPesan(e.target.value)}
                className="w-full border border-pink-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-pink-300"
              />
              <button
                type="submit"
                className="bg-pink-400 hover:bg-pink-500 text-white px-6 py-3 rounded-xl font-semibold transition-colors duration-200"
              >
                Kirim Pesan
              </button>
            </form>
          </div>

          <div data-aos="fade-up" data-aos-delay="200" className="pt-6">
            <h2 className="text-2xl font-semibold text-pink-800 mb-6">Biaya Jasa</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="relative bg-pink-100/80 border border-pink-200 rounded-2xl p-6 shadow-md transition-transform duration-300 hover:-translate-y-1 hover:shadow-lg cursor-pointer">
                <h3 className="text-xl font-semibold text-pink-800 mb-2">Proyek Aplikasi</h3>
                <p className="text-pink-700">
                  <span className="font-medium">Estimasi:</span> Rp350.000 – Rp1.000.000
                </p>
              </div>
              <div className="relative bg-pink-100/80 border border-pink-200 rounded-2xl p-6 shadow-md transition-transform duration-300 hover:-translate-y-1 hover:shadow-lg cursor-pointer">
                <span className="absolute top-3 right-3 bg-pink-500 text-white text-xs font-semibold px-2 py-1 rounded-full shadow flex items-center gap-1">
                  <span>⭐</span> Best Seller!
                </span>
                <h3 className="text-xl font-semibold text-pink-800 mb-2">Proyek Desain</h3>
                <p className="text-pink-700">
                  <span className="font-medium">Estimasi:</span> Rp150.000 – Rp500.000
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
