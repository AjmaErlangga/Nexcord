import React, { useState, useEffect, useRef } from 'react';
import { 
  Hash, Volume2, Mic, Headphones, Settings, Plus, Send, User, Compass, 
  MoreHorizontal, Sparkles, MonitorUp, Video, PhoneOff, MicOff, Users, 
  VideoOff, Code, Play, Smile, Reply, ChevronDown, ChevronRight, MessageSquare,
  Menu, X, Bell, Pin, Inbox, HelpCircle, Search, UserPlus, Phone, MoreVertical, Gamepad2, LogIn, LogOut, AlertTriangle
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, addDoc, setDoc, doc, serverTimestamp, updateDoc, getDocs, query, where, deleteDoc } from 'firebase/firestore';

// --- FIREBASE INITIALIZATION ---
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

// --- DATA STRUKTUR APLIKASI ---
const textChannels = ['general', 'announcements', 'project-ideas', 'design-talks'];
const voiceChannels = ['Daily Standup', 'Lounge ☕', 'Focus Room'];

const avatarGradients = [
  'bg-gradient-to-tr from-emerald-400 to-teal-500',
  'bg-gradient-to-tr from-indigo-500 to-purple-500',
  'bg-gradient-to-tr from-orange-400 to-rose-500',
  'bg-gradient-to-tr from-blue-400 to-cyan-500',
  'bg-gradient-to-tr from-pink-400 to-fuchsia-500',
  'bg-gradient-to-tr from-amber-400 to-orange-500'
];

// ============================================================================
// FUNGSI BANTUAN (UTILITIES)
// ============================================================================
const formatMessageTime = (timestamp) => {
  // Cegah error Object invalid jika timestamp sedang di-pending (optimistic write)
  if (!timestamp || typeof timestamp.toDate !== 'function') return 'Baru saja';
  
  const date = timestamp.toDate();
  const now = new Date();
  const isToday = date.getDate() === now.getDate() && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  const isYesterday = date.getDate() === now.getDate() - 1 && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  
  if (isToday) return `Hari ini pukul ${timeString}`;
  if (isYesterday) return `Kemarin pukul ${timeString}`;
  return `${date.toLocaleDateString()} ${timeString}`;
};

