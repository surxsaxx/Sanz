"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { collection, doc, onSnapshot, setDoc, deleteDoc, updateDoc } from "firebase/firestore";
import { signInWithPopup, signOut, onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { db, auth, googleProvider } from "../lib/firebase";
import {
  Cuboid,
  History as HistoryIcon,
  Users as UsersIcon,
  Shield,
  Upload,
  Lock,
  LogOut,
  Download,
  CheckCircle,
  Eye,
  Trash,
  Info,
  Clock,
  IdCard,
  Crown,
  File,
  X,
  Plus,
  ArrowLeft,
  CloudUpload,
  AlertTriangle,
  Github,
  Send,
  Heart,
  Search,
  Box,
  User,
  UserCheck,
  UserCog,
  ChevronUp,
  Code,
  BookOpen,
  Settings,
  CloudDownload
} from "lucide-react";

type Module = {
  id: number;
  name: string;
  version: string;
  type: string;
  platform: string;
  downloads: number;
  description: string;
  features: string[];
  author: string;
  repo: string;
  fileSize: string;
  fileFormat: string;
  fileName: string;
  fileData: string | null;
  installSteps: string[];
  changelog: string[];
};

type Visitor = {
  id: string;
  name: string;
  icon: string;
  arrivedAt: string;
  timestamp: number;
};

type HistoryEntry = {
  id: number;
  modId: number;
  name: string;
  version: string;
  type: string;
  author: string;
  fileSize: string;
  fileFormat: string;
  downloadedAt: string;
};

type Toast = {
  id: number;
  type: "success" | "error" | "info" | "warning";
  message: string;
};

const DEFAULT_MODULES: Module[] = [
  {
    id: 1,
    name: 'Encore Tweaks Module',
    version: 'v3.1.0',
    type: 'v1',
    platform: 'magisk',
    downloads: 280,
    description: 'Modul tuning performa tingkat kernel. Memanipulasi governor CPU, prioritas GPU, dan buffer jaringan.',
    features: ['Fix frame pacing & stabilkan FPS', 'Agresif RAM clearing', 'Atur CPU/GPU untuk game'],
    author: '@brains82',
    repo: 'https://github.com/brains82/encore-tweaks',
    fileSize: '2.4 MB',
    fileFormat: '.zip',
    fileName: 'encore_tweaks_v3.1.0.zip',
    fileData: null,
    installSteps: ['Pastikan perangkat di-root dengan Magisk', 'Buka Magisk Manager > Modules', 'Klik "Install from Storage" pilih file', 'Konfirmasi & tunggu selesai', 'Reboot perangkat'],
    changelog: ['v3.1.0: Fix bug governor CPU', 'v3.0.0: Fitur network buffer', 'v2.5.0: Optimasi Android 14']
  },
  {
    id: 2,
    name: 'VOID Battery v3.5',
    version: 'v3.5.0',
    type: 'v2',
    platform: 'axmanager',
    downloads: 290,
    description: 'Optimasi baterai cerdas tanpa root. Menggunakan ADB untuk manajemen aplikasi adaptif.',
    features: ['Adaptive Learning', 'Deteksi charging & suhu', 'Mode Doze & background'],
    author: 'VOID TEAM',
    repo: '',
    fileSize: '1.8 MB',
    fileFormat: '.apk',
    fileName: 'void_battery_v3.5.0.apk',
    fileData: null,
    installSteps: ['Aktifkan Developer Options', 'Buka AxManager > Wireless Debugging', 'Masuk Plugin > Install from Storage', 'Pilih file & konfirmasi', 'Reboot perangkat'],
    changelog: ['v3.5.0: Adaptive Learning', 'v3.2.0: Perbaikan deteksi suhu', 'v3.0.0: Rilis pertama']
  },
  {
    id: 3,
    name: 'HyperPerf+',
    version: 'v3.0',
    type: 'v3',
    platform: 'ksu',
    downloads: 390,
    description: 'Konfigurator kernel universal untuk HyperOS/MIUI. Pendekatan opt-in tanpa ubah default.',
    features: ['Strict opt-in system', 'Live stats CPU & FPS', 'Support Snapdragon & MediaTek'],
    author: '@SrMatdroid',
    repo: 'https://github.com/SrMatdroid/HyperPerf',
    fileSize: '3.1 MB',
    fileFormat: '.zip',
    fileName: 'hyperperf_v3.0.zip',
    fileData: null,
    installSteps: ['Pastikan perangkat di-root dengan KernelSU', 'Buka KernelSU Manager > Modules', 'Klik "Install from Storage" pilih file', 'Konfirmasi & tunggu selesai', 'Reboot perangkat'],
    changelog: ['v3.0: Fix SF Reuse Layer', 'v2.5: Russian language', 'v2.0: Optimasi boot time']
  },
  {
    id: 4,
    name: 'VOID Touch Optimizer',
    version: 'v4.6.0',
    type: 'v4',
    platform: 'axmanager',
    downloads: 358,
    description: 'Optimasi respons layar untuk Android 10+ via ADB. Kurangi delay sentuhan.',
    features: ['Touch Pipeline Optimization', 'Smart Refresh Control', 'Mode Gaming', 'Turbo 30ms'],
    author: 'VOID TEAM',
    repo: '',
    fileSize: '1.2 MB',
    fileFormat: '.apk',
    fileName: 'void_touch_v4.6.0.apk',
    fileData: null,
    installSteps: ['Aktifkan Developer Options', 'Buka AxManager > Wireless Debugging', 'Masuk Plugin > Install from Storage', 'Pilih file & konfirmasi', 'Reboot perangkat'],
    changelog: ['v4.6.0: Turbo 30ms', 'v4.2.0: Removed root', 'v4.0.0: NEMESIS rilis']
  },
  {
    id: 5,
    name: 'Project Diablo Pro',
    version: 'v4.7.0',
    type: 'v5',
    platform: 'magisk',
    downloads: 37,
    description: 'Modul gaming universal untuk MediaTek, Snapdragon, Exynos, Tensor, Kirin.',
    features: ['4 profil: Performance, Balance, Battery, Gaming', 'Lock FPS Daemon', 'Floating panel'],
    author: '@diablo_team',
    repo: '',
    fileSize: '20.2 MB',
    fileFormat: '.zip',
    fileName: 'diablo_pro_v4.7.0.zip',
    fileData: null,
    installSteps: ['Pastikan perangkat di-root dengan Magisk', 'Buka Magisk Manager > Modules', 'Klik "Install from Storage" pilih file', 'Konfirmasi & tunggu selesai', 'Reboot perangkat'],
    changelog: ['v4.7.0: DiabloAI v3', 'v4.5.0: Support Tensor & Kirin', 'v4.0.0: Rilis pertama']
  },
  {
    id: 6,
    name: 'AxVision Project',
    version: 'v2.1.0',
    type: 'v1',
    platform: 'axmanager',
    downloads: 126,
    description: 'Plugin AxManager untuk optimasi gaming. Atur kompilasi game & tuning OS otomatis.',
    features: ['Auto Preload Asset', 'Re-Compiler Package', 'Smart Cache Cleaner'],
    author: '@reljawa',
    repo: '',
    fileSize: '1.5 MB',
    fileFormat: '.apk',
    fileName: 'axvision_v2.1.0.apk',
    fileData: null,
    installSteps: ['Aktifkan Developer Options', 'Buka AxManager > Wireless Debugging', 'Masuk Plugin > Install from Storage', 'Pilih file & konfirmasi', 'Reboot perangkat'],
    changelog: ['v2.1.0: Kompatibilitas Android 14', 'v2.0.0: OS Tuning', 'v1.0.0: Rilis pertama']
  }
];

export default function App() {
  const [isMounted, setIsMounted] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  
  const [modules, setModules] = useState<Module[]>([]);
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  
  const [currentPage, setCurrentPage] = useState('home');
  const [currentFilter, setCurrentFilter] = useState('all');
  const [currentDetailId, setCurrentDetailId] = useState<number | null>(null);
  
  const [toasts, setToasts] = useState<Toast[]>([]);
  let toastId = useRef(0);

  const [downloadState, setDownloadState] = useState({ active: false, mod: null as Module | null, progress: 0, speed: '0 KB/s' });
  const [confirmState, setConfirmState] = useState({ active: false, modId: null as number | null, message: '' });
  
  const [uploadForm, setUploadForm] = useState({
    name: '', version: '', type: '', platform: '', desc: '', features: '',
    author: '', repo: '', install: '', changelog: ''
  });
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const addVisitor = React.useCallback(async () => {
    const names = [
      'Pengguna Android', 'Gamer Pro', 'Config Hunter', 'Modder',
      'Pencari Config', 'Anonim', 'Tamu', 'Player Aktif'
    ];
    const icons = ['User', 'UsersIcon', 'Shield', 'Cuboid', 'CheckCircle'];
    
    const randomName = names[Math.floor(Math.random() * names.length)] + ' ' + Math.floor(Math.random() * 1000);
    const randomIcon = icons[Math.floor(Math.random() * icons.length)];
    const now = new Date();
    const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    const visitor: Omit<Visitor, 'id'> = {
      name: randomName,
      icon: randomIcon,
      arrivedAt: timeString,
      timestamp: Date.now()
    };
    
    try {
      await setDoc(doc(collection(db, 'visitors')), visitor);
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMounted(true);
    
    // Firebase Listeners
    const modsUnsub = onSnapshot(collection(db, 'modules'), (snapshot) => {
      const fetchedMods: Module[] = [];
      snapshot.forEach(doc => fetchedMods.push({ ...doc.data(), id: Number(doc.id) } as Module));
      
      if (fetchedMods.length === 0) {
        DEFAULT_MODULES.forEach(async m => {
          try { await setDoc(doc(db, 'modules', m.id.toString()), m); } catch (e) { console.error(e); }
        });
        setModules(DEFAULT_MODULES);
      } else {
        setModules(fetchedMods);
      }
    });

    const visitorsUnsub = onSnapshot(collection(db, 'visitors'), (snapshot) => {
      const fetchedVisitors: Visitor[] = [];
      snapshot.forEach(doc => fetchedVisitors.push({ id: doc.id, ...doc.data() } as Visitor));
      fetchedVisitors.sort((a, b) => b.timestamp - a.timestamp);
      setVisitors(fetchedVisitors.slice(0, 50));
    });

    // Local History
    try {
      const savedHistory = localStorage.getItem('moddroid_history');
      if (savedHistory) setHistory(JSON.parse(savedHistory));
    } catch (e) {
      console.error(e);
    }

    addVisitor();

    const authUnsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });

    const interval = setInterval(() => {
      addVisitor();
    }, 30000);

    const scrollHandler = () => setShowScrollTop(window.scrollY > 300);
    window.addEventListener('scroll', scrollHandler);

    setTimeout(() => setShowSplash(false), 2500);

    return () => {
      clearInterval(interval);
      window.removeEventListener('scroll', scrollHandler);
      modsUnsub();
      visitorsUnsub();
      authUnsub();
    };
  }, []);

  const showToast = (type: Toast['type'], message: string) => {
    const id = ++toastId.current;
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const getVisitorIconName = () => {
    const icons = ['user', 'user-check', 'user-cog', 'users', 'user'];
    return icons[Math.floor(Math.random() * icons.length)];
  };
  
  const renderVisitorIcon = (name: string, className?: string) => {
    switch (name) {
      case 'user-check': return <UserCheck className={className} />;
      case 'user-cog': return <UserCog className={className} />;
      case 'users': return <UsersIcon className={className} />;
      default: return <User className={className} />;
    }
  };

  const navigateTo = (page: string, detailId?: number) => {
    setCurrentPage(page);
    if (detailId) setCurrentDetailId(detailId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('success', 'Berhasil login!');
    } catch (e) {
      console.error(e);
      showToast('error', 'Gagal login Google');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      showToast('info', 'Anda telah logout.');
      navigateTo('home');
    } catch (e) {
      console.error(e);
    }
  };

  const deleteModule = async () => {
    if (!currentUser || confirmState.modId === null) return;
    const mod = modules.find(m => m.id === confirmState.modId);
    if (mod) {
      try {
        await deleteDoc(doc(db, 'modules', mod.id.toString()));
        showToast('success', `Modul "${mod.name}" dihapus!`);
        if (currentPage === 'detail' && currentDetailId === confirmState.modId) navigateTo('home');
      } catch (e) {
        showToast('error', 'Gagal menghapus modul!');
      }
    }
    setConfirmState({ active: false, modId: null, message: '' });
  };

  const downloadModule = (id: number) => {
    const mod = modules.find(m => m.id === id);
    if (!mod) { showToast('error', 'Modul tidak ditemukan!'); return; }
    if (!mod.fileData) { showToast('error', 'File tidak tersedia!'); return; }

    addVisitor();
    setDownloadState({ active: true, mod, progress: 0, speed: '0 KB/s' });
    
    let currentProgress = 0;
    // eslint-disable-next-line react-hooks/purity
    const baseSpeed = 200 + Math.random() * 300;
    let speed = baseSpeed;
    
    const sizeMatch = mod.fileSize.match(/^([\d.]+)\s*MB$/);
    const totalSize = sizeMatch ? parseFloat(sizeMatch[1]) : 20;
    const totalKB = totalSize * 1024;
    
    const interval = setInterval(() => {
      speed = baseSpeed * (0.7 + Math.random() * 0.6);
      const step = (speed / totalKB) * 100;
      currentProgress += step;
      
      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(interval);
        
        setDownloadState(prev => ({ ...prev, progress: 100, speed: 'Selesai!' }));
        
        try {
          updateDoc(doc(db, 'modules', mod.id.toString()), { downloads: mod.downloads + 1 });
        } catch (e) {
          console.error(e);
        }
        
        const historyEntry: HistoryEntry = {
          id: Date.now(), modId: mod.id, name: mod.name, version: mod.version, type: mod.type,
          author: mod.author, fileSize: mod.fileSize, fileFormat: mod.fileFormat,
          downloadedAt: new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
        };
        
        setHistory(prev => {
          const filtered = prev.filter(h => h.modId !== mod.id);
          const newHist = [historyEntry, ...filtered].slice(0, 100);
          localStorage.setItem('moddroid_history', JSON.stringify(newHist));
          return newHist;
        });
        
        try {
          const byteString = atob(mod.fileData!.split(',')[1]);
          const mimeString = mod.fileData!.split(',')[0].split(':')[1].split(';')[0];
          const ab = new ArrayBuffer(byteString.length);
          const ia = new Uint8Array(ab);
          for (let i = 0; i < byteString.length; i++) {
            ia[i] = byteString.charCodeAt(i);
          }
          const blob = new Blob([ab], { type: mimeString });
          const url = URL.createObjectURL(blob);
          
          const a = document.createElement('a');
          a.href = url;
          a.download = mod.fileName || `${mod.name.replace(/\s/g, '_')}_${mod.version}${mod.fileFormat}`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          
          setTimeout(() => {
            setDownloadState(prev => ({ ...prev, active: false }));
            showToast('success', `📦 ${mod.name} berhasil di-download!`);
          }, 1000);
        } catch (err) {
          setDownloadState(prev => ({ ...prev, active: false }));
          showToast('error', 'Gagal mendownload file!');
          console.error(err);
        }
      } else {
        const speedDisplay = (speed / 1024).toFixed(1) + ' MB/s';
        setDownloadState(prev => ({ ...prev, progress: currentProgress, speed: speedDisplay }));
      }
    }, 100);
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) { showToast('warning', 'Login terlebih dahulu!'); handleLogin(); return; }
    
    if (!uploadFile) { showToast('error', 'Pilih file terlebih dahulu!'); return; }
    setIsUploading(true);
    
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const fileData = ev.target?.result as string;
      
      // Prevent uploading files > 1MB due to Firestore document limits
      if (fileData.length > 1000000) {
        showToast('error', 'Ukuran file terlalu besar! Maksimal ~700KB untuk database cloud.');
        setIsUploading(false);
        return;
      }
      
      const fileExt = '.' + uploadFile.name.split('.').pop()?.toLowerCase();
      const fileSizeMB = (uploadFile.size / 1024 / 1024).toFixed(1);
      
      const newModule: Module = {
        id: Math.max(...modules.map(m => m.id), 0) + 1,
        name: uploadForm.name, version: uploadForm.version, type: uploadForm.type, platform: uploadForm.platform,
        downloads: 0, description: uploadForm.desc,
        features: uploadForm.features.split('\n').filter(f => f.trim()),
        author: currentUser.displayName || 'Unknown Developer', repo: uploadForm.repo,
        fileSize: fileSizeMB + ' MB', fileFormat: fileExt, fileName: uploadFile.name, fileData,
        installSteps: uploadForm.install.split('\n').filter(f => f.trim()),
        changelog: uploadForm.changelog ? uploadForm.changelog.split('\n').filter(f => f.trim()) : []
      };
      
      try {
        await setDoc(doc(db, 'modules', newModule.id.toString()), newModule);
        setIsUploading(false);
        showToast('success', `📦 "${newModule.name}" dipublikasikan!`);
        setUploadForm({name: '', version: '', type: '', platform: '', desc: '', features: '', author: '', repo: '', install: '', changelog: ''});
        setUploadFile(null);
        setTimeout(() => navigateTo('home'), 1500);
      } catch (e) {
        console.error(e);
        showToast('error', 'Gagal mempublikasikan module ke server.');
        setIsUploading(false);
      }
    };
    reader.onerror = () => {
      showToast('error', 'Gagal membaca file!');
      setIsUploading(false);
    };
    reader.readAsDataURL(uploadFile);
  };

  const exportData = () => {
    if (!currentUser) { showToast('warning', 'Login terlebih dahulu!'); return; }
    const hasFileData = modules.some(m => m.fileData);
    if (hasFileData && !confirm('⚠️ Ekspor data akan menyertakan file-file yang di-upload (bisa berukuran besar). Lanjutkan?')) return;
    
    const data = JSON.stringify(modules, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `moddroid_backup_${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('success', 'Data berhasil diekspor!');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!currentUser) return;
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const imported = JSON.parse(ev.target?.result as string);
        if (Array.isArray(imported) && imported.length > 0) {
          for (const m of imported) {
            await setDoc(doc(db, 'modules', m.id.toString()), m);
          }
          showToast('success', `Import ${imported.length} modul ke database!`);
        } else {
          showToast('error', 'Format file tidak valid!');
        }
      } catch (err) {
        showToast('error', 'Gagal membaca file!');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  if (!isMounted) return null;

  const filteredModules = currentFilter === 'all' ? modules : modules.filter(m => m.type === currentFilter);
  const liveVisitors = visitors.slice(0, 20);
  const totalDownloads = modules.reduce((sum, m) => sum + (m.downloads || 0), 0);
  
  const getBadgeClass = (type: string) => {
    const base = "inline-flex items-center gap-[3px] text-[0.55rem] font-bold px-[10px] py-[2px] rounded-full uppercase tracking-wider whitespace-nowrap border";
    switch (type) {
      case 'v1': return `${base} bg-red-400/20 text-red-300 border-red-400/30`;
      case 'v2': return `${base} bg-amber-400/20 text-amber-300 border-amber-400/30`;
      case 'v3': return `${base} bg-emerald-400/20 text-emerald-300 border-emerald-400/30`;
      case 'v4': return `${base} bg-blue-400/20 text-blue-300 border-blue-400/30`;
      case 'v5': return `${base} bg-purple-400/20 text-purple-300 border-purple-400/30`;
      default: return `${base} bg-gray-400/20 text-gray-300 border-gray-400/30`;
    }
  };

  return (
    <div className="container mx-auto px-4 max-w-7xl pb-24">
      {/* Splash Screen */}
      <div className={`fixed inset-0 z-50 bg-bg-body flex flex-col justify-center items-center transition-all duration-700 ${showSplash ? 'opacity-100' : 'opacity-0 pointer-events-none scale-110'}`}>
        <Cuboid className="w-16 h-16 text-primary animate-bounce" />
        <h1 className="mt-4 text-3xl font-display font-black text-gradient">Config Brazil Freestyle</h1>
        <p className="text-text-muted mt-1">Repository Config Android</p>
        <div className="mt-6 w-32 h-1 bg-bg-input rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-primary to-primary-light animate-[loadBar_1.8s_ease-in-out_forwards]"></div>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-4 z-40 bg-bg-card/70 backdrop-blur-2xl border border-border-color rounded-2xl py-3 px-4 shadow-xl mx-4 sm:mx-auto max-w-5xl">
        <div className="flex items-center justify-between gap-2">
          <button onClick={() => navigateTo('home')} className="flex items-center gap-2 font-display font-black text-lg text-primary hover:opacity-80 transition-opacity">
            <Cuboid className="w-6 h-6" />
            <span className="text-text-primary hidden sm:inline">Config Brazil Freestyle</span>
          </button>
          <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1 relative">
            {[ {id:'home', label:'Beranda', icon:null}, {id:'history', label:'Riwayat', icon:HistoryIcon}, {id:'visitors', label:'Pengunjung', icon:UsersIcon}, ...(currentUser ? [{id:'admin', label:'Config Saya', icon:Shield}] : []), {id:'faq', label:'FAQ', icon:null} ].map(tab => (
              <button key={tab.id} onClick={() => navigateTo(tab.id)} className={`relative px-3 py-1.5 text-xs font-medium rounded-full transition-colors flex items-center gap-1.5 whitespace-nowrap ${currentPage === tab.id ? 'text-text-primary' : 'text-text-muted hover:text-text-primary'}`}>
                {currentPage === tab.id && <motion.div layoutId="navIndicator" className="absolute inset-0 bg-primary/15 rounded-full" transition={{ type: "spring", bounce: 0.2, duration: 0.6 }} />}
                <span className="relative z-10 flex items-center gap-1.5">
                  {tab.icon && <tab.icon className="w-3.5 h-3.5" />}
                  {tab.label}
                </span>
              </button>
            ))}
            {!currentUser ? (
              <button onClick={handleLogin} className="ml-1 px-4 py-1.5 text-xs font-bold bg-primary text-white rounded-full hover:bg-primary-dark transition-all flex items-center gap-1.5 whitespace-nowrap shadow-[0_4px_16px_rgba(139,106,240,0.3)] hover:shadow-[0_6px_20px_rgba(139,106,240,0.4)]"><Lock className="w-3.5 h-3.5"/> Login Upload</button>
            ) : (
              <button onClick={handleLogout} className="ml-1 px-4 py-1.5 text-xs font-semibold bg-bg-input text-text-secondary rounded-full hover:bg-border-color transition-colors flex items-center gap-1.5 whitespace-nowrap"><LogOut className="w-3.5 h-3.5"/> {currentUser.displayName?.split(' ')[0]}</button>
            )}
          </nav>
        </div>
      </header>

      {/* Pages */}
      <main className="mt-8">
        <AnimatePresence mode="wait">
        
        {/* HOME PAGE */}
        {currentPage === 'home' && (
          <motion.div key="home" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.3 }} className="space-y-10">
            <section className="py-12 sm:py-20 text-center relative">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-primary/20 blur-[120px] rounded-full pointer-events-none"></div>
              <h1 className="relative z-10 text-4xl sm:text-6xl font-display font-black tracking-tight leading-tight mb-4 text-text-primary">Config <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-light">Brazil Freestyle</span></h1>
              <p className="relative z-10 text-text-secondary text-base sm:text-lg max-w-2xl mx-auto mb-8 font-medium">Platform direktori modern untuk Config Android. Tingkatkan performa dan optimalkan perangkatmu.</p>
              <div className="relative z-10 flex flex-wrap justify-center gap-4">
                <div className="bg-bg-card/60 backdrop-blur-md px-5 py-3 rounded-2xl border border-border-color font-medium text-sm text-text-secondary flex items-center gap-3 shadow-sm hover:border-primary/30 transition-colors"><Cuboid className="w-5 h-5 text-primary" /><span className="text-text-primary font-bold text-lg">{modules.length}</span> Modul</div>
                <div className="bg-bg-card/60 backdrop-blur-md px-5 py-3 rounded-2xl border border-border-color font-medium text-sm text-text-secondary flex items-center gap-3 shadow-sm hover:border-primary/30 transition-colors"><Download className="w-5 h-5 text-primary" /><span className="text-text-primary font-bold text-lg">{totalDownloads}</span> Unduhan</div>
                <div className="bg-bg-card/60 backdrop-blur-md px-5 py-3 rounded-2xl border border-border-color font-medium text-sm text-text-secondary flex items-center gap-3 shadow-sm hover:border-primary/30 transition-colors"><UsersIcon className="w-5 h-5 text-primary" /><span className="text-text-primary font-bold text-lg">{visitors.length}</span> Pengunjung</div>
              </div>
            </section>

            <div className="bg-bg-card rounded-xl p-4 mb-4 border border-border-color">
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-sm font-semibold flex items-center gap-2"><UsersIcon className="w-4 h-4 text-primary" /> Live Pengunjung</h3>
                <span className="text-[0.7rem] text-success bg-success/15 px-3 py-0.5 rounded-full border border-success/20 flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-success animate-pulse"></div> {liveVisitors.length} Online</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {liveVisitors.length > 0 ? liveVisitors.map(v => (
                  <span key={v.id} className="bg-bg-input px-3 py-1 rounded-full text-[0.7rem] text-text-secondary flex items-center gap-1.5 border border-border-color animate-[visitorIn_0.4s_ease_forwards]">
                    <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse"></div>
                    <span className="text-primary">{renderVisitorIcon(v.icon, "w-3 h-3")}</span>
                    {v.name}
                    <span className="text-[0.55rem] text-text-muted ml-1">• {v.arrivedAt}</span>
                  </span>
                )) : <span className="text-text-muted text-xs py-2">Belum ada pengunjung</span>}
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto no-scrollbar py-3 mb-4 items-center relative">
              {[ {id: 'all', label: 'Semua'}, {id: 'v1', label: 'Config V1'}, {id: 'v2', label: 'Config V2'}, {id: 'v3', label: 'Config V3'}, {id: 'v4', label: 'Config V4'}, {id: 'v5', label: 'Config V5'} ].map(t => (
                <button key={t.id} onClick={() => setCurrentFilter(t.id)} className={`relative px-5 py-2 rounded-full font-bold text-xs whitespace-nowrap transition-colors ${currentFilter === t.id ? 'text-text-primary' : 'text-text-muted hover:text-text-primary'}`}>
                  {currentFilter === t.id && <motion.div layoutId="filterIndicator" className="absolute inset-0 border border-border-color bg-bg-card shadow-sm rounded-full" transition={{ type: "spring", bounce: 0.2, duration: 0.6 }} />}
                  <span className="relative z-10">{t.label}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 my-4">
              {filteredModules.length > 0 ? filteredModules.map((m, i) => (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: i * 0.05 }} key={m.id} className="group bg-bg-card hover:bg-bg-input/30 rounded-2xl p-5 border border-border-color flex flex-col transition-all hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
                  <div className="flex justify-between items-start gap-2 mb-3">
                    <h3 className="font-display font-bold text-lg flex-1 cursor-pointer group-hover:text-primary transition-colors leading-tight" onClick={() => navigateTo('detail', m.id)}>{m.name}</h3>
                    <div className="flex gap-1 flex-wrap shrink-0">
                      <span className={getBadgeClass(m.type)}>{m.type}</span>
                      <span className="inline-flex items-center gap-[3px] text-[0.55rem] font-bold px-[10px] py-[2px] rounded-full uppercase tracking-wider whitespace-nowrap border bg-bg-input text-text-secondary border-border-color">{m.platform}</span>
                      {currentUser && m.author === currentUser.displayName && <span className="inline-flex items-center gap-1 text-[0.5rem] font-bold px-2 py-0.5 rounded-full bg-primary text-bg-body"><Crown className="w-2 h-2" /> You</span>}
                    </div>
                  </div>
                  <p className="text-text-secondary text-sm mb-3 flex-1 cursor-pointer line-clamp-2" onClick={() => navigateTo('detail', m.id)}>{m.description}</p>
                  <ul className="mb-3 space-y-1">
                    {m.features.slice(0, 2).map((f, idx) => (
                      <li key={idx} className="text-xs text-text-secondary flex items-center gap-1.5"><CheckCircle className="w-2.5 h-2.5 text-primary shrink-0"/> {f}</li>
                    ))}
                    {m.features.length > 2 && <li className="text-[0.7rem] text-text-muted">+ {m.features.length - 2} fitur</li>}
                  </ul>
                  <div className="flex justify-between items-center border-t border-border-color pt-2.5 mt-auto gap-2 flex-wrap">
                    <span className="text-xs text-text-muted flex items-center gap-1"><Download className="w-3 h-3 text-primary" /> {m.downloads} • {m.fileSize}</span>
                    <div className="flex gap-1 items-center flex-wrap">
                      <button onClick={() => downloadModule(m.id)} disabled={!m.fileData} className="p-2 rounded-lg text-text-muted hover:bg-bg-input hover:text-text-primary transition-colors disabled:opacity-40" title="Download"><Download className="w-4 h-4" /></button>
                      {currentUser && m.author === currentUser.displayName && <button onClick={() => setConfirmState({ active: true, modId: m.id, message: `Hapus modul "${m.name}"? Tindakan ini tidak dapat batalkan.` })} className="p-2 rounded-lg text-text-muted hover:bg-red-400/15 hover:text-danger transition-colors" title="Hapus"><Trash className="w-4 h-4" /></button>}
                      <button onClick={() => navigateTo('detail', m.id)} className="px-4 py-1.5 text-xs font-bold bg-primary text-white rounded-full hover:bg-primary-dark transition-all shadow-[0_4px_16px_rgba(139,106,240,0.3)] hover:shadow-[0_6px_20px_rgba(139,106,240,0.4)]">Detail</button>
                    </div>
                  </div>
                </motion.div>
              )) : (
                <div className="col-span-full text-center py-12 text-text-muted">
                  <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>Tidak ada config untuk filter ini</p>
                </div>
              )}
            </div>

            <div className="bg-gradient-to-br from-primary to-primary-light rounded-2xl p-8 my-10 text-center shadow-xl shadow-primary/20 relative overflow-hidden">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
              <h2 className="relative z-10 text-2xl font-display font-bold text-white mb-2 flex items-center justify-center gap-2"><Code className="w-6 h-6"/> Anda Pengembang?</h2>
              <p className="relative z-10 text-white/90 text-sm mb-6 max-w-md mx-auto">Publikasikan Config Anda dan jangkau ribuan pengguna. Berkontribusi sekarang.</p>
              <button onClick={() => currentUser ? navigateTo('upload') : handleLogin()} className="relative z-10 px-6 py-2.5 text-sm font-bold bg-white text-primary rounded-full hover:scale-105 transition-transform flex items-center gap-2 mx-auto shadow-xl">
                <Upload className="w-4 h-4" /> Ajukan Config
              </button>
            </div>
          </motion.div>
        )}

        {/* DETAIL PAGE */}
        {currentPage === 'detail' && currentDetailId && (
          <motion.div key="detail" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.3 }} className="pt-4">
            {(() => {
              const mod = modules.find(m => m.id === currentDetailId);
              if (!mod) return <p className="text-center py-10">Modul tidak ditemukan</p>;
              return (
                <div className="bg-bg-card rounded-xl p-5 sm:p-6 mb-5 border border-border-color">
                  <div className="text-xs text-text-muted mb-4 flex items-center gap-1">
                    <button onClick={() => navigateTo('home')} className="text-primary hover:underline">Beranda</button> /
                    <button onClick={() => navigateTo('home')} className="text-primary hover:underline">Modul</button> /
                    <span className="font-semibold">{mod.name}</span>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                    <div>
                      <h1 className="text-2xl font-display font-black mb-2">{mod.name}</h1>
                      <div className="flex gap-1.5 flex-wrap">
                        <span className={getBadgeClass(mod.type)}>{mod.type}</span>
                        <span className="inline-flex items-center gap-[3px] text-[0.55rem] font-bold px-[10px] py-[2px] rounded-full uppercase tracking-wider whitespace-nowrap border bg-bg-input text-text-secondary border-border-color">{mod.platform}</span>
                        <span className="inline-flex items-center gap-[3px] text-[0.55rem] font-bold px-[10px] py-[2px] rounded-full uppercase tracking-wider whitespace-nowrap border bg-bg-input text-text-secondary border-border-color">{mod.version}</span>
                        <span className="inline-flex items-center gap-[3px] text-[0.55rem] font-bold px-[10px] py-[2px] rounded-full uppercase tracking-wider whitespace-nowrap border bg-bg-input text-text-secondary border-border-color">{mod.fileSize}</span>
                        {currentUser && mod.author === currentUser.displayName && <span className="inline-flex items-center gap-1 text-[0.5rem] font-bold px-2 py-0.5 rounded-full bg-primary text-bg-body"><Crown className="w-2 h-2" /> You</span>}
                      </div>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                      <button onClick={() => downloadModule(mod.id)} disabled={!mod.fileData} className="flex-1 sm:flex-none px-4 py-2 text-sm font-semibold bg-primary text-white rounded-full hover:bg-primary-dark transition-colors shadow-[0_4px_16px_rgba(139,106,240,0.25)] flex items-center justify-center gap-2 disabled:opacity-50">
                        <Download className="w-4 h-4" /> Download {mod.fileFormat}
                      </button>
                      {currentUser && mod.author === currentUser.displayName && (
                        <button onClick={() => setConfirmState({ active: true, modId: mod.id, message: `Hapus modul "${mod.name}"?` })} className="px-4 py-2 text-sm font-semibold bg-danger text-bg-body rounded-full hover:opacity-85 transition-colors flex items-center justify-center gap-2">
                          <Trash className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm text-text-muted mb-6">
                    <span className="flex items-center gap-1.5"><User className="w-4 h-4 text-primary" /> {mod.author}</span>
                    <span className="flex items-center gap-1.5"><Download className="w-4 h-4 text-primary" /> {mod.downloads} unduhan</span>
                    <span className="flex items-center gap-1.5"><File className="w-4 h-4 text-primary" /> {mod.fileName}</span>
                    {mod.repo && <span className="flex items-center gap-1.5"><Github className="w-4 h-4 text-primary" /> <a href={mod.repo} target="_blank" rel="noreferrer" className="text-primary hover:underline">Repo</a></span>}
                  </div>

                  <div className="flex flex-col md:flex-row gap-6 items-start">
                    <div className="flex-2 w-full md:w-2/3">
                      <h2 className="text-lg font-display font-bold mb-2 flex items-center gap-2"><Info className="w-5 h-5 text-primary"/> Deskripsi</h2>
                      <p className="text-text-secondary text-sm mb-6 leading-relaxed">{mod.description}</p>
                      
                      <h2 className="text-lg font-display font-bold mb-2 flex items-center gap-2"><CheckCircle className="w-5 h-5 text-success"/> Fitur</h2>
                      <ul className="mb-6 space-y-1.5">
                        {mod.features.map((f, i) => <li key={i} className="text-sm text-text-secondary flex items-start gap-2"><CheckCircle className="w-4 h-4 text-success shrink-0 mt-0.5" /> {f}</li>)}
                      </ul>
                      
                      <h2 className="text-lg font-display font-bold mb-2 flex items-center gap-2"><BookOpen className="w-5 h-5 text-primary"/> Instalasi</h2>
                      <div className="bg-bg-input rounded-xl p-4 border border-border-color mb-6">
                        <ol className="list-decimal pl-5 space-y-1">
                          {mod.installSteps.map((s, i) => <li key={i} className="text-sm text-text-secondary pl-1">{s}</li>)}
                        </ol>
                      </div>

                      {mod.changelog.length > 0 && (
                        <>
                          <h2 className="text-lg font-display font-bold mb-2 flex items-center gap-2"><Clock className="w-5 h-5 text-warning"/> Changelog</h2>
                          <div className="bg-warning/10 border-l-4 border-warning rounded-r-lg p-4 mb-6">
                            <ul className="space-y-1">
                              {mod.changelog.map((c, i) => <li key={i} className="text-sm text-text-secondary flex items-start gap-2"><div className="w-1.5 h-1.5 rounded-full bg-warning shrink-0 mt-1.5"></div> {c}</li>)}
                            </ul>
                          </div>
                        </>
                      )}
                    </div>
                    
                    <div className="flex-1 w-full md:w-1/3 bg-bg-input rounded-xl p-4 border border-border-color space-y-4">
                      <div>
                        <h4 className="text-[0.65rem] uppercase tracking-wider text-text-muted font-bold mb-2">📦 Informasi</h4>
                        <p className="text-sm text-text-secondary py-0.5"><strong>Nama:</strong> {mod.name}</p>
                        <p className="text-sm text-text-secondary py-0.5"><strong>Versi:</strong> {mod.version}</p>
                        <p className="text-sm text-text-secondary py-0.5"><strong>Config:</strong> {mod.type.toUpperCase()}</p>
                        <p className="text-sm text-text-secondary py-0.5"><strong>Platform:</strong> {mod.platform}</p>
                        <p className="text-sm text-text-secondary py-0.5"><strong>Developer:</strong> {mod.author}</p>
                        <p className="text-sm text-text-secondary py-0.5"><strong>Ukuran:</strong> {mod.fileSize}</p>
                        <p className="text-sm text-text-secondary py-0.5"><strong>Format:</strong> {mod.fileFormat}</p>
                        <p className="text-sm text-text-secondary py-0.5 break-all"><strong>File:</strong> {mod.fileName}</p>
                      </div>
                      <div className="pt-2 border-t border-border-color">
                        <h4 className="text-[0.65rem] uppercase tracking-wider text-text-muted font-bold mb-2">⬇️ Aksi</h4>
                        <button onClick={() => downloadModule(mod.id)} disabled={!mod.fileData} className="w-full px-4 py-2 text-sm font-semibold bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors shadow-md flex items-center justify-center gap-2 disabled:opacity-50">
                          <Download className="w-4 h-4" /> Download {mod.fileFormat}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </motion.div>
        )}

        {/* HISTORY PAGE */}
        {currentPage === 'history' && (
          <motion.div key="history" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.3 }} className="py-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-display font-bold flex items-center gap-2"><HistoryIcon className="w-5 h-5 text-primary"/> Riwayat Download</h2>
              {history.length > 0 && <button onClick={() => { if(confirm('Hapus semua riwayat?')) { setHistory([]); localStorage.removeItem('moddroid_history'); showToast('success', 'Riwayat dihapus'); } }} className="px-3 py-1.5 text-xs font-semibold bg-danger text-bg-body rounded-full hover:opacity-85 flex items-center gap-1.5"><Trash className="w-3.5 h-3.5" /> Hapus Semua</button>}
            </div>
            
            <div className="space-y-3">
              {history.length > 0 ? history.map(h => (
                <div key={h.id} className="bg-bg-card rounded-xl p-4 border border-border-color flex justify-between items-center flex-wrap gap-3">
                  <div>
                    <span className="font-bold text-sm block mb-1">{h.name}</span>
                    <div className="flex gap-2 flex-wrap text-xs text-text-muted items-center">
                      <span className={getBadgeClass(h.type)}>{h.type}</span>
                      <span>{h.version}</span>
                      <span className="flex items-center gap-1"><User className="w-3 h-3"/> {h.author}</span>
                      <span className="flex items-center gap-1"><File className="w-3 h-3"/> {h.fileSize} {h.fileFormat}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3"/> {h.downloadedAt}</span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => navigateTo('detail', h.modId)} className="p-1.5 rounded-lg text-text-muted hover:bg-bg-input hover:text-text-primary"><Eye className="w-4 h-4"/></button>
                    <button onClick={() => downloadModule(h.modId)} className="p-1.5 rounded-lg text-text-muted hover:bg-bg-input hover:text-text-primary"><Download className="w-4 h-4"/></button>
                    <button onClick={() => { const updated = history.filter(item => item.id !== h.id); setHistory(updated); localStorage.setItem('moddroid_history', JSON.stringify(updated)); showToast('info', 'Riwayat dihapus'); }} className="p-1.5 rounded-lg text-text-muted hover:bg-red-400/15 hover:text-danger"><X className="w-4 h-4"/></button>
                  </div>
                </div>
              )) : (
                <div className="text-center py-12 text-text-muted">
                  <Download className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>Belum ada riwayat download</p>
                  <p className="text-xs mt-1">Download config untuk mulai mencatat riwayat</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* VISITORS PAGE */}
        {currentPage === 'visitors' && (
          <motion.div key="visitors" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.3 }} className="py-4">
            <h2 className="text-xl font-display font-bold mb-6 flex items-center gap-2"><UsersIcon className="w-5 h-5 text-primary"/> Semua Pengunjung <span className="text-xs font-normal text-text-muted">({visitors.length})</span></h2>
            <div className="space-y-3">
              {visitors.length > 0 ? visitors.map(v => (
                <div key={v.id} className="bg-bg-card rounded-xl p-3 border border-border-color flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="text-primary bg-primary/10 p-2 rounded-full">{renderVisitorIcon(v.icon, "w-4 h-4")}</div>
                    <div>
                      <span className="font-bold text-sm block">{v.name}</span>
                      <div className="flex gap-3 text-xs text-text-muted mt-0.5">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3"/> {v.arrivedAt}</span>
                        <span className="flex items-center gap-1"><IdCard className="w-3 h-3"/> {v.id}</span>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => showToast('info', `Pengunjung: ${v.name}`)} className="p-1.5 rounded-lg text-text-muted hover:bg-bg-input hover:text-text-primary"><Info className="w-4 h-4"/></button>
                </div>
              )) : (
                <div className="text-center py-12 text-text-muted">
                  <UsersIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>Belum ada pengunjung</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* MY UPLOADS PAGE */}
        {currentPage === 'admin' && (
          <motion.div key="admin" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.3 }} className="py-4">
            <div className="bg-bg-card rounded-xl p-4 border border-border-color">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-5">
                <h2 className="text-lg font-display font-bold flex items-center gap-2"><Shield className="w-5 h-5 text-primary"/> Config Saya</h2>
                <div className="flex gap-2 flex-wrap">
                  <button onClick={() => navigateTo('upload')} className="px-3 py-1.5 text-xs font-semibold bg-success text-bg-body rounded-full hover:opacity-85 flex items-center gap-1.5"><Plus className="w-3.5 h-3.5"/> Tambah</button>
                </div>
              </div>

              <div className="overflow-x-auto border border-border-color rounded-xl no-scrollbar">
                <table className="w-full text-left border-collapse text-xs whitespace-nowrap min-w-[600px]">
                  <thead>
                    <tr className="bg-bg-input text-text-muted uppercase tracking-wider text-[0.65rem]">
                      <th className="p-3 font-semibold">Nama</th>
                      <th className="p-3 font-semibold">Versi</th>
                      <th className="p-3 font-semibold">Config</th>
                      <th className="p-3 font-semibold">Unduh</th>
                      <th className="p-3 font-semibold">File</th>
                      <th className="p-3 font-semibold">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {modules.filter(m => currentUser && m.author === currentUser.displayName).length > 0 ? modules.filter(m => currentUser && m.author === currentUser.displayName).map(m => (
                      <tr key={m.id} className="border-t border-border-color hover:bg-bg-input/50 transition-colors">
                        <td className="p-3 font-bold text-primary cursor-pointer hover:underline" onClick={() => navigateTo('detail', m.id)}>{m.name}</td>
                        <td className="p-3"><span className="bg-bg-input text-text-secondary px-2 py-0.5 rounded border border-border-color font-mono">{m.version}</span></td>
                        <td className="p-3"><span className={getBadgeClass(m.type)}>{m.type}</span></td>
                        <td className="p-3">{m.downloads}</td>
                        <td className="p-3 text-text-muted">{m.fileSize}</td>
                        <td className="p-3">
                          <div className="flex gap-1">
                            <button onClick={() => navigateTo('detail', m.id)} className="p-1.5 rounded-lg text-text-muted hover:bg-bg-input hover:text-text-primary"><Eye className="w-3.5 h-3.5"/></button>
                            <button onClick={() => downloadModule(m.id)} disabled={!m.fileData} className="p-1.5 rounded-lg text-text-muted hover:bg-bg-input hover:text-text-primary disabled:opacity-40"><Download className="w-3.5 h-3.5"/></button>
                            <button onClick={() => setConfirmState({ active: true, modId: m.id, message: `Hapus modul "${m.name}"?` })} className="p-1.5 rounded-lg text-text-muted hover:bg-red-400/15 hover:text-danger"><Trash className="w-3.5 h-3.5"/></button>
                          </div>
                        </td>
                      </tr>
                    )) : (
                      <tr><td colSpan={6} className="text-center py-10 text-text-muted"><Box className="w-8 h-8 mx-auto mb-2 opacity-40"/> Belum ada modul yang Anda upload.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* UPLOAD PAGE */}
        {currentPage === 'upload' && (
          <motion.div key="upload" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.3 }} className="py-4">
            <div className="bg-bg-card rounded-xl p-5 sm:p-6 border border-border-color max-w-3xl mx-auto">
              <div className="text-center mb-6">
                <h1 className="text-2xl font-display font-black flex items-center justify-center gap-2 mb-1"><Upload className="w-6 h-6 text-primary"/> Publikasikan</h1>
                <p className="text-sm text-text-muted">Bagikan karya Anda ke ribuan pengguna. File akan tersimpan dan bisa di-download semua orang!</p>
              </div>

              <form onSubmit={handleUploadSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-text-secondary mb-1.5">Nama Config <span className="text-danger">*</span></label>
                    <input required type="text" value={uploadForm.name} onChange={e => setUploadForm({...uploadForm, name: e.target.value})} className="w-full bg-bg-input border border-border-color rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" placeholder="Contoh: Config v1" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-secondary mb-1.5">Versi <span className="text-danger">*</span></label>
                    <input required type="text" value={uploadForm.version} onChange={e => setUploadForm({...uploadForm, version: e.target.value})} className="w-full bg-bg-input border border-border-color rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" placeholder="v2.1.0" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-text-secondary mb-1.5">Config <span className="text-danger">*</span></label>
                    <select required value={uploadForm.type} onChange={e => setUploadForm({...uploadForm, type: e.target.value})} className="w-full bg-bg-input border border-border-color rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all appearance-none">
                      <option value="">Pilih Config...</option>
                      <option value="v1">Config V1</option>
                      <option value="v2">Config V2</option>
                      <option value="v3">Config V3</option>
                      <option value="v4">Config V4</option>
                      <option value="v5">Config V5</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-secondary mb-1.5">Platform <span className="text-danger">*</span></label>
                    <select required value={uploadForm.platform} onChange={e => setUploadForm({...uploadForm, platform: e.target.value})} className="w-full bg-bg-input border border-border-color rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all appearance-none">
                      <option value="">Pilih Platform...</option>
                      <option value="Xcpxx">Xcpxx</option>
                      <option value="Sxop">Sxop</option>
                      <option value="Insplyer">Insplyer</option>
                      <option value="Brazil">Brazil</option>
                      <option value="Freestyle">Freestyle</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-secondary mb-1.5">Deskripsi <span className="text-danger">*</span></label>
                  <textarea required value={uploadForm.desc} onChange={e => setUploadForm({...uploadForm, desc: e.target.value})} rows={3} className="w-full bg-bg-input border border-border-color rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-y" placeholder="Jelaskan secara singkat..."></textarea>
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-secondary mb-1.5">Fitur Utama <span className="text-danger">*</span></label>
                  <textarea required value={uploadForm.features} onChange={e => setUploadForm({...uploadForm, features: e.target.value})} rows={3} className="w-full bg-bg-input border border-border-color rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-y" placeholder="Tulis fitur per baris"></textarea>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-text-secondary mb-1.5">Developer <span className="text-danger">*</span></label>
                    <input required type="text" value={currentUser?.displayName || 'Unknown Developer'} disabled className="w-full bg-bg-body border border-border-color rounded-lg px-3.5 py-2.5 text-sm opacity-70 cursor-not-allowed" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-secondary mb-1.5">Repository (opsional)</label>
                    <input type="url" value={uploadForm.repo} onChange={e => setUploadForm({...uploadForm, repo: e.target.value})} className="w-full bg-bg-input border border-border-color rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" placeholder="https://github.com/..." />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-text-secondary mb-1.5">Panduan Instalasi <span className="text-danger">*</span></label>
                    <textarea required value={uploadForm.install} onChange={e => setUploadForm({...uploadForm, install: e.target.value})} rows={3} className="w-full bg-bg-input border border-border-color rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-y" placeholder="Tulis langkah instalasi per baris"></textarea>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-text-secondary mb-1.5">Changelog (opsional)</label>
                    <textarea value={uploadForm.changelog} onChange={e => setUploadForm({...uploadForm, changelog: e.target.value})} rows={3} className="w-full bg-bg-input border border-border-color rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all resize-y" placeholder="Tulis changelog per baris"></textarea>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-secondary mb-1.5">Upload File <span className="text-danger">*</span></label>
                  <label className="block border-2 border-dashed border-border-color rounded-xl p-6 text-center cursor-pointer bg-bg-input hover:border-primary transition-colors hover:bg-bg-card">
                    <CloudUpload className="w-8 h-8 text-primary mx-auto mb-2" />
                    <p className="font-bold text-sm mb-1">Klik untuk upload</p>
                    <p className="text-xs text-text-muted">Support: .zip, .apk, .magisk</p>
                    <input required type="file" accept=".zip,.apk,.magisk" className="hidden" onChange={e => setUploadFile(e.target.files?.[0] || null)} />
                  </label>
                  {uploadFile && (
                    <div className="mt-2 text-sm font-semibold text-primary flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4 text-success" /> {uploadFile.name} ({(uploadFile.size/1024/1024).toFixed(1)} MB)
                    </div>
                  )}
                  {uploadFile && (uploadFile.size/1024/1024) > 20 && (
                    <div className="mt-2 bg-warning/15 border border-warning/30 rounded-lg p-2.5 text-xs text-warning flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" /> File besar akan memakan waktu upload lebih lama
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <button type="button" onClick={() => navigateTo('home')} className="flex-1 px-4 py-2.5 font-semibold bg-bg-input text-text-secondary border border-border-color rounded-xl hover:bg-border-color transition-colors flex items-center justify-center gap-2"><ArrowLeft className="w-4 h-4"/> Kembali</button>
                  <button type="submit" disabled={isUploading} className="flex-1 px-4 py-2.5 font-semibold bg-primary text-white rounded-xl hover:bg-primary-dark transition-colors shadow-md flex items-center justify-center gap-2 disabled:opacity-60">
                    {isUploading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Mengupload...</> : <><Send className="w-4 h-4"/> Kirim</>}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}

        {/* FAQ PAGE */}
        {currentPage === 'faq' && (
          <motion.div key="faq" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} transition={{ duration: 0.3 }} className="py-4">
            <h2 className="text-2xl font-display font-black text-center mb-6">❓ Pertanyaan Umum</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { icon: Shield, title: "Apa itu Config?", desc: "Config Adalah Buat Bikin Orang Jadi Semngat Bermain" },
                { icon: Settings, title: "Apa itu Config V1-V5?", desc: "Setiap v Ada Ke Lebih Nya" },
                { icon: CheckCircle, title: "Apakah aman?", desc: "Config Ini Udah Di Uji Coba Dan Terbukti Aman" },
                { icon: BookOpen, title: "Cara Pasang?", desc: "Cara Pasang Nya Ada Di Saluran https://whatsapp.com/channel/0029Vb7IyZeLY6dBa7ZU5Z2q." },
                { icon: Download, title: "Cara download?", desc: "Klik Tombol Di Halaman Detil Config" },
                { icon: UsersIcon, title: "Bisa kontribusi?", desc: "Ya! Login sebagai owner lalu klik Publikasikan." },
              ].map((faq, i) => (
                <div key={i} className="bg-bg-card rounded-xl p-4 border border-border-color">
                  <h4 className="font-bold text-sm flex items-center gap-2 mb-2"><faq.icon className="w-4 h-4 text-primary" /> {faq.title}</h4>
                  <p className="text-sm text-text-secondary leading-relaxed">{faq.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="mt-8 pt-6 border-t border-border-color text-center text-text-muted text-xs">
        <div className="flex justify-center gap-4 mb-3">
          <a href="#" className="hover:text-primary transition-colors"><Github className="w-5 h-5"/></a>
          <a href="#" className="hover:text-primary transition-colors"><Send className="w-5 h-5"/></a>
        </div>
        <p className="flex items-center justify-center gap-1">&copy; 2026 ModDroid. <Heart className="w-3.5 h-3.5 text-danger fill-danger" /> untuk komunitas Android.</p>
      </footer>

      {/* Overlays & Modals */}
      
      {/* Download Overlay */}
      {downloadState.active && downloadState.mod && (
        <div className="fixed inset-0 z-[1500] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-bg-card rounded-2xl p-8 max-w-sm w-full border border-border-color text-center shadow-2xl">
            <CloudDownload className="w-12 h-12 text-primary mx-auto mb-4 animate-bounce" />
            <h3 className="font-bold text-lg mb-1">📦 {downloadState.mod.name}</h3>
            <p className="text-sm text-text-muted mb-4">{downloadState.mod.fileSize} • {downloadState.mod.fileFormat}</p>
            <div className="w-full h-2bg-bg-input rounded-full overflow-hidden mb-3 border border-border-color">
              <div className="h-full bg-gradient-to-r from-primary to-primary-light transition-all duration-300 ease-out" style={{ width: `${downloadState.progress}%` }}></div>
            </div>
            <p className="text-sm font-semibold">{Math.round(downloadState.progress)}%</p>
            <p className="text-xs text-text-muted mt-1 mb-5">Kecepatan: {downloadState.speed}</p>
            <button onClick={() => setDownloadState({...downloadState, active: false})} className="w-full px-4 py-2 font-semibold bg-bg-input text-text-secondary border border-border-color rounded-xl hover:bg-border-color transition-colors flex items-center justify-center gap-2"><X className="w-4 h-4"/> Batal</button>
          </div>
        </div>
      )}



      {/* Confirm Modal */}
      {confirmState.active && (
        <div className="fixed inset-0 z-[999] bg-black/70 backdrop-blur-md flex items-center justify-center p-4" onClick={(e) => { if(e.target===e.currentTarget) setConfirmState({...confirmState, active: false}); }}>
          <div className="bg-bg-card rounded-2xl p-7 max-w-sm w-full border border-border-color text-center shadow-2xl">
            <AlertTriangle className="w-10 h-10 text-danger mx-auto mb-3" />
            <h3 className="text-lg font-bold mb-2">Konfirmasi Hapus</h3>
            <p className="text-sm text-text-muted mb-6">{confirmState.message}</p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmState({...confirmState, active: false})} className="flex-1 px-4 py-2 font-semibold bg-bg-input text-text-secondary border border-border-color rounded-xl hover:bg-border-color transition-colors">Batal</button>
              <button onClick={deleteModule} className="flex-1 px-4 py-2 font-semibold bg-danger text-bg-body rounded-xl hover:opacity-85 transition-colors flex items-center justify-center gap-2"><Trash className="w-4 h-4" /> Hapus</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Container */}
      <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 z-[2000] flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map(t => (
          <div key={t.id} className={`bg-bg-card text-sm p-3 rounded-xl border border-border-color shadow-lg flex items-center gap-3 animate-[fadeSlideIn_0.3s_ease] pointer-events-auto`}>
            {t.type === 'success' && <CheckCircle className="w-5 h-5 text-success shrink-0" />}
            {t.type === 'error' && <AlertTriangle className="w-5 h-5 text-danger shrink-0" />}
            {t.type === 'warning' && <AlertTriangle className="w-5 h-5 text-warning shrink-0" />}
            {t.type === 'info' && <Info className="w-5 h-5 text-info shrink-0" />}
            <span className="flex-1 text-text-primary">{t.message}</span>
          </div>
        ))}
      </div>

      {/* Back to top */}
      <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className={`fixed bottom-20 right-6 z-50 w-10 h-10 bg-bg-card border border-border-color rounded-full shadow-lg flex items-center justify-center text-text-secondary hover:bg-bg-input hover:text-primary transition-all duration-300 ${showScrollTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'}`}>
        <ChevronUp className="w-5 h-5" />
      </button>

    </div>
  );
}
