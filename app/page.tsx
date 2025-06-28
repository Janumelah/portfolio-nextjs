'use client';

import { useEffect, useState } from 'react';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface SectionData {
  id: string;
  title: string;
  items: string[];
}

export default function HomePage() {
  const [sections, setSections] = useState<SectionData[]>([]);

  useEffect(() => {
    AOS.init({ duration: 800, once: true });

    const fetchSections = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'home'));
        const data: SectionData[] = [];

        querySnapshot.forEach(docSnap => {
          const docData = docSnap.data();
          data.push({
            id: docSnap.id,
            title: docData.title || docSnap.id,
            items: docData.items || [],
          });
        });

        // Urutkan agar urutan tetap konsisten (opsional)
        const sortedData = data.sort((a, b) =>
          a.title.localeCompare(b.title)
        );

        setSections(sortedData);
      } catch (error) {
        console.error('Error fetching sections:', error);
      }
    };

    fetchSections();
  }, []);

  return (
    <div className="pt-10">
      {/* === FULL WIDTH BANNER === */}
      <section
        data-aos="fade-down"
        className="relative w-full min-h-[85vh] bg-gradient-to-b from-rose-200 via-white to-pink-200 px-6 md:px-12 py-16 overflow-hidden flex items-center justify-center"
      >
        <div className="absolute inset-0 bg-[url('/images/bg-pattern.svg')] bg-cover opacity-10 z-0 pointer-events-none" />
        <div className="absolute top-[-50px] left-[-50px] w-48 h-48 bg-pink-300 opacity-30 rounded-full blur-3xl z-0" />
        <div className="absolute bottom-[-60px] right-[-60px] w-64 h-64 bg-pink-200 opacity-40 rounded-full blur-2xl z-0" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-center gap-10 md:gap-24 w-full max-w-5xl">
          <div className="flex-shrink-0" data-aos="fade-down">
            <img
              src="/images/meeeee.png"
              alt="My Photo"
              className="w-52 h-52 md:w-56 md:h-66 rounded-full object-cover border-4 border-white shadow-xl"
            />
          </div>

          <div
            className="text-center md:text-left md:ml-2 space-y-6 max-w-xl"
            data-aos="fade-down"
          >
            <span className="text-sm uppercase tracking-widest text-pink-600 bg-white/70 px-4 py-1 rounded-full shadow">
              Portfolio
            </span>

            <h1 className="text-4xl md:text-6xl font-extrabold text-pink-900 leading-tight">
              Hi, I’m <span className="text-pink-600">Janumelah!</span>
            </h1>

            <p className="text-lg md:text-xl text-pink-700">
              Software Developer | Designer | Software Tester
            </p>

            <p className="text-lg md:text-xl text-pink-700">
              Saya Janumelah, seorang mahasiswa yang memiliki ketertarikan tinggi di bidang teknologi dan desain digital! 
            </p>
          </div>
        </div>
      </section>

      {/* === SECTION LIST === */}
      <div className="space-y-0">
        {sections.map((section, index) => (
          <Section
            key={section.id}
            id={section.id}
            title={section.title}
            items={section.items}
            bg={index % 2 === 0 ? 'white' : 'pink'}
          />
        ))}
      </div>
    </div>
  );
}

function Section({
  title,
  items,
  id,
  bg,
}: {
  title: string;
  items: string[];
  id?: string;
  bg: 'white' | 'pink';
}) {
  const bgClass =
    bg === 'pink'
      ? 'bg-gradient-to-b from-pink-50 via-white to-pink-100'
      : 'bg-gradient-to-b from-white via-rose-50 to-white';

  return (
    <section
      id={id}
      data-aos="fade-down"
      className={`w-full ${bgClass} px-6 md:px-20 py-16 border-b border-pink-200`}
    >
      <div className="max-w-6xl mx-auto space-y-4 text-center">
        <h2 className="text-3xl font-semibold text-pink-800">{title}</h2>
        <ul className="list-disc list-inside text-pink-700 space-y-1">
          {items.length > 0 ? (
            items.map((item, i) => <li key={i}>{item}</li>)
          ) : (
            <li className="italic text-sm text-pink-400">Tidak ada data.</li>
          )}
        </ul>
      </div>
    </section>
  );
}
