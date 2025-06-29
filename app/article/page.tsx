'use client';

import { useEffect, useState } from 'react';
import AOS from 'aos';
import 'aos/dist/aos.css';
import Link from 'next/link';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface Article {
  id: string;
  title: string;
  content: string;
  image?: string; // ✅ Tambahkan properti image
}

export default function ArticlePage() {
  const [articles, setArticles] = useState<Article[]>([]);

  useEffect(() => {
    AOS.init({ duration: 800, once: true });

    const fetchArticles = async () => {
      const snapshot = await getDocs(collection(db, 'articles'));
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Article[];
      setArticles(data);
    };

    fetchArticles();
  }, []);

  return (
    <div className="pt-10 bg-gradient-to-b from-rose-200 via-white to-pink-100">
      {/* === FULL WIDTH BANNER === */}
      <section
        data-aos="fade-down"
        className="relative w-full min-h-[85vh] px-6 md:px-12 py-16 overflow-hidden flex items-center justify-center"
      >
        <div className="absolute inset-0 bg-[url('/images/bg-pattern.svg')] bg-cover opacity-10 z-0 pointer-events-none" />
        <div className="absolute top-[-50px] left-[-50px] w-48 h-48 bg-pink-300 opacity-30 rounded-full blur-3xl z-0" />
        <div className="absolute bottom-[-60px] right-[-60px] w-64 h-64 bg-pink-200 opacity-40 rounded-full blur-2xl z-0" />

        <div className="relative z-10 text-center max-w-3xl space-y-6">
          <h1 className="text-4xl md:text-6xl font-extrabold text-pink-900 leading-tight">
            Article
          </h1>
          <p className="text-lg md:text-xl text-pink-700">
            Semua kumpulan artikel terkini.
          </p>
        </div>
      </section>

      {/* === ISI ARTIKEL DINAMIS === */}
      <section data-aos="fade-up" className="w-full px-6 md:px-20 py-16">
        <div className="max-w-4xl mx-auto grid grid-cols-1 gap-8">
          {articles.map((article) => (
            <div
              key={article.id}
              className="bg-white border border-pink-200 rounded-2xl shadow-lg p-6 md:p-8 space-y-4 transition hover:shadow-xl"
            >

              {/* ✅ Tampilkan gambar jika tersedia */}
              {article.image && (
                <img
                  src={article.image}
                  alt={article.title}
                  className="w-full h-60 object-cover rounded-lg mb-3"
                />
              )}

              <h2 className="text-2xl font-semibold text-pink-800 mb-2">{article.title}</h2>
              <p className="text-pink-800 text-base leading-relaxed">
                {article.content.slice(0, 150)}...
              </p>
              <Link
                href={`/article/${article.id}`}
                className="inline-block bg-pink-400 !text-white visited:!text-white px-4 py-2 rounded-full hover:bg-pink-500 transition font-semibold text-sm"
              >
                Baca Selengkapnya →
              </Link>
            </div>
          ))}
        </div>
      </section>

      <footer className="bg-pink-100 text-center py-6 text-pink-700 text-sm"></footer>
    </div>
  );
}
