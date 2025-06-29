'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import {
  onAuthStateChanged,
  signOut,
  User
} from 'firebase/auth';
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  Timestamp,
  setDoc
} from 'firebase/firestore';

import AOS from 'aos';
import 'aos/dist/aos.css';
import { ToastContainer, toast } from 'react-toastify';
import { uploadToCloudinary } from '@/lib/cloudinary';
import 'react-toastify/dist/ReactToastify.css';

// ==== Type Definitions ====
type Article = {
  id: string;
  title: string;
  content: string;
  author: string;
  image: string;
  createdAt: Timestamp;
};

type Pesan = {
  id: string;
  nama: string;
  email: string;
  subjek: string;
  pesan: string;
  dibuat?: { seconds: number };
};

export default function AdminDashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Artikel
  const [articles, setArticles] = useState<Article[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editId, setEditId] = useState<string | null>(null);

  // ✅ Tambahan untuk Cloudinary image:
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState('tidak ada file');

  // Home Section
  const [homeSections, setHomeSections] = useState<string[]>([]);
  const [selectedSection, setSelectedSection] = useState('');
  const [homeTitle, setHomeTitle] = useState('');
  const [homeItems, setHomeItems] = useState<string[]>([]);
  const [newItem, setNewItem] = useState('');
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [newSection, setNewSection] = useState('');

  // Pesan
  const [pesanList, setPesanList] = useState<Pesan[]>([]);
  const [editPesan, setEditPesan] = useState<Pesan | null>(null);
  const [editedMessage, setEditedMessage] = useState('');

  const [activeTab, setActiveTab] = useState<'artikel' | 'home' | 'pesan'>('artikel');

  // Auth
  useEffect(() => {
    AOS.init({ duration: 800, once: true });

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.replace('/secretiveadminz');
      } else {
        setUser(user);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  // Fetch Data
  const fetchArticles = async () => {
    const snapshot = await getDocs(collection(db, 'articles'));
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Article[];
    setArticles(data);
  };

  const fetchPesan = async () => {
    const snapshot = await getDocs(collection(db, 'pesan'));
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Pesan[];
    setPesanList(data);
  };

  const fetchHomeSections = async () => {
    const snapshot = await getDocs(collection(db, 'home'));
    const sections: string[] = [];
    snapshot.forEach(doc => sections.push(doc.id));
    setHomeSections(sections);
    if (!selectedSection && sections.length > 0) {
      setSelectedSection(sections[0]);
    }
  };

  const fetchHomeSection = async () => {
    if (!selectedSection) return;
    const docRef = doc(db, 'home', selectedSection);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data();
      setHomeItems(data.items || []);
      setHomeTitle(data.title || '');
    } else {
      setHomeItems([]);
      setHomeTitle('');
    }
  };

  useEffect(() => {
    if (!loading) {
      fetchArticles();
      fetchPesan();
      fetchHomeSections();
    }
  }, [loading]);

  useEffect(() => {
    if (!loading && selectedSection) {
      fetchHomeSection();
    }
  }, [selectedSection]);

  // Artikel Handlers
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let imageUrl = '';

      // Upload gambar jika ada file baru
      if (imageFile) {
        imageUrl = await uploadToCloudinary(imageFile);
      }

      if (editId) {
        await updateDoc(doc(db, 'articles', editId), {
          title,
          content,
          ...(imageUrl && { image: imageUrl }) // hanya update image jika user upload gambar baru
        });
        toast.success('Artikel diperbarui!');
        setEditId(null);
      } else {
        await addDoc(collection(db, 'articles'), {
          title,
          content,
          author: 'Admin Miaw',
          image: imageUrl,
          createdAt: Timestamp.now()
        });
        toast.success('Artikel berhasil dibuat!');
      }

      setTitle('');
      setContent('');
      setImageFile(null);
      setImagePreview(null);
      fetchArticles();
    } catch (err) {
      console.error(err);
      toast.error('Gagal menyimpan artikel.');
    }
  };

  const handleEdit = (article: Article) => {
    setEditId(article.id);
    setTitle(article.title);
    setContent(article.content);
    setImagePreview(article.image || null); // agar gambar lama terlihat saat edit
  };

  const handleDelete = async (id: string) => {
    await deleteDoc(doc(db, 'articles', id));
    toast.success('Artikel dihapus.');
    fetchArticles();
  };

  // Home Handlers
  const handleAddHomeItem = async () => {
    if (!newItem.trim()) return;
    try {
      const updated = [...homeItems];
      if (editIndex !== null) {
        updated[editIndex] = newItem;
        setEditIndex(null);
      } else {
        updated.push(newItem);
      }
      await updateDoc(doc(db, 'home', selectedSection), {
        items: updated,
        title: homeTitle
      });
      setHomeItems(updated);
      setNewItem('');
      toast.success('Item disimpan.');
    } catch {
      toast.error('Gagal menyimpan item.');
    }
  };

  const handleEditHomeItem = (index: number) => {
    setNewItem(homeItems[index]);
    setEditIndex(index);
  };

  const handleDeleteHomeItem = async (index: number) => {
    const updated = homeItems.filter((_, i) => i !== index);
    await updateDoc(doc(db, 'home', selectedSection), {
      items: updated,
      title: homeTitle
    });
    setHomeItems(updated);
    toast.success('Item dihapus.');
  };

  const handleSaveHomeTitle = async () => {
    try {
      await updateDoc(doc(db, 'home', selectedSection), {
        title: homeTitle,
        items: homeItems
      });
      toast.success('Judul section disimpan!');
    } catch {
      toast.error('Gagal menyimpan judul.');
    }
  };

  const handleCreateNewSection = async () => {
    if (!newSection.trim()) return;
    try {
      const newDocRef = doc(db, 'home', newSection);
      await setDoc(newDocRef, {
        title: newSection,
        items: []
      });
      toast.success(`Section '${newSection}' ditambahkan!`);
      setNewSection('');
      fetchHomeSections();
      setSelectedSection(newSection);
    } catch {
      toast.error('Gagal menambah section.');
    }
  };

  const handleDeleteSection = async () => {
    const confirmed = confirm(`Yakin ingin menghapus section '${selectedSection}'?`);
    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, 'home', selectedSection));
      toast.success('Section dihapus.');
      await fetchHomeSections();
      setSelectedSection(homeSections[0] || '');
    } catch {
      toast.error('Gagal menghapus section.');
    }
  };

  // Pesan Handlers
  const handleDeletePesan = async (id: string) => {
    await deleteDoc(doc(db, 'pesan', id));
    toast.success('Pesan dihapus.');
    fetchPesan();
  };

  const handleUpdatePesan = async () => {
    if (!editPesan) return;
    await updateDoc(doc(db, 'pesan', editPesan.id), {
      ...editPesan,
      pesan: editedMessage
    });
    setEditPesan(null);
    setEditedMessage('');
    toast.success('Pesan diperbarui.');
    fetchPesan();
  };

  if (loading) return <p className="text-center py-10">Memuat dashboard...</p>;

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="max-w-4xl mx-auto mt-10 p-6 space-y-6" data-aos="fade-up">
        <h1 className="text-3xl font-bold text-pink-700 text-center">Dashboard Admin</h1>
        <p className="text-center text-pink-600">Halo, {user?.email}!</p>

        {/* Tabs */}
        <div className="flex justify-center space-x-4 my-6">
          <button
            onClick={() => setActiveTab('artikel')}
            className={`px-4 py-2 rounded transition ${
              activeTab === 'artikel'
                ? 'bg-pink-500 text-white'
                : 'bg-gray-100 text-pink-700 hover:bg-pink-200 hover:text-pink-900'
            }`}
          >
            Artikel
          </button>
          <button
            onClick={() => setActiveTab('home')}
            className={`px-4 py-2 rounded transition ${
              activeTab === 'home'
                ? 'bg-pink-500 text-white'
                : 'bg-gray-100 text-pink-700 hover:bg-pink-200 hover:text-pink-900'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => setActiveTab('pesan')}
            className={`px-4 py-2 rounded transition ${
              activeTab === 'pesan'
                ? 'bg-pink-500 text-white'
                : 'bg-gray-100 text-pink-700 hover:bg-pink-200 hover:text-pink-900'
            }`}
          >
            Pesan
          </button>
        </div>

        {/* Artikel Tab */}
        {activeTab === 'artikel' && (
          <>
            <h2 className="text-2xl font-bold mt-8 underline">Manage Konten Artikel:</h2>
            <form onSubmit={handleSubmit} className="space-y-4 bg-pink-50 p-4 rounded shadow">
              <input
                type="text"
                placeholder="Judul Artikel"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full p-2 border rounded"
              />

              <textarea
                placeholder="Isi Artikel"
                value={content}
                onChange={e => setContent(e.target.value)}
                className="w-full p-2 border rounded"
              />

              {/* === Tambahan Input Upload Gambar === */}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setImageFile(file);
                    setImagePreview(URL.createObjectURL(file));
                  }
                }}
                className="w-full p-2 border rounded"
              />

              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-48 object-cover rounded"
                />
              )}
              {/* === End Tambahan === */}

              <button
                type="submit"
                className="bg-pink-500 text-white px-4 py-2 rounded hover:bg-pink-600"
              >
                {editId ? 'Update Artikel' : 'Buat Artikel'}
              </button>
            </form>

            <div className="grid gap-4 sm:grid-cols-2">
            {articles.map(article => (
              <div key={article.id} className="bg-white border rounded p-4 shadow">
                {article.image && (
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-40 object-cover rounded mb-2"
                  />
                )}
                <h3 className="text-lg font-bold text-pink-700">{article.title}</h3>
                <p className="text-sm text-gray-700 mt-2">{article.content}</p>
                <div className="flex justify-end space-x-3 mt-4 text-sm">
                  <button onClick={() => handleEdit(article)} className="text-blue-500 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(article.id)} className="text-red-500 hover:underline">Hapus</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

        {/* Home Tab */}
        {activeTab === 'home' && (
          <>
            <h2 className="text-2xl font-bold mt-8 underline">Manage Konten Home:</h2>
            <div className="space-y-4 bg-white border rounded p-4 shadow">
              <div className="flex flex-wrap gap-2 items-center">
                <select value={selectedSection} onChange={e => setSelectedSection(e.target.value)} className="border p-2 rounded">
                  {homeSections.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <button onClick={handleDeleteSection} className="text-red-500 underline text-sm ml-2">Hapus Section</button>
              </div>

              <input type="text" placeholder="Buat Section Baru" value={newSection} onChange={e => setNewSection(e.target.value)} className="w-full border p-2 rounded mt-2" />
              <button onClick={handleCreateNewSection} className="bg-pink-500 text-white px-4 py-2 rounded hover:bg-pink-600">Tambah Section Baru</button>

              <input type="text" placeholder="Judul Section" value={homeTitle} onChange={e => setHomeTitle(e.target.value)} className="w-full border p-2 rounded" />
              <button onClick={handleSaveHomeTitle} className="bg-pink-500 text-white px-4 py-2 rounded hover:bg-pink-600">Simpan Judul</button>

              <div className="flex gap-3 mt-4">
                <input type="text" placeholder="Tambah atau Edit Item" value={newItem} onChange={e => setNewItem(e.target.value)} className="flex-1 border p-2 rounded" />
                <button onClick={handleAddHomeItem} className="bg-pink-500 text-white px-4 py-2 rounded hover:bg-pink-600">{editIndex !== null ? 'Simpan Perubahan' : 'Tambah Item'}</button>
              </div>

              <ul className="list-disc pl-5 space-y-1 text-pink-700 mt-4">
                {homeItems.map((item, i) => (
                  <li key={i} className="flex justify-between items-center">
                    <span>{item}</span>
                    <div className="space-x-2 text-sm">
                      <button onClick={() => handleEditHomeItem(i)} className="text-blue-500 hover:underline">Edit</button>
                      <button onClick={() => handleDeleteHomeItem(i)} className="text-red-500 hover:underline">Hapus</button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {/* Pesan Tab */}
        {activeTab === 'pesan' && (
          <>
            <h2 className="text-2xl font-bold mt-8 underline">Manage Pesan Masuk:</h2>
            <div className="space-y-4 bg-white border rounded p-4 shadow">
              {pesanList.length === 0 ? (
                <p className="text-sm text-gray-500">Belum ada pesan masuk.</p>
              ) : (
                pesanList.map((pesan) => (
                  <div key={pesan.id} className="border-b pb-3 mb-3">
                    <p className="text-pink-700 font-semibold">{pesan.nama} ({pesan.email})</p>
                    <p className="text-sm text-pink-800 font-medium">Subjek: {pesan.subjek}</p>
                    {editPesan?.id === pesan.id ? (
                      <div className="mt-2 space-y-2">
                        <textarea className="w-full p-2 border rounded" value={editedMessage} onChange={(e) => setEditedMessage(e.target.value)} />
                        <button onClick={handleUpdatePesan} className="bg-pink-500 text-white px-3 py-1 rounded hover:bg-pink-600 text-sm">Simpan Perubahan</button>
                        <button onClick={() => { setEditPesan(null); setEditedMessage(''); }} className="text-gray-500 text-sm underline ml-2">Batal</button>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-700 mt-1">{pesan.pesan}</p>
                    )}
                    <p className="text-xs text-gray-400">
                      {pesan.dibuat?.seconds
                        ? new Date(pesan.dibuat.seconds * 1000).toLocaleString()
                        : 'Waktu tidak tersedia'}
                    </p>
                    <div className="flex justify-end space-x-3 text-sm mt-1">
                      <button onClick={() => { setEditPesan(pesan); setEditedMessage(pesan.pesan); }} className="text-blue-500 hover:underline">Edit</button>
                      <button onClick={() => handleDeletePesan(pesan.id)} className="text-red-500 hover:underline">Hapus</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        <div className="text-center">
          <button onClick={async () => {
            await signOut(auth);
            router.replace('/secretiveadminz');
          }} className="text-pink-700 underline text-sm hover:text-pink-900 mt-4">
            Logout
          </button>
        </div>
      </div>
    </>
  );
}
