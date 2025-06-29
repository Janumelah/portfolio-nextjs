'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import AOS from 'aos';
import 'aos/dist/aos.css';

export default function ArticleSlugPage() {
  const { slug } = useParams();
  const [artikel, setArtikel] = useState<{
    title: string;
    author?: string;
    content: string;
    image?: string;
    createdAt?: string;
  } | null>(null);

  useEffect(() => {
    AOS.init({ duration: 800, once: true });

    const fetchData = async () => {
      if (!slug) return;
      const docRef = doc(db, 'articles', slug as string);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();

        let formattedDate = 'Tanggal tidak tersedia';
        if (data.createdAt?.toDate) {
          formattedDate = data.createdAt.toDate().toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          });
        } else if (data.year) {
          formattedDate = data.year;
        }

        setArtikel({
          title: data.title,
          author: data.author,
          content: data.content,
          image: data.image || '', // ✅ Ambil gambar dari data Firestore
          createdAt: formattedDate,
        });
      }
    };

    fetchData();
  }, [slug]);

  if (!artikel) return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="min-h-screen px-6 md:px-20 py-16 bg-white">
      <div data-aos="fade-down" className="max-w-3xl mx-auto text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold text-pink-900 mb-4">
          {artikel.title}
        </h1>
        <p className="text-sm md:text-base text-pink-700 italic">
          Ditulis oleh {artikel.author || 'Anonim'} • {artikel.createdAt || 'Tanggal tidak tersedia'}
        </p>
      </div>

      {/* ✅ Tambahkan gambar artikel jika tersedia */}
      {artikel.image && (
        <div data-aos="zoom-in" className="max-w-3xl mx-auto mb-10">
          <img
            src={artikel.image}
            alt={artikel.title}
            className="w-full h-72 object-cover rounded-lg shadow"
          />
        </div>
      )}

      <div
        data-aos="fade-up"
        className="bg-white border border-pink-200 rounded-2xl shadow-lg p-6 md:p-10 max-w-3xl mx-auto space-y-6 text-pink-800 text-base leading-relaxed"
      >
        {artikel.content.split('\n').map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </div>
  );
}