// ============================================================================
// KOMPONEN 0: LAYAR LOGIN & REGISTER
// ============================================================================
const AuthScreen = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const usersRef = collection(db, 'artifacts', appId, 'public', 'data', 'users');
      const usersSnapshot = await getDocs(usersRef);

      if (isLogin) {
        let foundUser = null;
        usersSnapshot.forEach(doc => {
          const data = doc.data();
          if (data.email === email && data.password === password) foundUser = { id: doc.id, ...data };
        });

        if (foundUser) onAuthSuccess(foundUser);
        else setError('Email atau password salah!');
      } else {
        if (username.trim().length < 3) return setError('Username minimal 3 karakter.');
        if (password.length < 6) return setError('Password minimal 6 karakter.');

        let emailExists = false;
        usersSnapshot.forEach(doc => { if (doc.data().email === email) emailExists = true; });
        if (emailExists) return setError('Email sudah terdaftar. Silakan menuju menu Masuk.');

        const randomAvatar = avatarGradients[Math.floor(Math.random() * avatarGradients.length)];
        const newDocId = auth.currentUser ? auth.currentUser.uid : Date.now().toString();
        const userDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'users', newDocId);

        const newProfile = {
          email,
          password, 
          name: username.trim(),
          avatar: randomAvatar,
          isOnline: true,
          friends: [],
          lastSeen: serverTimestamp()
        };

        await setDoc(userDocRef, newProfile);
        onAuthSuccess({ id: newDocId, ...newProfile });
      }
    } catch (err) {
      console.error(err);
      setError('Terjadi kesalahan jaringan. Coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#09090b] backdrop-blur-md bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
      <div className="bg-[#313338] w-full max-w-[480px] rounded-2xl shadow-2xl p-8 animate-in zoom-in duration-300 border border-slate-800/50">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-extrabold text-white mb-2">{isLogin ? 'Selamat Datang Kembali!' : 'Buat Akun Baru'}</h1>
          <p className="text-slate-400 text-[15px]">{isLogin ? 'Kami sangat senang melihat Anda lagi!' : 'Bergabunglah dengan komunitas Nexus hari ini.'}</p>
        </div>
        {error && <div className="bg-rose-500/10 border border-rose-500/50 text-rose-400 text-sm p-3 rounded-lg mb-6 text-center font-medium">{error}</div>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {!isLogin && (
            <div>
              <label className="block text-[12px] font-bold text-slate-300 uppercase tracking-wider mb-2">Nama Pengguna <span className="text-rose-500">*</span></label>
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required={!isLogin} placeholder="Contoh: AlexGaming" className="w-full bg-[#1e1f22] border-none rounded-lg p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
            </div>
          )}
          <div>
            <label className="block text-[12px] font-bold text-slate-300 uppercase tracking-wider mb-2">Email <span className="text-rose-500">*</span></label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="email@anda.com" className="w-full bg-[#1e1f22] border-none rounded-lg p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
          </div>
          <div>
            <label className="block text-[12px] font-bold text-slate-300 uppercase tracking-wider mb-2">Password <span className="text-rose-500">*</span></label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Minimal 6 karakter" className="w-full bg-[#1e1f22] border-none rounded-lg p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" />
            {isLogin && <a href="#" className="text-indigo-400 text-[13px] hover:underline mt-2 inline-block">Lupa password Anda?</a>}
          </div>
          <button type="submit" disabled={isLoading} className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-500/50 text-white font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2 mt-4">
            {isLoading ? 'Memproses...' : (isLogin ? 'Masuk' : 'Daftar')} <LogIn size={18} />
          </button>
        </form>
        <div className="mt-6 text-sm text-slate-400 text-center">
          {isLogin ? "Belum punya akun? " : "Sudah punya akun? "}
          <button onClick={() => { setIsLogin(!isLogin); setError(''); }} className="text-indigo-400 font-bold hover:underline">{isLogin ? 'Daftar di sini' : 'Masuk sekarang'}</button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// KOMPONEN 1: PROFIL POP-UP (Kini Dikembalikan)
// ============================================================================
const ProfileModal = ({ user, onClose }) => {
  if (!user) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"></div>
      <div className="bg-[#111214] border border-slate-800/60 w-[340px] rounded-2xl overflow-hidden shadow-2xl relative z-10 animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
         <div className="h-[120px] bg-gradient-to-r from-indigo-500 via-purple-500 to-fuchsia-500 relative">
           <button className="absolute top-3 right-3 p-1.5 bg-black/40 hover:bg-black/60 rounded-full text-white transition-colors" onClick={onClose}><X size={16} /></button>
         </div>
         <div className="px-4 pb-4 relative">
           <div className="absolute -top-[46px] left-4">
             <div className={`w-[92px] h-[92px] rounded-2xl border-[6px] border-[#111214] flex items-center justify-center shadow-sm ${user.avatar}`}></div>
             <div className={`absolute bottom-[-2px] right-[-2px] w-5 h-5 border-4 border-[#111214] rounded-full ${user.isOnline ? 'bg-emerald-500' : 'bg-slate-500'}`}></div>
           </div>
           <div className="flex justify-end pt-3 pb-2 gap-2">
              <div className="w-7 h-7 rounded-md bg-slate-800/80 flex items-center justify-center border border-slate-700/50" title="Member"><User size={14} className="text-slate-300"/></div>
           </div>
           <div className="mt-2 bg-[#2b2d31] rounded-xl p-4 border border-slate-800/30">
             <h3 className="font-extrabold text-xl text-white tracking-tight leading-none mb-1">{user.name}</h3>
             <p className="text-slate-300 text-sm mb-4">UID: {user.id ? user.id.substring(0, 8) : '0000'}...</p>
             <div className="w-full h-[1px] bg-slate-700/50 mb-3"></div>
             <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider mb-2">Status</p>
             <p className="text-[13px] text-slate-200 leading-relaxed">
               {user.isOnline ? 'Online dan siap mengobrol!' : 'Sedang offline.'}
             </p>
           </div>
         </div>
      </div>
    </div>
  );
};

// ============================================================================
// KOMPONEN 2: DAFTAR SERVER & SIDEBAR CHANNEL (Kini Dikembalikan)
// ============================================================================
const ServerSidebar = ({ activeServer, onSelectServer }) => {
  return (
    <div className="w-[72px] h-full bg-slate-950/80 backdrop-blur-2xl border-r border-slate-800/50 flex flex-col items-center py-3 gap-3 z-30 flex-shrink-0 overflow-y-auto [&::-webkit-scrollbar]:hidden">
      <div className="group relative">
        {activeServer === 0 && <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-2 h-10 bg-white rounded-r-full"></div>}
        <div onClick={() => onSelectServer(0)} className={`w-12 h-12 flex-shrink-0 flex items-center justify-center cursor-pointer transition-all duration-300 ${activeServer === 0 ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30 rounded-[1rem]' : 'bg-slate-800/80 text-slate-400 hover:bg-indigo-500/50 hover:text-white rounded-[1.5rem] hover:rounded-[1rem]'}`}>
          <Compass size={24} />
        </div>
      </div>
      <div className="w-8 h-[2px] bg-slate-800 rounded-full mx-auto my-0.5"></div>
      {[1, 2, 3].map((server) => (
        <div key={server} className="group relative">
          {activeServer === server && <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-2 h-10 bg-white rounded-r-full"></div>}
          <div onClick={() => onSelectServer(server)} className={`w-12 h-12 flex-shrink-0 flex items-center justify-center font-bold text-lg cursor-pointer transition-all duration-300 ${activeServer === server ? 'bg-gradient-to-tr from-indigo-500 to-purple-500 text-white shadow-lg shadow-purple-500/30 rounded-[1rem]' : 'bg-slate-800/80 text-slate-400 hover:bg-indigo-500/50 hover:text-white rounded-[1.5rem] hover:rounded-[1rem]'}`}>
            {server === 1 ? 'P' : server === 2 ? 'D' : 'X'}
          </div>
        </div>
      ))}
    </div>
  );
};

const ChannelSidebar = ({ activeServer, activeChannel, channelType, onSelectChannel, currentUserProfile, onLogout }) => {
  const [isSpaceOpen, setIsSpaceOpen] = useState(true);
  const [isAudioOpen, setIsAudioOpen] = useState(true);

  return (
    <div className="w-60 h-full bg-slate-900/60 backdrop-blur-xl border-r border-slate-800/50 flex flex-col z-20 flex-shrink-0">
      <div className="h-12 border-b border-slate-800/50 flex items-center px-4 shadow-sm bg-slate-950/20 flex-shrink-0 hover:bg-slate-800/30 cursor-pointer transition-colors">
        <h1 className="font-extrabold text-white text-[15px] tracking-tight flex items-center justify-between w-full">
          Nexcord Server <ChevronDown size={16} className="text-slate-400" />
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto p-3 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-slate-700 [&::-webkit-scrollbar-thumb]:rounded-full">
        {activeServer === 0 ? (
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-1">
              <span>Pesan Langsung</span><Plus size={14} className="cursor-pointer hover:text-slate-300" />
            </div>
            <div className="text-sm text-slate-500 italic px-2">Daftar teman akan tampil di sini...</div>
          </div>
        ) : (
          <>
            <div className="mb-5">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 px-1 cursor-pointer hover:text-slate-300 transition-colors" onClick={() => setIsSpaceOpen(!isSpaceOpen)}>
                <div className="flex items-center gap-1">{isSpaceOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />} <span>Space</span></div>
                <Plus size={14} onClick={(e) => e.stopPropagation()} className="hover:text-white" />
              </div>
              {isSpaceOpen && (
                <div className="flex flex-col gap-0.5">
                  {textChannels.map((channel) => (
                    <div key={channel} onClick={() => onSelectChannel(channel, 'text')} className={`flex items-center px-2 py-1.5 rounded-md cursor-pointer transition-all duration-200 ${activeChannel === channel && channelType === 'text' ? 'bg-indigo-500/10 text-indigo-300 font-medium' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}`}>
                      <Hash size={16} className={`mr-2.5 ${activeChannel === channel && channelType === 'text' ? 'text-indigo-400' : 'opacity-60'}`} />
                      <span className="text-[15px] truncate">{channel}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 px-1 cursor-pointer hover:text-slate-300 transition-colors" onClick={() => setIsAudioOpen(!isAudioOpen)}>
                <div className="flex items-center gap-1">{isAudioOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />} <span>Audio</span></div>
                <Plus size={14} onClick={(e) => e.stopPropagation()} className="hover:text-white" />
              </div>
              {isAudioOpen && (
                <div className="flex flex-col gap-0.5">
                  {voiceChannels.map((channel) => (
                    <div key={channel} onClick={() => onSelectChannel(channel, 'voice')} className={`flex items-center px-2 py-1.5 rounded-md cursor-pointer transition-all duration-200 ${activeChannel === channel && channelType === 'voice' ? 'bg-emerald-500/10 text-emerald-300 font-medium' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}`}>
                      <Volume2 size={16} className={`mr-2.5 ${activeChannel === channel && channelType === 'voice' ? 'text-emerald-400' : 'opacity-60'}`} />
                      <span className="text-[15px] truncate">{channel}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
      
      <div className="bg-[#0b0c10] border-t border-slate-800/50 p-2 flex items-center justify-between flex-shrink-0">
        {currentUserProfile ? (
          <div className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-800/50 transition-colors w-full min-w-0">
            <div className={`w-8 h-8 rounded-full ${currentUserProfile.avatar} relative flex-shrink-0`}>
              <div className="absolute bottom-[-2px] right-[-2px] w-3.5 h-3.5 bg-emerald-400 border-[2.5px] border-[#0b0c10] rounded-full"></div>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[13px] font-bold text-white leading-none mb-1 truncate">{currentUserProfile.name}</span>
              <span className="text-[11px] text-slate-400 leading-none truncate">Online</span>
            </div>
          </div>
        ) : (
          <div className="text-xs text-slate-500 px-2 py-2">Memuat profil...</div>
        )}
        <div className="flex gap-0.5 text-slate-400 flex-shrink-0 ml-1">
          <button className="p-1.5 hover:bg-slate-700 hover:text-white rounded-md transition-all" title="Mic/Settings"><Mic size={16} /></button>
          <button onClick={onLogout} className="p-1.5 hover:bg-rose-500/20 text-rose-400 hover:text-rose-500 rounded-md transition-all" title="Keluar (Logout)"><LogOut size={16} /></button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// KOMPONEN TAMPILAN HOME / DM
// ============================================================================
const HomeView = ({ onOpenMenu, setSelectedUser, currentUserProfile, allUsers, onAddFriend }) => {
  const [activeTab, setActiveTab] = useState('online');
  const [friendInput, setFriendInput] = useState('');
  const [addFriendStatus, setAddFriendStatus] = useState({ type: '', message: '' });

  const myFriends = allUsers.filter(u => currentUserProfile?.friends?.includes(u.id));
  const onlineFriends = myFriends.filter(u => u.isOnline);

  const handleAddFriendSubmit = async (e) => {
    e.preventDefault();
    if (!friendInput.trim()) return;
    setAddFriendStatus({ type: 'loading', message: 'Mencari pengguna...' });
    
    const result = await onAddFriend(friendInput);
    if (result.success) {
      setAddFriendStatus({ type: 'success', message: result.message });
      setFriendInput('');
    } else {
      setAddFriendStatus({ type: 'error', message: result.message });
    }
    setTimeout(() => setAddFriendStatus({ type: '', message: '' }), 5000);
  };

  const displayList = activeTab === 'all' ? myFriends : onlineFriends;

  return (
    <div className="flex flex-col h-full bg-slate-900/40 backdrop-blur-md">
      <div className="h-12 border-b border-slate-800/50 flex items-center px-4 md:px-5 bg-slate-950/20 sticky top-0 z-20 flex-shrink-0">
        <div className="flex items-center gap-3 text-white font-bold text-[15px]">
          <button className="md:hidden p-1.5 -ml-1.5 text-slate-400 hover:text-white rounded-md bg-slate-800/50 transition-colors" onClick={onOpenMenu}><Menu size={18} /></button>
          <div className="flex items-center gap-2 text-slate-300">
             <User size={20} className="text-slate-400" /> <span className="hidden sm:block">Teman</span>
          </div>
          <div className="w-px h-6 bg-slate-700 mx-1 md:mx-2 hidden sm:block"></div>
          <div className="flex items-center gap-1.5 md:gap-3 text-[14px] font-medium overflow-x-auto [&::-webkit-scrollbar]:hidden">
            <button className={`px-2 md:px-3 py-1 rounded-md transition-colors whitespace-nowrap ${activeTab === 'online' ? 'bg-slate-700/60 text-white' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}`} onClick={() => setActiveTab('online')}>Online</button>
            <button className={`px-2 md:px-3 py-1 rounded-md transition-colors whitespace-nowrap ${activeTab === 'all' ? 'bg-slate-700/60 text-white' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'} hidden sm:block`} onClick={() => setActiveTab('all')}>Semua</button>
            <button className={`transition-colors whitespace-nowrap ${activeTab === 'add' ? 'text-emerald-400 bg-emerald-500/10' : 'bg-emerald-600 hover:bg-emerald-700 text-white'} text-[13px] px-2.5 py-1 rounded-md ml-1`} onClick={() => setActiveTab('add')}>Tambah Teman</button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-[2] flex flex-col min-w-0 border-r border-slate-800/50 p-4 md:p-6 lg:px-8">
          {activeTab === 'add' ? (
             <div className="max-w-xl">
                <h2 className="text-white font-bold text-base mb-2">TAMBAH TEMAN</h2>
                <p className="text-slate-400 text-[13px] mb-4">Anda bisa menambahkan teman menggunakan Nama Pengguna mereka.</p>
                <form onSubmit={handleAddFriendSubmit} className="flex items-center bg-[#1e1f22] border border-slate-800 rounded-lg px-3 py-2.5 focus-within:border-indigo-500 transition-colors">
                   <input type="text" value={friendInput} onChange={(e)=>setFriendInput(e.target.value)} placeholder="Masukkan username" className="bg-transparent text-white text-[15px] flex-1 focus:outline-none placeholder-slate-500" />
                   <button type="submit" className="bg-indigo-500 hover:bg-indigo-600 text-white text-[13px] font-bold px-4 py-1.5 rounded transition-colors">Kirim Permintaan</button>
                </form>
                {addFriendStatus.message && (
                  <div className={`mt-4 text-sm font-medium ${addFriendStatus.type === 'error' ? 'text-rose-400' : addFriendStatus.type === 'success' ? 'text-emerald-400' : 'text-slate-400'}`}>
                    {addFriendStatus.message}
                  </div>
                )}
             </div>
          ) : (
             <div className="flex flex-col h-full">
                <div className="relative mb-6">
                  <input type="text" placeholder="Cari Teman" className="w-full bg-[#1e1f22] text-slate-200 placeholder-slate-400 text-[14px] rounded-md py-2 pl-3 pr-10 focus:outline-none focus:bg-slate-950 transition-colors border-none" />
                  <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
                
                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3 border-b border-slate-800/50 pb-2">
                  {activeTab === 'online' ? `Online — ${onlineFriends.length}` : `Semua Teman — ${myFriends.length}`}
                </h3>
                
                <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden flex flex-col gap-1 pr-2">
                   {displayList.length === 0 ? (
                     <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-4">
                       <UserPlus size={48} className="text-slate-700" />
                       <p>Anda belum memiliki teman {activeTab === 'online' ? 'yang sedang online' : ''} saat ini.</p>
                       <button onClick={() => setActiveTab('add')} className="bg-indigo-500 text-white px-4 py-2 rounded-md font-medium text-sm hover:bg-indigo-600">Tambah Teman</button>
                     </div>
                   ) : (
                     displayList.map((member) => (
                        <div key={member.id} className="group flex items-center justify-between p-2.5 -mx-2.5 rounded-xl hover:bg-[#2b2d31]/80 cursor-pointer transition-colors border-t border-slate-800/30 first:border-0">
                           <div className="flex items-center gap-3 min-w-0" onClick={() => setSelectedUser(member)}>
                              <div className={`w-10 h-10 rounded-full relative flex-shrink-0 ${member.avatar}`}>
                                 <div className={`absolute bottom-[-2px] right-[-2px] w-3.5 h-3.5 border-[2.5px] border-[#1e1f22] rounded-full group-hover:border-[#2b2d31] ${member.isOnline ? 'bg-emerald-400' : 'bg-slate-500'}`}></div>
                              </div>
                              <div className="flex flex-col min-w-0">
                                 <div className="flex items-center gap-1.5">
                                   <span className="text-[15px] font-bold text-slate-200 group-hover:text-white truncate">{member.name}</span>
                                 </div>
                                 <span className="text-[12px] text-slate-400 truncate">
                                    {member.isOnline ? 'Online' : 'Offline'}
                                 </span>
                              </div>
                           </div>
                           <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button className="w-9 h-9 rounded-full bg-[#1e1f22] hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors shadow-sm" title="Pesan"><MessageSquare size={18} /></button>
                              <button className="w-9 h-9 rounded-full bg-[#1e1f22] hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors shadow-sm hidden sm:flex" title="Panggilan Suara"><Phone size={18} /></button>
                              <button className="w-9 h-9 rounded-full bg-[#1e1f22] hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors shadow-sm hidden sm:flex" title="Panggilan Video"><Video size={18} /></button>
                           </div>
                        </div>
                     ))
                   )}
                </div>
             </div>
          )}
        </div>

        <div className="flex-1 max-w-[360px] p-4 md:p-6 hidden xl:block bg-slate-900/20">
           <h2 className="font-extrabold text-white text-[19px] mb-4">Aktivitas Aktif</h2>
           <div className="text-center p-6 bg-[#1e1f22]/50 rounded-xl border border-dashed border-slate-800/50 mt-2">
              <p className="text-[13px] text-slate-400">Tidak ada teman yang sedang melakukan aktivitas saat ini.</p>
           </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// KOMPONEN TAMPILAN VOICE
// ============================================================================
const VoiceView = ({ activeChannel, onOpenMenu, currentUserProfile }) => {
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isDeafened, setIsDeafened] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [mediaError, setMediaError] = useState('');

  const [localVideoStream, setLocalVideoStream] = useState(null);
  const [localScreenStream, setLocalScreenStream] = useState(null);
  
  const videoRef = useRef(null);
  const screenRef = useRef(null);

  const toggleVideo = async () => {
    setMediaError('');
    if (isVideoOn) {
      if (localVideoStream) localVideoStream.getTracks().forEach(track => track.stop());
      setLocalVideoStream(null);
      setIsVideoOn(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: !isMicMuted });
        setLocalVideoStream(stream);
        setIsVideoOn(true);
      } catch (err) {
        console.error("Gagal akses kamera:", err);
        setMediaError("Gagal mengakses kamera. Di lingkungan Sandbox Canvas ini, akses WebRTC mungkin diblokir oleh browser.");
      }
    }
  };

  const toggleScreenShare = async () => {
    setMediaError('');
    if (isScreenSharing) {
      if (localScreenStream) localScreenStream.getTracks().forEach(track => track.stop());
      setLocalScreenStream(null);
      setIsScreenSharing(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        stream.getVideoTracks()[0].onended = () => {
          setLocalScreenStream(null);
          setIsScreenSharing(false);
        };
        setLocalScreenStream(stream);
        setIsScreenSharing(true);
      } catch (err) {
        console.error("Gagal share screen:", err);
        setMediaError("Gagal membagikan layar. Sandbox mungkin memblokir izin tampilan.");
      }
    }
  };

  useEffect(() => {
    if (videoRef.current && localVideoStream) videoRef.current.srcObject = localVideoStream;
  }, [localVideoStream]);

  useEffect(() => {
    if (screenRef.current && localScreenStream) screenRef.current.srcObject = localScreenStream;
  }, [localScreenStream]);

  useEffect(() => {
    return () => {
      if (localVideoStream) localVideoStream.getTracks().forEach(t => t.stop());
      if (localScreenStream) localScreenStream.getTracks().forEach(t => t.stop());
    };
  }, [localVideoStream, localScreenStream]);

  return (
    <div className="flex flex-col h-full bg-[#09090b]">
      <div className="h-14 border-b border-slate-800/50 flex items-center justify-between px-4 bg-slate-950/80 sticky top-0 z-20 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button className="md:hidden p-1.5 -ml-1.5 text-slate-400 hover:text-white rounded-md bg-slate-800/50" onClick={onOpenMenu}><Menu size={18} /></button>
          <div className="w-8 h-8 rounded-md bg-emerald-500/10 flex items-center justify-center text-emerald-400 flex-shrink-0"><Volume2 size={18} /></div>
          <div className="min-w-0">
            <h2 className="font-bold text-white text-[15px] leading-tight capitalize truncate">{activeChannel}</h2>
            <p className="text-[11px] text-emerald-400 flex items-center gap-1.5 font-medium">
              <span className="relative flex h-1.5 w-1.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span></span>
              Voice Connected
            </p>
          </div>
        </div>
      </div>

      {mediaError && (
        <div className="bg-amber-500/10 border-b border-amber-500/30 p-3 flex items-center gap-3 text-amber-400 text-sm">
          <AlertTriangle size={18} flex-shrink-0 />
          <p>{mediaError}</p>
        </div>
      )}

      <div className={`flex-1 overflow-hidden flex ${isScreenSharing ? 'flex-col md:flex-row' : 'items-center justify-center p-4'}`}>
        {isScreenSharing && (
          <div className="flex-[3] p-2 md:p-4 flex flex-col min-h-[300px] md:min-h-0 bg-black">
             <video ref={screenRef} autoPlay playsInline className="w-full h-full object-contain rounded-xl border border-slate-800 shadow-2xl" />
             <div className="text-center mt-3 text-xs text-slate-400 flex justify-center gap-2 items-center bg-slate-900/50 py-2 w-fit mx-auto px-4 rounded-lg">
                <MonitorUp size={14} className="text-emerald-400"/> Membagikan Layar Anda
             </div>
          </div>
        )}

        <div className={`p-2 overflow-y-auto [&::-webkit-scrollbar]:hidden flex ${isScreenSharing ? 'flex-1 md:w-64 border-t md:border-t-0 md:border-l border-slate-800/50' : 'w-full h-full max-w-5xl items-center justify-center'}`}>
          <div className="grid gap-4 w-full h-full grid-cols-1 md:grid-cols-2 auto-rows-fr max-h-[600px]">
             <div className={`relative bg-slate-900 border rounded-xl flex flex-col items-center justify-center overflow-hidden border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.15)] ${isScreenSharing ? 'aspect-video' : 'h-full min-h-[250px]'}`}>
                {isVideoOn ? (
                   <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover transform -scale-x-100" />
                ) : (
                   <div className={`${isScreenSharing ? 'w-16 h-16' : 'w-24 h-24'} rounded-full shadow-lg relative z-10 border-0 ${currentUserProfile?.avatar}`}></div>
                )}
                <div className="absolute bottom-3 left-3 flex items-center bg-slate-950/80 backdrop-blur-md px-2 py-1.5 rounded-lg z-30">
                  <span className="font-bold text-white text-[12px] truncate pr-2">{currentUserProfile?.name} (Anda)</span>
                  {isMicMuted ? <MicOff size={12} className="text-rose-400" /> : <Mic size={12} className="text-emerald-400" />}
                </div>
             </div>
          </div>
        </div>
      </div>

      <div className="p-4 pb-6 flex justify-center flex-shrink-0 bg-slate-950/80 border-t border-slate-800/50">
        <div className="flex items-center gap-3">
          <button onClick={() => setIsMicMuted(!isMicMuted)} className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${isMicMuted || isDeafened ? 'bg-slate-200 text-slate-900' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'}`}>
            {isMicMuted || isDeafened ? <MicOff size={20} /> : <Mic size={20} />}
          </button>
          <button onClick={toggleVideo} className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${isVideoOn ? 'bg-slate-200 text-slate-900' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'}`}>
            {isVideoOn ? <Video size={20} /> : <VideoOff size={20} />}
          </button>
          <button onClick={toggleScreenShare} className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${isScreenSharing ? 'bg-emerald-500 text-white' : 'bg-slate-800 hover:bg-slate-700 text-slate-200'}`}>
            <MonitorUp size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// KOMPONEN TAMPILAN CHAT TEKS
// ============================================================================
const ChatView = ({ activeServer, activeChannel, messages, allUsers, onSendMessage, onOpenMenu, setSelectedUser, currentUserProfile, userAuth }) => {
  const [messageInput, setMessageInput] = useState('');
  const [isMembersOpen, setIsMembersOpen] = useState(true);
  const [activeTypingUsers, setActiveTypingUsers] = useState([]);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const onlineMembers = allUsers.filter(u => u.isOnline);
  const offlineMembers = allUsers.filter(u => !u.isOnline);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!userAuth) return;
    const typingRef = collection(db, 'artifacts', appId, 'public', 'data', 'typing');
    const unsubscribe = onSnapshot(typingRef, (snapshot) => {
      const typingUsers = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        if (data.serverId === activeServer && data.channelId === activeChannel) {
          if (data.userId !== currentUserProfile?.id && (Date.now() - data.timestamp < 3000)) {
            const user = allUsers.find(u => u.id === data.userId);
            if (user) typingUsers.push(user.name);
          }
        }
      });
      setActiveTypingUsers(typingUsers);
    }, (err) => {
      console.error("Typing snapshot error:", err);
    });

    return () => unsubscribe();
  }, [activeServer, activeChannel, allUsers, currentUserProfile, userAuth]);

  const handleInputChange = async (e) => {
    setMessageInput(e.target.value);
    if (currentUserProfile) {
      const typingDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'typing', currentUserProfile.id);
      await setDoc(typingDocRef, {
        userId: currentUserProfile.id,
        serverId: activeServer,
        channelId: activeChannel,
        timestamp: Date.now()
      });
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        deleteDoc(typingDocRef).catch(() => {});
      }, 3000);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    if (currentUserProfile) {
      const typingDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'typing', currentUserProfile.id);
      deleteDoc(typingDocRef).catch(() => {});
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    }
    onSendMessage(messageInput);
    setMessageInput('');
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/40 backdrop-blur-md">
      <div className="h-12 border-b border-slate-800/50 flex items-center px-4 md:px-5 bg-slate-950/20 sticky top-0 z-20 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <button className="md:hidden p-1.5 -ml-1.5 text-slate-400 hover:text-white rounded-md bg-slate-800/50 transition-colors" onClick={onOpenMenu}><Menu size={18} /></button>
          <Hash size={24} className="text-slate-400" />
          <h2 className="font-bold text-white text-[15px] leading-tight capitalize truncate max-w-[150px] md:max-w-none">{activeChannel.replace('-', ' ')}</h2>
        </div>
        <div className="ml-auto flex items-center gap-2 md:gap-3 text-slate-400">
          <button onClick={() => setIsMembersOpen(!isMembersOpen)} className={`p-1.5 rounded-md transition-colors ${isMembersOpen ? 'bg-indigo-500/20 text-indigo-400' : 'hover:bg-slate-800 hover:text-white'}`} title="Member"><Users size={18} /></button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col min-w-0 relative">
          <div className="flex-1 overflow-y-auto p-4 md:p-5 flex flex-col gap-4 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:bg-slate-700/50 [&::-webkit-scrollbar-thumb]:rounded-full">
            
            <div className="mt-auto pt-10 pb-4 flex flex-col">
              <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4"><Hash size={36} className="text-white" /></div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white mb-2">Selamat datang di #{activeChannel.replace('-', ' ')}!</h1>
              <p className="text-sm md:text-base text-slate-400">Jadilah yang pertama mengirim pesan di channel ini.</p>
            </div>

            {messages.map((msg, index) => {
              const prevMsg = messages[index - 1];
              let isGrouped = false;
              if (prevMsg && prevMsg.uid === msg.uid) {
                const prevTime = prevMsg.createdAt?.toMillis() || 0;
                const currTime = msg.createdAt?.toMillis() || 0;
                if (currTime - prevTime < 300000) isGrouped = true;
              }

              const msgUser = allUsers.find(u => u.id === msg.uid) || { name: 'Seseorang', avatar: 'bg-slate-700' };
              const displayTime = formatMessageTime(msg.createdAt);

              return (
                <div key={msg.id} className={`group flex gap-3 relative hover:bg-slate-800/40 py-0.5 px-2 -mx-2 rounded-lg transition-colors ${isGrouped ? 'mt-[-0.75rem]' : 'mt-3'}`}>
                  {isGrouped ? (
                    <div className="w-10 flex-shrink-0 opacity-0 group-hover:opacity-100 text-[10px] font-medium text-slate-500 text-right pr-2 pt-1 select-none transition-opacity">
                      {msg.createdAt && typeof msg.createdAt.toDate === 'function' ? msg.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </div>
                  ) : (
                    <div className={`w-10 h-10 rounded-full flex-shrink-0 cursor-pointer shadow-sm ${msgUser.avatar} hover:opacity-80 transition-opacity mt-1`} onClick={() => setSelectedUser(msgUser)}></div>
                  )}
                  <div className="flex-1 min-w-0 py-1">
                    {!isGrouped && (
                      <div className="flex items-baseline gap-2 mb-0.5">
                        <span className="font-bold text-slate-200 hover:text-white cursor-pointer hover:underline text-[15px]" onClick={() => setSelectedUser(msgUser)}>{msgUser.name}</span>
                        <span className="text-[11px] font-medium text-slate-500">{displayTime}</span>
                      </div>
                    )}
                    <div className="text-slate-300 text-[15px] leading-relaxed break-words pr-8">{String(msg.text)}</div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          <div className="px-4 pb-6 pt-2 bg-gradient-to-t from-slate-900/90 to-transparent">
            <div className={`px-1 pb-1 text-[11px] font-bold text-slate-400 flex items-center gap-1.5 h-5 transition-opacity duration-300 ${activeTypingUsers.length > 0 ? 'opacity-100' : 'opacity-0'}`}>
                <div className="flex gap-0.5 items-center">
                  <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
                <span>
                  <strong className="text-slate-300">
                    {activeTypingUsers.length > 3 ? "Beberapa orang" : activeTypingUsers.join(', ')}
                  </strong> sedang mengetik...
                </span>
            </div>
            
            <form onSubmit={handleSubmit} className="bg-slate-800/80 border border-slate-700/50 rounded-lg flex items-center px-2 py-2 transition-all focus-within:border-indigo-500/50 focus-within:bg-[#1e1f22]">
              <button type="button" className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-all flex-shrink-0"><Plus size={20} /></button>
              <input type="text" value={messageInput} onChange={handleInputChange} placeholder={`Kirim pesan ke #${activeChannel}...`} className="bg-transparent flex-1 focus:outline-none text-slate-200 placeholder-slate-500 text-[15px] px-3 min-w-0" />
              <button type="submit" disabled={!messageInput.trim()} className={`w-8 h-8 rounded-full flex items-center justify-center transition-all flex-shrink-0 ${messageInput.trim() ? 'bg-indigo-500 text-white hover:bg-indigo-400' : 'text-slate-500'}`}><Send size={16} className={messageInput.trim() ? "ml-0.5" : ""} /></button>
            </form>
          </div>
        </div>

        {isMembersOpen && (
          <div className="w-60 bg-[#2b2d31]/80 border-l border-slate-800/50 p-4 overflow-y-auto hidden lg:block [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-slate-700 [&::-webkit-scrollbar-thumb]:rounded-full absolute right-0 h-full lg:relative z-20">
            <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-1">Online — {onlineMembers.length}</h3>
            <div className="flex flex-col gap-1 mb-6">
              {onlineMembers.map((member) => (
                <div key={member.id} onClick={() => setSelectedUser(member)} className="flex items-center gap-3 p-2 rounded-md hover:bg-slate-800/60 cursor-pointer transition-colors group">
                  <div className={`w-8 h-8 rounded-full relative flex-shrink-0 ${member.avatar}`}>
                    <div className="absolute bottom-[-2px] right-[-2px] w-3 h-3 bg-emerald-400 border-[2.5px] border-[#2b2d31] rounded-full"></div>
                  </div>
                  <span className="text-[14px] font-medium text-slate-300 group-hover:text-white truncate">{member.name}</span>
                </div>
              ))}
            </div>
            
            {offlineMembers.length > 0 && (
              <>
                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-1">Offline — {offlineMembers.length}</h3>
                <div className="flex flex-col gap-0.5">
                  {offlineMembers.map((member) => (
                    <div key={member.id} onClick={() => setSelectedUser(member)} className="flex items-center gap-3 p-1.5 rounded-md hover:bg-slate-800/60 cursor-pointer transition-colors group opacity-60 hover:opacity-100">
                      <div className={`w-8 h-8 rounded-full relative flex-shrink-0 ${member.avatar}`}>
                        <div className="absolute bottom-[-2px] right-[-2px] w-3 h-3 bg-slate-500 border-[2.5px] border-[#2b2d31] rounded-full"></div>
                      </div>
                      <span className="text-[14px] font-medium text-slate-400 group-hover:text-slate-200 truncate">{member.name}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// KOMPONEN UTAMA (APP)
// ============================================================================
export default function App() {
  const [activeServer, setActiveServer] = useState(1);
  const [activeChannel, setActiveChannel] = useState('general');
  const [channelType, setChannelType] = useState('text');
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [allMessages, setAllMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // 1. Inisialisasi Auth
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) await signInWithCustomToken(auth, __initial_auth_token);
        else await signInAnonymously(auth);
      } catch (error) { console.error("Auth error:", error); }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  // 2. Fetch Semua Pengguna
  useEffect(() => {
    if (!user) return;
    const usersRef = collection(db, 'artifacts', appId, 'public', 'data', 'users');
    const unsubscribe = onSnapshot(usersRef, (snapshot) => {
      const usersList = [];
      snapshot.forEach(doc => usersList.push({ id: doc.id, ...doc.data() }));
      setAllUsers(usersList);
      setIsLoading(false);
    }, (err) => { console.error("Users error:", err); setIsLoading(false); });
    return () => unsubscribe();
  }, [user]);

  // 3. Auto-Login
  useEffect(() => {
    if (!user || allUsers.length === 0 || userProfile) return;
    const savedUserId = localStorage.getItem('nexus_logged_in_user');
    if (savedUserId) {
      const found = allUsers.find(u => u.id === savedUserId);
      if (found) {
        setUserProfile(found);
        const userRef = doc(db, 'artifacts', appId, 'public', 'data', 'users', found.id);
        updateDoc(userRef, { isOnline: true }).catch(() => {});
      }
    }
  }, [allUsers, userProfile, user]);

  // 4. Fetch Pesan
  useEffect(() => {
    if (!user) return;
    const messagesRef = collection(db, 'artifacts', appId, 'public', 'data', 'messages');
    const unsubscribe = onSnapshot(messagesRef, (snapshot) => {
      const msgs = [];
      snapshot.forEach(doc => msgs.push({ id: doc.id, ...doc.data() }));
      msgs.sort((a, b) => (a.createdAt?.toMillis() || 0) - (b.createdAt?.toMillis() || 0));
      setAllMessages(msgs);
    });
    return () => unsubscribe();
  }, [user]);

  // --- ACTIONS ---
  const handleAuthSuccess = (profile) => {
    setUserProfile(profile);
    localStorage.setItem('nexus_logged_in_user', profile.id);
    const userRef = doc(db, 'artifacts', appId, 'public', 'data', 'users', profile.id);
    updateDoc(userRef, { isOnline: true }).catch(() => {});
  };

  const handleLogout = async () => {
    if (userProfile) {
      const userRef = doc(db, 'artifacts', appId, 'public', 'data', 'users', userProfile.id);
      await updateDoc(userRef, { isOnline: false }).catch(() => {});
    }
    localStorage.removeItem('nexus_logged_in_user');
    setUserProfile(null);
  };

  const handleAddFriend = async (friendUsername) => {
    if (!userProfile) return { success: false, message: 'Harap masuk terlebih dahulu.' };
    
    const targetUser = allUsers.find(u => u.name.toLowerCase() === friendUsername.toLowerCase());
    
    if (!targetUser) return { success: false, message: 'Pengguna tidak ditemukan.' };
    if (targetUser.id === userProfile.id) return { success: false, message: 'Anda tidak bisa menambahkan diri sendiri.' };
    if (userProfile.friends && userProfile.friends.includes(targetUser.id)) return { success: false, message: 'Sudah ada di daftar teman Anda.' };

    const newFriendsList = [...(userProfile.friends || []), targetUser.id];
    const userRef = doc(db, 'artifacts', appId, 'public', 'data', 'users', userProfile.id);
    
    try {
      await updateDoc(userRef, { friends: newFriendsList });
      setUserProfile({...userProfile, friends: newFriendsList});
      return { success: true, message: `Berhasil menambahkan ${targetUser.name}!` };
    } catch (err) {
      return { success: false, message: 'Gagal menambahkan teman.' };
    }
  };

  const handleSelectServer = (id) => { setActiveServer(id); setIsMobileMenuOpen(false); };
  const handleSelectChannel = (ch, type) => { setActiveChannel(ch); setChannelType(type); setIsMobileMenuOpen(false); };
  
  const handleSendMessage = async (text) => {
    if (!userProfile || !text.trim()) return;
    const messagesRef = collection(db, 'artifacts', appId, 'public', 'data', 'messages');
    await addDoc(messagesRef, {
      text,
      uid: userProfile.id,
      serverId: activeServer,
      channelId: activeChannel,
      createdAt: serverTimestamp()
    });
  };

  const filteredMessages = allMessages.filter(msg => msg.serverId === activeServer && msg.channelId === activeChannel);

  if (isLoading || !user) return <div className="h-screen w-full bg-[#09090b] flex flex-col items-center justify-center text-white"><div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>Memuat Nexus...</div>;

  return (
    <div className="flex h-screen w-full bg-[#09090b] text-slate-200 font-sans overflow-hidden relative selection:bg-indigo-500/30">
      {!userProfile && <AuthScreen onAuthSuccess={handleAuthSuccess} />}
      <ProfileModal user={selectedUser} onClose={() => setSelectedUser(null)} />
      {isMobileMenuOpen && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden" onClick={() => setIsMobileMenuOpen(false)}></div>}

      <div className={`fixed inset-y-0 left-0 z-50 flex h-full transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:flex hidden'} ${!userProfile ? 'blur-md pointer-events-none opacity-50' : ''}`}>
         <ServerSidebar activeServer={activeServer} onSelectServer={handleSelectServer} />
         <ChannelSidebar activeServer={activeServer} activeChannel={activeChannel} channelType={channelType} onSelectChannel={handleSelectChannel} currentUserProfile={userProfile} onLogout={handleLogout} />
      </div>

      <div className={`flex-1 flex flex-col z-10 overflow-hidden relative w-full bg-slate-900/30 backdrop-blur-md min-w-0 ${!userProfile ? 'blur-md pointer-events-none opacity-50' : ''}`}>
         {activeServer === 0 ? (
           <HomeView onOpenMenu={() => setIsMobileMenuOpen(true)} setSelectedUser={setSelectedUser} currentUserProfile={userProfile} allUsers={allUsers} onAddFriend={handleAddFriend} />
         ) : channelType === 'text' ? (
           <ChatView activeServer={activeServer} activeChannel={activeChannel} messages={filteredMessages} allUsers={allUsers} onSendMessage={handleSendMessage} onOpenMenu={() => setIsMobileMenuOpen(true)} setSelectedUser={setSelectedUser} currentUserProfile={userProfile} userAuth={user} />
         ) : (
           <VoiceView activeChannel={activeChannel} onOpenMenu={() => setIsMobileMenuOpen(true)} currentUserProfile={userProfile} />
         )}
      </div>
    </div>
  );
}
