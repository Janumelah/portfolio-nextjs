'use client';
import { useEffect } from 'react';
import AOS from 'aos';

export default function AosInit() {
  useEffect(() => {
    AOS.init({
      duration: 1000, // kecepatan animasi
      once: true,     // animasi hanya 1x saat muncul pertama kali
    });
  }, []);
  return null;
}
