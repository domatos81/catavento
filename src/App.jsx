import React, { useState, useEffect, useRef } from 'react';
import AuthScreen from './components/AuthScreen';

import { 
  Calendar, Users, FileText, DollarSign, Settings, 
  Plus, Search, Trash2, Save, Printer, X, ChevronRight, 
  Activity, Clock, MapPin, Phone, User, FileSpreadsheet,
  Menu, CheckCircle, XCircle, AlertCircle, File as FileIcon,
  ArrowRight, LayoutDashboard, LogOut, Building2,
  UserCog, Lock, Image as ImageIcon, Edit3, ChevronLeft,
  RefreshCw, Mail, Key, Eye, EyeOff, PanelLeftClose, PanelLeftOpen,
  TestTube, Mic, MicOff, Upload, Paperclip, Copy, FileCheck, Download, Filter,
  ClipboardList, Stethoscope, FileSignature, Brain, Baby, Accessibility, Utensils,
  Sun, UserPlus, Shield, ArrowLeft, ShieldAlert, BarChart3, PieChart, Move, Smartphone,
  Briefcase, AlertTriangle, ExternalLink, MessageCircle, History, Power, Database, List, Grid, TrendingUp, Wallet,
  ThumbsUp, Award, AlertOctagon, TrendingDown, Lightbulb, BookOpen,
  Star, Smile, Meh, Frown, Heart, ShieldCheck,    
  // Novos ícones adicionados (sem duplicar Sun ou Utensils):
  Gift, Pill, Moon, Gamepad2, GraduationCap, RotateCcw,  Send,    
} from 'lucide-react';
import { initializeApp, getApps, getApp, deleteApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInAnonymously, 
  onAuthStateChanged,
  signOut
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  query,
  where,
  writeBatch 
} from 'firebase/firestore';
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject // <--- ADICIONE ISSO AQUI
} from 'firebase/storage';





// --- Firebase Config ---
const firebaseConfig = {
  apiKey: "AIzaSyAwpYGD7Q2N0tnghYxtQLdZsmodkpZrv6E",
  authDomain: "clinica-catavento.firebaseapp.com",
  projectId: "clinica-catavento",
  storageBucket: "clinica-catavento.firebasestorage.app",
  messagingSenderId: "933074318122",
  appId: "1:933074318122:web:b808423391766f86d12453"
};

// --- COMPONENTE: BOTÃO COM LOADING ---
const Button = ({ isLoading, children, className, ...props }) => (
    <button 
        disabled={isLoading} 
        className={`flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed ${className}`} 
        {...props}
    >
        {isLoading ? <RefreshCw className="animate-spin" size={18} /> : children}
    </button>
);

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const appId = 'clinica-catavento'; 

// Logo de Fallback
const LOGIN_LOGO_URL = "https://cataventodesenvolve.com.br/wp-content/uploads/2025/09/cropped-catavento.png"; 

// --- Helper: Converter Imagem URL para Base64 (Para PDF) ---
const getDataUri = (url) => {
    return new Promise((resolve) => {
        if (!url) return resolve(null);
        const image = new Image();
        image.crossOrigin = "anonymous"; 
        image.onload = function () {
            const canvas = document.createElement('canvas');
            canvas.width = this.naturalWidth;
            canvas.height = this.naturalHeight;
            canvas.getContext('2d').drawImage(this, 0, 0);
            resolve(canvas.toDataURL('image/png'));
        };
        image.onerror = () => resolve(null);
        image.src = url;
    });
}

// --- PWA Helper: Inject Meta Tags ---
const usePWAFeatures = () => {
    useEffect(() => {
        document.title = "Clínica Catavento"; 
        
        const setFavicon = (url) => {
            let link = document.querySelector("link[rel~='icon']");
            if (!link) {
                link = document.createElement('link');
                link.rel = 'icon';
                document.head.appendChild(link);
            }
            link.href = url;
        };
        setFavicon(LOGIN_LOGO_URL);

        const metaTags = [
            { name: 'apple-mobile-web-app-capable', content: 'yes' },
            { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
            { name: 'theme-color', content: '#0d9488' },
            { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no' },
            { name: 'application-name', content: 'Clínica Catavento' }, 
            { name: 'apple-mobile-web-app-title', content: 'Catavento' } 
        ];
        
        metaTags.forEach(tag => {
            if (!document.querySelector(`meta[name="${tag.name}"]`)) {
                const meta = document.createElement('meta');
                meta.name = tag.name;
                meta.content = tag.content;
                document.head.appendChild(meta);
            }
        });
    }, []);
};

// --- Custom Charts Components ---
const SimpleBarChart = ({ data, color = "#0d9488" }) => {
    const maxVal = Math.max(...data.map(d => d.value), 1);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        // Ativa a animação após a montagem
        setTimeout(() => setMounted(true), 100);
    }, []);

    return (
        <div className="flex items-end justify-between h-48 gap-3 w-full pt-8 pb-2">
            {data.map((d, i) => {
                const heightPercentage = (d.value / maxVal) * 100;
                return (
                    <div key={i} className="flex flex-col items-center w-full group relative flex-1 h-full justify-end">
                        {/* Tooltip flutuante ao passar o mouse */}
                        <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-white text-[10px] py-1 px-2 rounded pointer-events-none z-10 whitespace-nowrap">
                            {d.label}: {d.displayValue}
                        </div>
                        
                        {/* Valor acima da barra */}
                        <div className={`text-[10px] font-bold text-slate-500 mb-1 transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                            {d.value > 0 ? d.shortValue : ''}
                        </div>

                        {/* Barra Animada */}
                        <div className="w-full bg-slate-100 rounded-t-md relative overflow-hidden h-full flex items-end">
                             <div 
                                className="w-full rounded-t-md transition-all duration-1000 ease-out relative hover:brightness-110"
                                style={{ 
                                    height: mounted ? `${Math.max(heightPercentage, 2)}%` : '0%', // Mínimo de 2% para visibilidade
                                    backgroundColor: color 
                                }}
                            >
                                 <div className="absolute top-0 left-0 right-0 h-1 bg-white/20"></div>
                            </div>
                        </div>
                        
                        <span className="text-[10px] text-gray-500 mt-2 font-bold uppercase tracking-wider">{d.shortLabel}</span>
                    </div>
                );
            })}
        </div>
    );
};

// --- Componente: Busca de Paciente (PatientSelect) ---
const PatientSelect = ({ patients, value, onChange, required }) => {
    const [search, setSearch] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    
    // Ordena pacientes alfabeticamente
    const sortedPatients = [...patients].sort((a, b) => a.name.localeCompare(b.name));

    // Sincroniza o texto da busca com o valor selecionado
    useEffect(() => {
        if(value) {
            const p = patients.find(pat => pat.id === value);
            if(p) setSearch(p.name);
        } else {
            setSearch('');
        }
    }, [value, patients]);

    const filtered = sortedPatients.filter(p => p.active && p.name && p.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="relative">
            <input 
                type="text" 
                placeholder="Buscar paciente..." 
                className="input-field w-full"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setIsOpen(true); onChange('', null); }} 
                onFocus={() => setIsOpen(true)}
                required={required}
            />
            {isOpen && filtered.length > 0 && (
                <div className="absolute z-50 w-full bg-white border border-gray-200 rounded-md shadow-lg max-h-48 overflow-y-auto mt-1">
                    {filtered.map(p => (
                        <div 
                            key={p.id} 
                            className="p-2 hover:bg-teal-50 cursor-pointer text-sm border-b last:border-0"
                            onClick={() => {
                                onChange(p.id, p);
                                setSearch(p.name);
                                setIsOpen(false);
                            }}
                        >
                            <div className="font-bold text-gray-800">{p.name}</div>
                            <div className="text-xs text-gray-500">{p.guardianName}</div>
                        </div>
                    ))}
                </div>
            )}
            {isOpen && <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>}
        </div>
    )
}

// --- VISÃO DO PACIENTE (COMPLETA: TODAS AS FUNCIONALIDADES + PERFIL + LOGOUT) ---
const PatientView = ({ user, patientData, appointments, finance, db, appId, logAction, addToast, clinic, evolutions, interactions, moodLogs, storage, myPatients, setSelPat, professionals }) => { 
    const [view, setView] = useState('dashboard'); 
    const [requestDate, setRequestDate] = useState('');
    const [requestTime, setRequestTime] = useState('');
    const [requestObs, setRequestObs] = useState('');
    const [uploadingReceipt, setUploadingReceipt] = useState(null); 
    const [uploading, setUploading] = useState(false);
    
    // Estados do Chat
    const [activeChat, setActiveChat] = useState(null); 
    const [isNewChatModal, setIsNewChatModal] = useState(false);

    const access = clinic.patientModules || { 
        agenda: true, activities: true, mood: true, docs: true, finance: true, history: true,
        store:true, meds: true, routine: true, school: true
    };

    // --- LÓGICA DE DADOS ---
    const myApps = appointments
        .filter(a => a.patientId === patientData.id && a.status !== 'cancelado')
        .sort((a,b) => new Date(a.date+'T'+a.time) - new Date(b.date+'T'+b.time));

    const futureApps = myApps.filter(a => a.date >= new Date().toISOString().split('T')[0]);
    
    const financialApps = myApps.filter(a => ['realizado', 'faturado'].includes(a.status));
    const totalDue = financialApps.filter(a => a.status === 'realizado' && a.invoiceStatus !== 'billed').reduce((acc, c) => acc + Number(c.value), 0);
    const totalPaid = financialApps.filter(a => a.status === 'faturado' || a.invoiceStatus === 'billed').reduce((acc, c) => acc + Number(c.value), 0);
    
    const myEvolutions = evolutions ? evolutions.filter(e => e.patientId === patientData.id).sort((a,b) => new Date(b.date) - new Date(a.date)) : [];
    const myInteractions = interactions ? interactions.filter(i => i.patientId === patientData.id) : [];
    
    // --- AGRUPAMENTO DE CONVERSAS (WhatsApp Style) ---
    const conversations = myInteractions.reduce((acc, curr) => {
        const key = (curr.professionalId && curr.professionalId !== 'system') ? curr.professionalId : 'admin';
        if (!acc[key]) {
            const profData = professionals?.find(p => p.id === key);
            acc[key] = {
                id: key,
                name: profData?.name || (key === 'admin' ? 'Secretaria / Admin' : curr.professionalName || 'Profissional'),
                role: profData?.category || 'Atendimento',
                lastMessage: curr,
            };
        }
        if (new Date(curr.date) > new Date(acc[key].lastMessage.date)) { acc[key].lastMessage = curr; }
        return acc;
    }, {});
    const sortedConversations = Object.values(conversations).sort((a, b) => new Date(b.lastMessage.date) - new Date(a.lastMessage.date));

    // --- AÇÕES GERAIS ---
    const handleRequestSchedule = async (e) => {
        e.preventDefault();
        if(!requestDate || !requestTime) return alert("Selecione data e hora.");
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'schedule_requests'), {
            patientId: patientData.id, patientName: patientData.name,
            date: requestDate, time: requestTime, obs: requestObs,
            status: 'pending', createdAt: new Date().toISOString(), requestedBy: user.email
        });
        addToast("Solicitação enviada! Aguarde.", "success");
        setRequestDate(''); setRequestTime(''); setRequestObs('');
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(e.target));
        try {
            await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'patients', patientData.id), {
                name: d.name, birthDate: d.birthDate, guardianName: d.guardianName,
                guardianCPF: d.guardianCPF, phone: d.phone, address: d.address, cityState: d.cityState
            });
            // Atualiza estado local forçando re-render (opcional se usar onSnapshot no App)
            setSelPat(prev => ({...prev, ...d}));
            addToast("Dados atualizados!", "success");
            setView('dashboard');
        } catch (error) { console.error(error); addToast("Erro ao atualizar.", "error"); }
    };

    // Upload de Arquivos
    const handleFileUpload = async (e, type) => {
        const file = e.target.files[0]; if (!file) return;
        setUploading(true);
        try {
            const storageRef = ref(storage, `patients/${patientData.id}/${type}/${Date.now()}_${file.name}`);
            await uploadBytes(storageRef, file); const url = await getDownloadURL(storageRef);
            const newDoc = { name: file.name, url, date: new Date().toISOString(), type };
            const currentDocs = patientData.documents || [];
            await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'patients', patientData.id), { documents: [...currentDocs, newDoc], photoUrl: type === 'photo' ? url : (patientData.photoUrl || '') });
            if(type==='photo') setSelPat(prev => ({...prev, photoUrl: url}));
            else setSelPat(prev => ({...prev, documents: [...currentDocs, newDoc]}));
            addToast("Sucesso!", "success");
        } catch (error) { console.error(error); addToast("Erro no envio.", "error"); }
        setUploading(false);
    };

    const handleDeleteFile = async (docToDelete) => {
        if(!window.confirm("Excluir arquivo?")) return;
        const updatedDocs = (patientData.documents || []).filter(d => d.url !== docToDelete.url);
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'patients', patientData.id), { documents: updatedDocs });
        setSelPat(prev => ({...prev, documents: updatedDocs}));
        try { await deleteObject(ref(storage, docToDelete.url)); } catch(e){}
        addToast("Excluído.");
    };

    // Chat & Tarefas
    const markTaskDone = async (id, currentStatus) => {
        const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'interactions', id), { status: newStatus });
        const currentPoints = patientData.points || 0;
        const newPoints = newStatus === 'completed' ? currentPoints + 1 : Math.max(0, currentPoints - 1);
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'patients', patientData.id), { points: newPoints });
        setSelPat(prev => ({...prev, points: newPoints})); // Atualiza estrelas localmente
        addToast(newStatus === 'completed' ? "Tarefa concluída! ⭐" : "Tarefa pendente.");
    };

    const handleDeleteInteraction = async (id) => {
        if (!window.confirm("Apagar para mim?")) return;
        try { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'interactions', id)); } catch (err) { console.error(err); }
    };

    // Loja e Humor
    const handleAddReward = async (e) => { e.preventDefault(); const t=e.target.title.value; const c=Number(e.target.cost.value); const nr={id:Date.now(), title:t, cost:c}; await updateDoc(doc(db,'artifacts',appId,'public','data','patients',patientData.id),{rewards:[...(patientData.rewards||[]),nr]}); setSelPat(prev=>({...prev, rewards:[...(prev.rewards||[]),nr]})); e.target.reset(); addToast("Prêmio criado!"); };
    const handleDeleteReward = async (id) => { if(!window.confirm("Excluir?")) return; const up=patientData.rewards.filter(r=>r.id!==id); await updateDoc(doc(db,'artifacts',appId,'public','data','patients',patientData.id),{rewards:up}); setSelPat(prev=>({...prev, rewards:up})); };
    const handleRedeemReward = async (r) => { if((patientData.points||0)<r.cost)return alert("Faltam estrelas!"); if(!window.confirm(`Resgatar "${r.title}"?`))return; await updateDoc(doc(db,'artifacts',appId,'public','data','patients',patientData.id),{points:(patientData.points||0)-r.cost}); await addDoc(collection(db,'artifacts',appId,'public','data','interactions'),{patientId:patientData.id, professionalId:'system', professionalName:'Loja', type:'redemption', content:`Resgatou: ${r.title}`, rewardCost: r.cost, date:new Date().toISOString(), status:'completed', sender:'guardian'}); setSelPat(prev=>({...prev, points:prev.points-r.cost})); addToast("Resgate realizado!"); };
    const handleRefundRedemption = async (i) => { if(!window.confirm("Cancelar e devolver estrelas?"))return; const val=i.rewardCost||0; await updateDoc(doc(db,'artifacts',appId,'public','data','patients',patientData.id),{points:(patientData.points||0)+val}); await deleteDoc(doc(db,'artifacts',appId,'public','data','interactions',i.id)); setSelPat(prev=>({...prev, points:(prev.points||0)+val})); addToast("Estorno realizado."); };
    const handleSaveMood = async (m) => { const n=prompt("Observação (opcional):"); await addDoc(collection(db,'artifacts',appId,'public','data','mood_logs'),{patientId:patientData.id, mood:m, note:n||'', date:new Date().toISOString()}); addToast("Humor registrado!"); };

    // Rotina e Meds
    const handleAddRoutineItem = async (e) => { e.preventDefault(); const ni={id:Date.now(), title:e.target.title.value, time:e.target.time.value, icon:e.target.icon.value}; const up=[...(patientData.routine||[]),ni]; await updateDoc(doc(db,'artifacts',appId,'public','data','patients',patientData.id),{routine:up}); setSelPat(prev=>({...prev, routine:up})); e.target.reset(); addToast("Item adicionado!"); };
    const handleDeleteRoutine = async (id) => { if(!window.confirm("Remover?"))return; const up=patientData.routine.filter(r=>r.id!==id); await updateDoc(doc(db,'artifacts',appId,'public','data','patients',patientData.id),{routine:up}); setSelPat(prev=>({...prev, routine:up})); };
    const handleAddMed = async (e) => { e.preventDefault(); const nm={id:Date.now(), name:e.target.name.value, time:e.target.time.value, frequency:e.target.frequency.value}; const up=[...(patientData.medications||[]),nm]; await updateDoc(doc(db,'artifacts',appId,'public','data','patients',patientData.id),{medications:up}); setSelPat(prev=>({...prev, medications:up})); e.target.reset(); };
    const handleDeleteMed = async (id) => { if(!window.confirm("Remover?"))return; const up=patientData.medications.filter(m=>m.id!==id); await updateDoc(doc(db,'artifacts',appId,'public','data','patients',patientData.id),{medications:up}); setSelPat(prev=>({...prev, medications:up})); };
    const handleCheckMed = async (m) => { const today=new Date().toISOString().split('T')[0]; if(interactions.some(i=>i.type==='med_taken'&&i.content===m.id.toString()&&i.date.startsWith(today))) return addToast("Já marcado hoje."); await addDoc(collection(db,'artifacts',appId,'public','data','interactions'),{patientId:patientData.id, professionalId:'system', professionalName:'Meds', type:'med_taken', content:m.id.toString(), medName:m.name, date:new Date().toISOString(), status:'completed', sender:'guardian'}); addToast("Registrado!"); };

    // Comprovante
    const handleReceiptUpload = async (e, appointmentId) => {
        const file = e.target.files[0]; if (!file) return;
        setUploadingReceipt(appointmentId);
        try {
            const storageRef = ref(storage, `receipts/${appointmentId}_${Date.now()}_${file.name}`);
            await uploadBytes(storageRef, file); const url = await getDownloadURL(storageRef);
            await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'appointments', appointmentId), { receiptUrl: url, receiptDate: new Date().toISOString() });
            addToast("Comprovante enviado!", "success");
        } catch (error) { console.error(error); addToast("Erro no envio.", "error"); }
        setUploadingReceipt(null);
    };

    // Componente DashboardCard
    const DashboardCard = ({ title, subtitle, icon: Icon, colorClass, onClick, notificationCount }) => (
        <button onClick={onClick} className={`relative overflow-hidden rounded-2xl p-6 text-white shadow-lg transition-transform hover:scale-[1.02] active:scale-95 text-left h-40 flex flex-col justify-between ${colorClass}`}>
            <div className="absolute -right-4 -bottom-4 opacity-20"><Icon size={100} /></div>
            <div className="flex justify-between items-start w-full relative z-10">
                <div className="bg-white/20 p-2 rounded-full w-fit"><Icon size={24} /></div>
                {notificationCount > 0 && <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-sm border border-white/20">{notificationCount}</span>}
            </div>
            <div className="relative z-10"><h3 className="text-xl font-bold">{title}</h3><p className="text-sm opacity-90">{subtitle}</p></div>
        </button>
    );

    const handleLogout = async () => { await signOut(getAuth()); window.location.reload(); };

    return (
        <div className="min-h-screen bg-slate-50 pb-24 md:pb-0 font-sans">
            {/* HEADER COMPLETO */}
            <header className="bg-white p-6 shadow-sm mb-6">
                <div className="max-w-5xl mx-auto flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-xl relative">
                            {patientData.name.charAt(0)}
                            <div className="absolute -bottom-1 -right-1 bg-yellow-400 text-yellow-900 text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-white flex items-center gap-0.5">
                                <Star size={8} fill="currentColor" /> {patientData.points || 0}
                            </div>
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-800">Olá, {patientData.guardianName?.split(' ')[0]}!</h1>
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-400 font-medium">Responsável por {patientData.name.split(' ')[0]}</span>
                                {myPatients && myPatients.length > 1 && (<button onClick={() => setSelPat(null)} className="flex items-center gap-1 text-[10px] font-bold text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full hover:bg-teal-100 transition-colors"><RefreshCw size={10} /> Trocar</button>)}
                            </div>
                        </div>
                    </div>
                    {/* BOTÃO DE PERFIL */}
                    <button onClick={() => setView('profile')} className="p-2 text-gray-400 hover:bg-gray-100 rounded-full transition-colors"><UserCog size={24} /></button>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-6">
                
                {/* DASHBOARD GRID */}
                {view === 'dashboard' && (
                    <div className="animate-fade-in">
                        <h2 className="text-lg font-bold text-slate-700 mb-4">O que vamos fazer hoje?</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
                            {access.agenda && <DashboardCard title="Agenda" subtitle="Próximas sessões" icon={Calendar} colorClass="bg-gradient-to-br from-teal-400 to-teal-600" notificationCount={futureApps.length} onClick={() => setView('home')}/>}
                            {access.activities && <DashboardCard title="Fale com a Equipe" subtitle="Chat & Tarefas" icon={MessageCircle} colorClass="bg-gradient-to-br from-orange-400 to-orange-600" notificationCount={myInteractions.filter(i => i.status === 'pending' && i.sender !== 'guardian').length} onClick={() => setView('activities')}/>}
                            {access.mood && <DashboardCard title="Diário" subtitle="Como estou?" icon={Smile} colorClass="bg-gradient-to-br from-blue-400 to-blue-600" onClick={() => setView('mood')}/>}
                            {access.docs && <DashboardCard title="Envios" subtitle="Laudos/Exames" icon={Upload} colorClass="bg-gradient-to-br from-purple-400 to-purple-600" onClick={() => setView('docs')}/>}
                            {access.finance && <DashboardCard title="Financeiro" subtitle="Pagamentos" icon={Wallet} colorClass="bg-gradient-to-br from-slate-600 to-slate-800" notificationCount={financialApps.filter(a => a.status === 'realizado' && a.invoiceStatus !== 'billed').length} onClick={() => setView('finance')}/>}
                            {access.store && <DashboardCard title="Loja" subtitle="Trocar estrelas" icon={Gift} colorClass="bg-gradient-to-br from-pink-400 to-pink-600" onClick={() => setView('store')} />}
                            {access.meds && <DashboardCard title="Medicação" subtitle="Controle diário" icon={Pill} colorClass="bg-gradient-to-br from-red-400 to-red-600" onClick={() => setView('meds')} />}
                            {access.routine && <DashboardCard title="Rotina" subtitle="Cronograma" icon={Sun} colorClass="bg-gradient-to-br from-orange-400 to-yellow-500" onClick={() => setView('routine')} />}
                            {access.school && <DashboardCard title="Escola" subtitle="Relatório" icon={GraduationCap} colorClass="bg-gradient-to-br from-indigo-500 to-purple-600" onClick={() => setView('school')} />}
                            {access.history && <DashboardCard title="Evolução" subtitle="Histórico clínico" icon={Activity} colorClass="bg-gradient-to-br from-emerald-400 to-emerald-600" onClick={() => setView('history')}/>}
                        </div>
                    </div>
                )}

                {/* --- CONTEÚDO DAS ABAS --- */}
                {view !== 'dashboard' && (
                    <div className="animate-fade-in">
                        <button onClick={() => { setView('dashboard'); setActiveChat(null); }} className="mb-6 flex items-center gap-2 text-gray-500 font-bold hover:text-teal-600 transition-colors">
                            <ArrowLeft size={20} /> Voltar ao Início
                        </button>

                        {/* VIEW: CHAT MULTI-PROFISSIONAL */}
                        {view === 'activities' && (
                            <div className="bg-white rounded-xl shadow-xl overflow-hidden border border-slate-200 h-[600px] flex flex-col md:flex-row">
                                {/* Lista de Conversas */}
                                <div className={`flex flex-col w-full md:w-1/3 border-r border-slate-200 bg-white ${activeChat ? 'hidden md:flex' : 'flex'}`}>
                                    <div className="p-4 bg-slate-50 border-b flex justify-between items-center">
                                        <h3 className="font-bold text-slate-700 text-lg">Conversas</h3>
                                        <button onClick={() => setIsNewChatModal(true)} className="p-2 bg-teal-100 text-teal-700 rounded-full hover:bg-teal-200"><Plus size={20}/></button>
                                    </div>
                                    <div className="flex-1 overflow-y-auto">
                                        {sortedConversations.length === 0 ? <p className="p-6 text-center text-gray-400 text-sm">Clique no + para iniciar.</p> : sortedConversations.map(chat => (
                                            <div key={chat.id} onClick={() => setActiveChat(chat)} className={`p-4 border-b hover:bg-slate-50 cursor-pointer flex items-center gap-3 transition-colors ${activeChat?.id === chat.id ? 'bg-teal-50' : ''}`}>
                                                <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-500 text-lg">{chat.name.charAt(0)}</div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex justify-between items-baseline"><h4 className="font-bold text-slate-800 truncate">{chat.name}</h4><span className="text-[10px] text-gray-400">{new Date(chat.lastMessage.date).toLocaleDateString('pt-BR')}</span></div>
                                                    <p className="text-xs text-gray-500 truncate">{chat.lastMessage.sender === 'guardian' ? 'Você: ' : ''}{chat.lastMessage.type === 'task' ? '⭐ Tarefa enviada' : chat.lastMessage.content}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                {/* Chat Ativo */}
                                {activeChat ? (
                                    <div className="flex flex-col flex-1 bg-[#e5ddd5] relative">
                                        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{backgroundImage: "url('https://www.transparenttextures.com/patterns/cubes.png')"}}></div>
                                        <div className="bg-slate-100 p-3 flex items-center gap-3 border-b z-20 shadow-sm">
                                            <button onClick={() => setActiveChat(null)} className="md:hidden p-2 text-slate-600"><ChevronLeft/></button>
                                            <div className="w-10 h-10 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold">{activeChat.name.charAt(0)}</div>
                                            <div><h4 className="font-bold text-slate-800">{activeChat.name}</h4><p className="text-xs text-slate-500">{activeChat.role}</p></div>
                                        </div>
                                        <div className="flex-1 overflow-y-auto p-4 space-y-3 relative z-10 flex flex-col-reverse">
                                            {[...myInteractions].filter(i => (i.professionalId || 'admin') === activeChat.id).sort((a,b) => new Date(b.date) - new Date(a.date)).map(item => {
                                                const isMe = item.sender === 'guardian';
                                                return (
                                                    <div key={item.id} className={`flex flex-col max-w-[85%] ${isMe ? 'self-end items-end' : 'self-start items-start'}`}>
                                                        <div className={`relative p-3 rounded-lg shadow-sm text-sm ${isMe ? 'bg-[#d9fdd3] rounded-tr-none' : 'bg-white rounded-tl-none'}`}>
                                                            {item.attachmentUrl && (<div className="mb-2">{item.attachmentType?.startsWith('image/') ? (<a href={item.attachmentUrl} target="_blank" rel="noreferrer"><img src={item.attachmentUrl} alt="Anexo" className="rounded-lg max-w-[200px] border border-black/10"/></a>) : (<a href={item.attachmentUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 bg-black/5 p-2 rounded text-blue-600 text-xs"><Paperclip size={14}/><span className="truncate max-w-[120px]">{item.attachmentName}</span></a>)}</div>)}
                                                            {item.type === 'task' && (<div className="bg-orange-50 border border-orange-100 rounded p-2 mb-2"><div className="flex items-center gap-2 mb-1"><Star size={12} className="text-orange-500 fill-orange-500"/><span className="font-bold text-orange-700 text-[10px] uppercase">Tarefa</span></div>{item.sender !== 'guardian' && (<button onClick={()=>markTaskDone(item.id, item.status)} className={`w-full mt-1 flex items-center justify-center gap-2 py-1.5 rounded text-xs font-bold transition-all ${item.status === 'completed' ? 'bg-green-500 text-white shadow-sm' : 'bg-white border border-slate-300 text-slate-600'}`}>{item.status === 'completed' ? <><CheckCircle size={12}/> Feito (+1 ⭐)</> : '⬜ Marcar como Feito'}</button>)}</div>)}
                                                            <p className="text-slate-800 whitespace-pre-wrap leading-relaxed">{item.content}</p>
                                                            <div className="flex items-center justify-end gap-1 mt-1 opacity-60"><span className="text-[10px]">{new Date(item.date).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}</span>{isMe && <CheckCircle size={10} className="text-blue-500"/>}</div>
                                                        </div>
                                                        {isMe && <button onClick={()=>handleDeleteInteraction(item.id)} className="text-[10px] text-gray-300 hover:text-red-400 px-1 mt-1">Apagar</button>}
                                                    </div>
                                                )
                                            })}
                                        </div>
                                        <div className="bg-gray-100 p-3 relative z-20">
                                            {uploadingReceipt && <div className="absolute -top-10 left-4 bg-teal-600 text-white text-xs px-3 py-1 rounded-full animate-bounce shadow-lg">Enviando... 🚀</div>}
                                            <form onSubmit={async (e) => { e.preventDefault(); const text = e.target.reply.value; const file = e.target.fileInput.files[0]; if(!text && !file) return; setUploadingReceipt(true); let attUrl=null,attName=null,attType=null; if(file){const sRef=ref(storage,`chat_attachments/${patientData.id}/${Date.now()}_${file.name}`); await uploadBytes(sRef,file); attUrl=await getDownloadURL(sRef); attName=file.name; attType=file.type;} await addDoc(collection(db,'artifacts',appId,'public','data','interactions'),{patientId:patientData.id, professionalId:activeChat.id, professionalName:activeChat.name, type:'message', content:text, attachmentUrl:attUrl, attachmentName:attName, attachmentType:attType, date:new Date().toISOString(), status:'sent', sender:'guardian'}); e.target.reset(); setUploadingReceipt(false); }} className="flex items-end gap-2">
                                                <div className="flex-1 bg-white rounded-2xl flex items-center border border-gray-300 shadow-sm focus-within:border-teal-500 transition-all relative"><textarea name="reply" rows="1" className="w-full p-3 pl-10 resize-none outline-none text-sm max-h-32 rounded-2xl" placeholder="Mensagem..." onInput={(e)=>{e.target.style.height='auto'; e.target.style.height=e.target.scrollHeight+'px'}}></textarea><label className="absolute bottom-2 left-2 cursor-pointer text-gray-400 hover:text-teal-600 p-1"><Paperclip size={20}/><input type="file" name="fileInput" className="hidden" onChange={(e)=>{if(e.target.files[0]) addToast(`Anexo: ${e.target.files[0].name}`, "info")}}/></label></div><button disabled={uploadingReceipt} className="bg-teal-600 hover:bg-teal-700 text-white p-3 rounded-full shadow-md transition-transform active:scale-95 flex items-center justify-center">{uploadingReceipt ? <RefreshCw size={20} className="animate-spin"/> : <Send size={20} className="ml-0.5"/>}</button>
                                            </form>
                                        </div>
                                    </div>
                                ) : <div className="hidden md:flex flex-1 flex-col items-center justify-center bg-slate-50 text-gray-400"><div className="bg-white p-6 rounded-full shadow-sm mb-4"><MessageCircle size={48} className="text-teal-100"/></div><p>Selecione uma conversa para começar.</p></div>}
                            </div>
                        )}

                        {/* Modal Nova Conversa */}
                        {isNewChatModal && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={() => setIsNewChatModal(false)}><div className="bg-white rounded-xl w-full max-w-sm overflow-hidden shadow-2xl animate-fade-in-up" onClick={e => e.stopPropagation()}><div className="p-4 border-b bg-slate-50 font-bold text-slate-700">Nova Conversa</div><div className="max-h-[300px] overflow-y-auto"><button onClick={() => { setActiveChat({ id: 'admin', name: 'Secretaria / Admin', role: 'Atendimento Geral' }); setIsNewChatModal(false); }} className="w-full p-4 hover:bg-slate-50 flex items-center gap-3 text-left border-b"><div className="w-10 h-10 rounded-full bg-slate-800 text-white flex items-center justify-center"><Building2 size={20}/></div><div><p className="font-bold text-slate-800">Secretaria / Admin</p><p className="text-xs text-gray-500">Dúvidas gerais, financeiro</p></div></button>{professionals && professionals.map(prof => (<button key={prof.id} onClick={() => { setActiveChat({ id: prof.id, name: prof.name, role: prof.category }); setIsNewChatModal(false); }} className="w-full p-4 hover:bg-slate-50 flex items-center gap-3 text-left border-b last:border-0"><div className="w-10 h-10 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold">{prof.name.charAt(0)}</div><div><p className="font-bold text-slate-800">{prof.name}</p><p className="text-xs text-gray-500">{prof.category || 'Profissional'}</p></div></button>))}</div><button onClick={() => setIsNewChatModal(false)} className="w-full p-3 text-center text-red-500 font-bold hover:bg-red-50 text-sm">Cancelar</button></div></div>)}

                        {/* VIEW: AGENDA */}
                        {view === 'home' && (
                            <div className="space-y-6">
                                {futureApps.length > 0 ? (
                                    <div className="bg-teal-600 rounded-2xl p-6 text-white shadow-md relative overflow-hidden"><div className="absolute right-0 top-0 p-4 opacity-10"><Clock size={100}/></div><p className="text-teal-100 text-xs font-bold uppercase mb-1">Próxima Sessão</p><h2 className="text-3xl font-bold mb-1">{new Date(futureApps[0].date+'T12:00:00').toLocaleDateString('pt-BR', {day:'numeric', month:'long'})}</h2><p className="text-lg font-medium opacity-90 flex items-center gap-2"><Clock size={18}/> {futureApps[0].time}</p></div>
                                ) : <div className="p-8 text-center bg-white rounded-xl border border-dashed text-gray-400">Sem agendamentos futuros.</div>}
                                {futureApps.length > 1 && (<div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden"><div className="p-4 bg-slate-50 border-b border-slate-100 font-bold text-slate-700 text-sm flex items-center gap-2"><Calendar size={16}/> Próximos Agendamentos</div><div className="divide-y divide-slate-100">{futureApps.slice(1, 6).map(app => (<div key={app.id} className="p-4 flex justify-between items-center hover:bg-slate-50 transition-colors"><div><p className="font-bold text-slate-700">{new Date(app.date).toLocaleDateString('pt-BR')}</p><p className="text-xs text-gray-500">{app.time}</p></div><span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-1 rounded font-bold uppercase">Agendado</span></div>))}</div></div>)}
                                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"><h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2"><Plus size={18} className="text-teal-600"/> Pedir Novo Horário</h3><form onSubmit={handleRequestSchedule} className="flex flex-col gap-3"><div className="flex gap-2"><input type="date" required className="input-field flex-1" value={requestDate} onChange={e=>setRequestDate(e.target.value)} min={new Date().toISOString().split('T')[0]} /><input type="time" required className="input-field w-24" value={requestTime} onChange={e=>setRequestTime(e.target.value)} /></div><input placeholder="Obs: (Ex: Reposição)" className="input-field" value={requestObs} onChange={e=>setRequestObs(e.target.value)}/><button className="btn-primary w-full justify-center">Enviar Solicitação</button></form></div>
                            </div>
                        )}

                        {/* VIEW: FINANCEIRO */}
                        {view === 'finance' && (
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4"><div className="bg-white p-6 rounded-2xl border-l-4 border-orange-500 shadow-sm flex flex-col justify-between"><p className="text-xs text-gray-400 uppercase font-bold mb-2">Em Aberto</p><p className="text-3xl font-bold text-orange-500">{formatCurrency(totalDue)}</p></div><div className="bg-white p-6 rounded-2xl border-l-4 border-teal-500 shadow-sm flex flex-col justify-between"><p className="text-xs text-gray-400 uppercase font-bold mb-2">Pago / Emitido</p><p className="text-3xl font-bold text-teal-600">{formatCurrency(totalPaid)}</p></div></div>
                                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden"><div className="p-4 border-b bg-slate-50 font-bold text-slate-700">Extrato de Sessões</div><div className="divide-y divide-slate-100">{financialApps.length === 0 ? <p className="p-8 text-center text-gray-400">Nenhum registro.</p> : financialApps.reverse().map(app => { const isSettled = app.status === 'faturado' || app.invoiceStatus === 'billed'; return (<div key={app.id} className="p-4 flex justify-between items-center hover:bg-slate-50 transition-colors"><div><p className="font-bold text-slate-800">{new Date(app.date).toLocaleDateString('pt-BR')}</p><p className="text-xs text-gray-500">Sessão Terapêutica</p></div><div className="text-right"><p className="font-bold text-slate-800">{formatCurrency(app.value)}</p><p className={`text-[10px] font-bold uppercase ${isSettled ? 'text-teal-600' : 'text-orange-500'}`}>{isSettled ? (app.invoiceStatus === 'billed' ? 'Nota Emitida' : 'Pago') : 'Pendente'}</p>{!isSettled && (<label className="cursor-pointer text-[10px] text-blue-600 hover:underline flex items-center justify-end gap-1 mt-1">{uploadingReceipt === app.id ? 'Enviando...' : <><Upload size={10}/> Anexar PIX</>}<input type="file" className="hidden" accept="image/*" onChange={(e)=>handleReceiptUpload(e, app.id)} /></label>)}{app.receiptUrl && <a href={app.receiptUrl} target="_blank" rel="noreferrer" className="text-[10px] text-blue-500 underline block mt-1">Ver Comprovante</a>}</div></div>); })}</div></div>
                            </div>
                        )}

                        {/* VIEW: EVOLUÇÃO */}
                        {view === 'history' && (
                            <div className="space-y-4">
                                <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 text-sm text-emerald-800 flex gap-2 items-center"><Activity size={20} /><p>Histórico de evolução clínica e observações.</p></div>
                                {myEvolutions.length === 0 ? (<div className="text-center py-12 text-gray-400 bg-white rounded-xl border border-dashed"><Activity size={48} className="mx-auto mb-2 opacity-20"/><p>Nenhuma evolução registrada.</p></div>) : (<div className="space-y-4">{myEvolutions.map(evo => (<div key={evo.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"><div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-50"><span className="font-bold text-teal-700 flex items-center gap-2"><Calendar size={16}/> {new Date(evo.date).toLocaleDateString('pt-BR')}</span><span className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-full uppercase font-bold tracking-wide">{evo.professional}</span></div><p className="text-gray-600 whitespace-pre-line leading-relaxed">{evo.content}</p></div>))}</div>)}
                            </div>
                        )}

                        {/* VIEW: DIÁRIO */}
                        {view === 'mood' && (<div className="space-y-6"><div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 text-center"><h3 className="font-bold text-slate-700 mb-6 text-lg">Como a criança está hoje?</h3><div className="flex justify-center gap-6"><button onClick={()=>handleSaveMood('happy')} className="flex flex-col items-center gap-2 group"><div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center border-2 border-green-100 group-hover:bg-green-100 group-hover:scale-110 transition-all shadow-sm"><Smile size={40} className="text-green-500"/></div><span className="text-sm font-bold text-gray-500">Bem</span></button><button onClick={()=>handleSaveMood('neutral')} className="flex flex-col items-center gap-2 group"><div className="w-16 h-16 bg-yellow-50 rounded-full flex items-center justify-center border-2 border-yellow-100 group-hover:bg-yellow-100 group-hover:scale-110 transition-all shadow-sm"><Meh size={40} className="text-yellow-500"/></div><span className="text-sm font-bold text-gray-500">Normal</span></button><button onClick={()=>handleSaveMood('sad')} className="flex flex-col items-center gap-2 group"><div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center border-2 border-blue-100 group-hover:bg-blue-100 group-hover:scale-110 transition-all shadow-sm"><Frown size={40} className="text-blue-500"/></div><span className="text-sm font-bold text-gray-500">Triste</span></button></div></div></div>)}

                        {/* VIEW: DOCS */}
                        {view === 'docs' && (<div className="space-y-6"><div className="bg-purple-50 p-4 rounded-xl border border-purple-100 text-sm text-purple-800 flex gap-2 items-center"><Upload size={20} /><p>Envie aqui laudos, exames ou documentos escolares.</p></div><div className="bg-white p-8 rounded-2xl border-2 border-dashed border-purple-200 text-center flex flex-col items-center justify-center gap-4 hover:bg-purple-50 transition-colors cursor-pointer relative group"><div className="bg-purple-100 p-4 rounded-full text-purple-600 group-hover:scale-110 transition-transform"><Upload size={32}/></div><div><h3 className="font-bold text-slate-700">Toque para enviar arquivo</h3><p className="text-sm text-gray-400">PDF, Fotos ou Imagens</p></div><input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e)=>handleFileUpload(e, 'doc')}/></div><div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden"><div className="p-4 bg-slate-50 border-b font-bold text-slate-700 text-sm">Meus Envios</div><div className="divide-y divide-slate-100">{patientData.documents?.filter(d => d.type === 'doc').length > 0 ? (patientData.documents.filter(d => d.type === 'doc').reverse().map((doc, idx) => (<div key={idx} className="p-4 flex justify-between items-center"><div className="flex items-center gap-3 overflow-hidden"><div className="bg-purple-100 p-2 rounded text-purple-600"><FileIcon size={18}/></div><div className="truncate"><p className="text-sm font-bold text-slate-700 truncate w-24 md:w-auto">{doc.name}</p><p className="text-xs text-gray-400">{new Date(doc.date).toLocaleDateString('pt-BR')}</p></div></div><div className="flex gap-2"><a href={doc.url} target="_blank" rel="noreferrer" className="text-purple-600 bg-purple-50 p-2 rounded hover:bg-purple-100"><Download size={18}/></a><button onClick={()=>handleDeleteFile(doc)} className="text-red-500 bg-red-50 p-2 rounded hover:bg-red-100"><Trash2 size={18}/></button></div></div>))) : (<p className="p-6 text-center text-gray-400 text-sm">Nenhum arquivo enviado ainda.</p>)}</div></div></div>)}

                        {/* VIEW: STORE */}
                        {view === 'store' && (<div className="space-y-6"><div className="bg-pink-50 p-6 rounded-2xl border border-pink-100 text-center"><h3 className="text-pink-800 font-bold uppercase text-xs mb-2">Saldo Atual</h3><div className="flex items-center justify-center gap-2 text-4xl font-black text-pink-600"><Star fill="currentColor" size={32} className="text-yellow-400"/> {patientData.points || 0}</div></div><div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"><h4 className="font-bold text-slate-700 mb-4">Adicionar Recompensa</h4><form onSubmit={handleAddReward} className="flex flex-col md:flex-row gap-3 items-end"><div className="w-full md:flex-1"><label className="label-text">Nome do Prêmio</label><input name="title" placeholder="Ex: Noite da Pizza" className="input-field w-full" required/></div><div className="w-full md:w-32"><label className="label-text">Custo (⭐)</label><input name="cost" type="number" placeholder="10" className="input-field w-full" required/></div><button className="btn-primary bg-pink-500 border-pink-500 hover:bg-pink-600 w-full md:w-auto flex justify-center items-center h-[42px]"><Plus/></button></form></div><div className="space-y-3">{patientData.rewards?.map(r => (<div key={r.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center"><div><p className="font-bold text-slate-800">{r.title}</p><p className="text-xs text-yellow-600 font-bold flex items-center gap-1"><Star size={12} fill="currentColor"/> {r.cost} estrelas</p></div><div className="flex gap-2"><button onClick={()=>handleDeleteReward(r.id)} className="p-2 text-gray-300 hover:text-red-500"><Trash2 size={18}/></button><button onClick={()=>handleRedeemReward(r)} disabled={(patientData.points||0) < r.cost} className={`px-4 py-2 rounded-lg font-bold text-sm ${ (patientData.points||0) >= r.cost ? 'bg-pink-500 text-white hover:bg-pink-600' : 'bg-gray-200 text-gray-400'}`}>Resgatar</button></div></div>))}</div><div className="pt-6 border-t border-slate-200"><h4 className="font-bold text-slate-600 text-sm mb-3 flex items-center gap-2"><History size={16}/> Últimos Resgates (Toque para cancelar)</h4><div className="space-y-2">{myInteractions.filter(i => i.type === 'redemption').slice(0, 5).map(i => (<div key={i.id} className="flex justify-between items-center text-xs bg-slate-50 p-3 rounded-lg border border-slate-100"><div className="flex flex-col"><span className="font-bold text-slate-700">{i.content}</span><span className="text-gray-400">{new Date(i.date).toLocaleDateString('pt-BR')} • Custo: {i.rewardCost || '?'} ⭐</span></div><button onClick={()=>handleRefundRedemption(i)} className="text-red-500 hover:text-red-700 font-bold bg-white border border-red-100 px-2 py-1 rounded shadow-sm hover:bg-red-50">Estornar</button></div>))}</div></div></div>)}

                        {/* VIEW: MEDS */}
                        {view === 'meds' && (<div className="space-y-6"><div className="bg-amber-50 p-4 rounded-xl border border-amber-200 flex gap-3 items-start"><div className="bg-amber-100 p-1.5 rounded-full text-amber-600 shrink-0"><Lock size={16}/></div><div><h4 className="text-sm font-bold text-amber-800">Controle Pessoal & Privado</h4><p className="text-xs text-amber-700 mt-1">Lista de uso pessoal para auxiliar a rotina.</p></div></div><div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"><h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><Plus size={18}/> Cadastrar Uso Contínuo</h4><form onSubmit={handleAddMed} className="flex flex-col gap-3"><div className="w-full"><label className="label-text">Nome do Medicamento</label><input name="name" placeholder="Ex: Ritalina 10mg" className="input-field w-full" required/></div><div className="flex gap-3"><div className="flex-1"><label className="label-text">Frequência</label><select name="frequency" className="input-field w-full"><option value="Diário">Diário</option><option value="Seg/Qua/Sex">Seg/Qua/Sex</option><option value="12/12h">12 em 12 horas</option><option value="8/8h">8 em 8 horas</option><option value="Se Necessário">Se Necessário (SOS)</option></select></div><div className="w-32"><label className="label-text">Horário</label><input name="time" type="time" className="input-field w-full" required/></div></div><button className="btn-primary bg-red-500 border-red-500 hover:bg-red-600 w-full mt-2">Salvar na Rotina</button></form></div><div className="space-y-3"><h4 className="font-bold text-slate-700 ml-1 flex items-center gap-2"><Calendar size={16} className="text-gray-400"/> Checklist de Hoje</h4>{patientData.medications?.sort((a,b)=>a.time.localeCompare(b.time)).map(m => { const today = new Date().toISOString().split('T')[0]; const isTaken = interactions.some(i => i.type === 'med_taken' && i.content === m.id.toString() && i.date.startsWith(today)); return (<div key={m.id} className={`p-4 rounded-xl border flex justify-between items-center transition-all ${isTaken ? 'bg-green-50 border-green-200 opacity-70' : 'bg-white border-slate-200'}`}><div className="flex items-center gap-4"><div className="flex flex-col items-center gap-1 min-w-[50px]"><span className="bg-slate-100 px-2 py-1 rounded text-slate-600 font-bold text-sm">{m.time}</span></div><div><p className={`font-bold ${isTaken ? 'text-green-800 line-through' : 'text-slate-800'}`}>{m.name}</p><p className="text-[10px] uppercase font-bold text-gray-400 flex items-center gap-1"><RefreshCw size={10}/> {m.frequency || 'Diário'}</p>{isTaken && <p className="text-[10px] text-green-600 font-bold mt-1">Concluído hoje</p>}</div></div><div className="flex gap-2">{!isTaken && (<button onClick={()=>handleCheckMed(m)} className="p-3 bg-green-100 text-green-600 rounded-full hover:bg-green-200 hover:scale-110 transition-transform"><CheckCircle size={20}/></button>)}<button onClick={()=>handleDeleteMed(m.id)} className="p-3 text-gray-300 hover:text-red-500 rounded-full hover:bg-red-50 transition-colors"><Trash2 size={18}/></button></div></div>); })}</div></div>)}

                        {/* VIEW: ROUTINE */}
                        {view === 'routine' && (<div className="space-y-6"><div className="bg-orange-100 p-4 rounded-3xl border-4 border-orange-200 flex gap-4 items-center shadow-sm"><div className="bg-white p-3 rounded-full text-orange-500 shadow-md"><Sun size={32} strokeWidth={3}/></div><div><h4 className="text-xl font-black text-orange-800 tracking-tight">Minha Rotina</h4><p className="text-sm text-orange-700 font-medium">Vamos completar o dia!</p></div></div><div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100"><p className="text-xs font-bold text-slate-400 uppercase mb-2">Adicionar Atividade</p><form onSubmit={handleAddRoutineItem} className="flex flex-col md:flex-row gap-3"><div className="flex-1"><input name="title" placeholder="Ex: Café da Manhã" className="input-field w-full" required/></div><div className="flex gap-2 w-full md:w-auto shrink-0"><input name="time" type="time" className="input-field w-24 text-center px-1" required/><select name="icon" className="input-field w-full md:w-36"><option value="morning">☀️ Dia</option><option value="school">🎓 Escola</option><option value="food">🍎 Comer</option><option value="play">🎮 Brincar</option><option value="night">🌙 Noite</option></select><button className="btn-primary bg-orange-500 border-orange-500 hover:bg-orange-600 w-14 flex justify-center items-center rounded-lg shadow-md shrink-0"><Plus size={20}/></button></div></form></div><div className="space-y-4 relative pl-4 md:pl-0"><div className="absolute left-8 top-4 bottom-4 w-1 bg-slate-200 border-l-2 border-dashed border-slate-300 md:left-1/2 md:-ml-0.5"></div>{patientData.routine?.sort((a,b) => a.time.localeCompare(b.time)).map((r, i) => (<div key={r.id} className={`relative flex items-center gap-4 md:gap-0 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}><div className="hidden md:block w-1/2 px-8 text-right font-black text-slate-300 text-xl">{i % 2 === 0 ? r.time : ''}</div><div className="relative z-10 flex-shrink-0 w-16 h-16 rounded-full border-4 border-white shadow-lg flex items-center justify-center text-3xl bg-gradient-to-br from-indigo-400 to-purple-500 text-white">{r.icon === 'morning' && '☀️'}{r.icon === 'school' && '🎓'}{r.icon === 'food' && '🍎'}{r.icon === 'play' && '🧸'}{r.icon === 'night' && '🌙'}</div><div className="flex-1 md:w-1/2 md:px-8"><div className="bg-white p-4 rounded-2xl border-b-4 border-slate-200 shadow-sm relative group hover:-translate-y-1 transition-transform"><span className="md:hidden absolute top-2 right-2 text-xs font-black text-slate-200">{r.time}</span><h4 className="font-bold text-slate-700 text-lg">{r.title}</h4><button onClick={()=>handleDeleteRoutine(r.id)} className="absolute bottom-2 right-2 text-slate-200 hover:text-red-400 p-1"><Trash2 size={16}/></button></div></div><div className="hidden md:block w-1/2 px-8 text-left font-black text-slate-300 text-xl">{i % 2 !== 0 ? r.time : ''}</div></div>))}</div></div>)}

                        {/* VIEW: SCHOOL */}
                        {view === 'school' && (<div className="space-y-6"><div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100 text-center"><GraduationCap size={48} className="text-indigo-600 mx-auto mb-3"/><h4 className="text-xl font-bold text-indigo-900">Relatório Escolar</h4><p className="text-sm text-indigo-700 max-w-md mx-auto mt-2">Orientações elaboradas pela equipe terapêutica para auxiliar a inclusão escolar.</p></div>{patientData.schoolProfile ? (<div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100 space-y-6"><button className="btn-primary w-full py-4 text-lg flex justify-center items-center gap-2 shadow-indigo-200 shadow-lg bg-indigo-600 hover:bg-indigo-700 border-indigo-600 mt-6"><Printer size={20}/> Baixar PDF para Escola</button></div>) : (<div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-slate-200"><p className="text-slate-400 mb-2">O relatório ainda não foi preenchido.</p><span className="text-xs text-indigo-400 bg-indigo-50 px-2 py-1 rounded">Aguarde a equipe terapêutica</span></div>)}</div>)}

                        {/* VIEW: PERFIL (EDITAR DADOS + LOGOUT) */}
                        {view === 'profile' && (
                           <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100">
                                <h3 className="font-bold text-xl text-slate-800 mb-6 pb-2 border-b border-gray-100 flex items-center gap-2"><UserCog className="text-teal-600"/> Meus Dados</h3>
                                <form onSubmit={handleUpdateProfile} className="space-y-6">
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100"><p className="text-xs font-bold text-slate-400 uppercase mb-3">Dados da Criança</p><div className="grid grid-cols-1 md:grid-cols-2 gap-4"><div><label className="label-text">Nome</label><input name="name" defaultValue={patientData.name} className="input-field"/></div><div><label className="label-text">Nascimento</label><input type="date" name="birthDate" defaultValue={patientData.birthDate} className="input-field"/></div></div></div>
                                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100"><p className="text-xs font-bold text-slate-400 uppercase mb-3">Responsável</p><div className="grid grid-cols-1 md:grid-cols-2 gap-4"><div><label className="label-text">Nome</label><input name="guardianName" defaultValue={patientData.guardianName} className="input-field"/></div><div><label className="label-text">WhatsApp</label><input name="phone" defaultValue={patientData.phone} className="input-field"/></div></div></div>
                                    <div className="flex gap-3 pt-2"><button className="btn-primary flex-1 shadow-lg hover:shadow-xl transition-all">Salvar Alterações</button></div>
                                </form>
                                <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                                    <button onClick={handleLogout} className="text-red-500 hover:text-red-700 font-bold border border-red-200 px-6 py-2 rounded-full hover:bg-red-50 transition-colors">Sair da Conta</button>
                                </div>
                           </div>
                        )}
                    </div>
                )}
            </main>

            {/* BOTÃO FLUTUANTE DE SAIR (BACKUP) */}
            <button onClick={handleLogout} className="fixed bottom-6 right-6 bg-slate-800 text-white p-4 rounded-full shadow-xl z-50 hover:bg-slate-700 active:scale-95 transition-all"><LogOut size={20}/></button>
        </div>
    )
};


// --- Utils ---
const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(val) || 0);
const formatDate = (dateStr) => {
  if (!dateStr || typeof dateStr !== 'string') return '';
  try {
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}/${y}`;
  } catch (e) {
    return dateStr;
  }
};

const STATUS_COLORS = {
  agendado: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', label: 'Agendado' },
  confirmado: { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200', label: 'Confirmado' },
  realizado: { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200', label: 'Realizado' },
  cancelado: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', label: 'Cancelado' },
  falta: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', label: 'Faltou' }
};

// --- PDF Generator ---
const useExternalScripts = () => {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const load = async () => {
      if (window.jspdf && window.XLSX) { setLoaded(true); return; }
      const scripts = [
        "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
        "https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.31/jspdf.plugin.autotable.min.js",
        "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"
      ];
      for (const src of scripts) {
        if (!document.querySelector(`script[src="${src}"]`)) {
          const s = document.createElement('script'); s.src = src; s.async = false;
          document.body.appendChild(s);
        }
      }
      const interval = setInterval(() => {
        if (window.jspdf && window.XLSX) { setLoaded(true); clearInterval(interval); }
      }, 1000);
    };
    load();
  }, []);
  return loaded;
};

const generatePDF = (title, clinicData, logoBase64, contentCallback) => {
    if (!window.jspdf) { alert("Biblioteca PDF carregando..."); return; }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;

    // Header Background
    doc.setFillColor(240, 253, 250); 
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    // Logo Logic
    const textX = logoBase64 ? 50 : 14;
    if (logoBase64) {
        try {
            doc.addImage(logoBase64, 'PNG', 14, 5, 30, 30); 
        } catch (e) {
            console.warn("Erro ao renderizar logo", e);
        }
    }

    doc.setTextColor(13, 148, 136); 
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text(clinicData.name || "Clínica Catavento", textX, 15);
    
    doc.setFontSize(10);
    doc.setTextColor(80);
    doc.setFont("helvetica", "normal");
    const address = `${clinicData.address || ''} ${clinicData.neighborhood ? '- ' + clinicData.neighborhood : ''}`;
    doc.text(address, textX, 23);
    doc.text(`${clinicData.cityState || ''} | CNPJ: ${clinicData.cnpj || ''}`, textX, 28);
    doc.text(clinicData.contact || '', textX, 33);
    
    doc.setDrawColor(20, 184, 166);
    doc.line(0, 40, pageWidth, 40);

    // Title
    doc.setFontSize(16);
    doc.setTextColor(0);
    doc.text(title, 14, 52);

    contentCallback(doc, 60, pageWidth);
    doc.save(`${title.replace(/\s/g,'_')}.pdf`);
};



// --- TOAST COMPONENT ---
const ToastContainer = ({ toasts }) => {
    return (
        <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2">
            {toasts.map(t => (
                <div key={t.id} className={`px-4 py-3 rounded-lg shadow-lg text-white font-medium flex items-center gap-2 animate-fade-in-right ${t.type === 'error' ? 'bg-red-500' : 'bg-teal-600'}`}>
                    {t.type === 'error' ? <AlertCircle size={18}/> : <CheckCircle size={18}/>}
                    {t.msg}
                </div>
            ))}
        </div>
    );
};

// --- DASHBOARD (CORRIGIDO: FILTRO ESTRITO DE CHAT POR PROFISSIONAL) ---
const Dashboard = ({ appointments, userRole, linkedProfId, patients, professionals, services, evolutions, setEvoModal, addToast, db, appId, logAction, interactions, moodLogs }) => {
    
    // 1. ESTADOS
    const canToggleView = userRole === 'admin' && linkedProfId;
    const [viewScope, setViewScope] = useState(canToggleView ? 'personal' : (userRole === 'admin' ? 'global' : 'personal'));
    const [dashTab, setDashTab] = useState('overview'); 
    const [requests, setRequests] = useState([]); 
    
    // Filtros BI
    const [anStart, setAnStart] = useState(new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0]);
    const [anEnd, setAnEnd] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        if (!db) return;
        const q = query(collection(db, 'artifacts', appId, 'public', 'data', 'schedule_requests'), where('status', '==', 'pending'));
        const unsub = onSnapshot(q, (snap) => setRequests(snap.docs.map(d => ({id: d.id, ...d.data()}))));
        return unsub;
    }, [db, appId]);

    // 2. HELPERS
    const handleApproveRequest = async (req, profId) => {
        if (!profId) return alert("Selecione um profissional.");
        try {
            const batch = writeBatch(db);
            const newAppRef = doc(collection(db, 'artifacts', appId, 'public', 'data', 'appointments'));
            batch.set(newAppRef, { date: req.date, time: req.time, patientId: req.patientId, professionalId: profId, serviceId: services[0]?.id || '', status: 'agendado', value: 0, obs: req.obs || 'Via Portal' });
            batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'schedule_requests', req.id), { status: 'approved', appointmentId: newAppRef.id });
            await batch.commit();
            logAction('Agendamento', `Aprovou solicitação de ${req.patientName}`);
            addToast("Agendado!", "success");
        } catch (e) { addToast("Erro.", "error"); }
    };

    const handleRejectRequest = async (id) => {
        if(!window.confirm("Rejeitar?")) return;
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'schedule_requests', id), { status: 'rejected' });
        addToast("Rejeitado.");
    };

    const handleDeleteInteraction = async (id) => { 
        if(window.confirm("Arquivar?")) await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'interactions', id)); 
    };
    
    const quickWhatsApp = (app) => {
        const p = patients.find(pat => pat.id === app.patientId); if (!p?.phone) return;
        let phone = p.phone.replace(/\D/g, ''); if (phone.length <= 11) phone = '55' + phone;
        window.open(`https://wa.me/${phone}?text=Confirmando atendimento para ${p.name} amanhã às ${app.time}.`, '_blank');
    };

    const SimpleBarChart = ({ data, color }) => { const max = Math.max(...data.map(d => d.value), 1); return ( <div className="flex items-end gap-2 h-40 w-full pt-4"> {data.map((d, i) => ( <div key={i} className="flex-1 flex flex-col items-center group relative h-full justify-end"> <div className="w-full bg-slate-100 rounded-t-sm relative h-full flex items-end overflow-hidden"> <div className="w-full rounded-t-sm transition-all duration-500" style={{height: `${(d.value / max) * 100}%`, backgroundColor: color, minHeight: d.value > 0 ? '4px' : '0'}}></div> </div> <span className="text-[10px] text-gray-500 mt-1 font-bold uppercase">{d.shortLabel}</span> {d.value > 0 && <span className="absolute bottom-6 text-[9px] font-bold text-slate-600 bg-white px-1 rounded shadow-sm border opacity-0 group-hover:opacity-100">{d.shortValue}</span>} </div> ))} </div> ); };

    // 3. CÁLCULOS E DADOS
    
    // Lista Base de Agendamentos
    const relevantApps = appointments.filter(a => {
        if (userRole === 'professional') return a.professionalId === linkedProfId;
        if (viewScope === 'personal') return a.professionalId === linkedProfId;
        if (viewScope === 'global') return a.professionalId === linkedProfId || !a.professionalId; 
        return true; 
    });

    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    const todayApps = relevantApps.filter(a => a.date === todayStr && a.status !== 'cancelado');
    const pendingConfirmations = relevantApps.filter(a => a.date === tomorrowStr && a.status === 'agendado');
    const CUTOFF_DATE = '2025-12-01'; 
    const pendingEvosList = relevantApps.filter(a => {
        if (!['realizado','faturado'].includes(a.status)) return false;
        if (a.date < CUTOFF_DATE) return false;
        return !evolutions.some(e => e.patientId === a.patientId && e.date === a.date);
    }).sort((a,b) => a.date.localeCompare(b.date));

    const monthApps = relevantApps.filter(a => {
        const parts = a.date.split('-');
        return parseInt(parts[0]) === currentYear && (parseInt(parts[1]) - 1) === currentMonth;
    });
    
    const realizedVal = monthApps.filter(a => ['realizado','faturado'].includes(a.status)).reduce((acc, c) => acc + (Number(c.value)||0), 0);
    const pendingInvoiceVal = relevantApps.filter(a => ['realizado','faturado'].includes(a.status) && a.invoiceStatus !== 'billed').reduce((acc, c) => acc + (Number(c.value)||0), 0);
    const cancelCount = monthApps.filter(a => ['cancelado','falta'].includes(a.status)).length;
    const absenteeismRate = monthApps.length > 0 ? ((cancelCount / monthApps.length) * 100).toFixed(1) : 0;

    const chartData = [];
    for(let i = 5; i >= 0; i--) {
        let d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        let targetMonth = d.getMonth();
        let targetYear = d.getFullYear();
        const total = relevantApps.reduce((acc, app) => {
             if (!['realizado', 'faturado'].includes(app.status)) return acc;
             const [y, m] = app.date.split('-').map(Number);
             if (y === targetYear && (m - 1) === targetMonth) return acc + (Number(app.value) || 0);
             return acc;
        }, 0);
        const shortVal = total >= 1000 ? `${(total/1000).toFixed(1)}k` : total.toString();
        chartData.push({
            label: d.toLocaleDateString('pt-BR', {month:'long'}),
            shortLabel: d.toLocaleDateString('pt-BR', {month:'short'}).substring(0,3),
            value: total,
            shortValue: shortVal,
            displayValue: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(total)
        });
    }

    // --- CÁLCULO DE MENSAGENS (FILTRO DE CHAT POR PROFISSIONAL) ---
    const allRecentInteractions = interactions ? interactions.filter(i => {
        // 1. Se for ADMIN GLOBAL, vê tudo
        if (userRole === 'admin' && viewScope === 'global') return true;

        // 2. Se for ADMIN PESSOAL, vê mensagens da "Secretaria" ou "Admin"
        if (userRole === 'admin' && viewScope === 'personal') {
            return i.professionalId === 'admin' || !i.professionalId; // !i.profId pega legado
        }

        // 3. Se for PROFISSIONAL, vê ESTRITAMENTE o que tem o ID dele
        if (userRole === 'professional') {
            return i.professionalId === linkedProfId;
        }

        return false; 
    }).sort((a,b) => new Date(b.date) - new Date(a.date)) : [];

    // Notificação: Conta mensagens não lidas DA FAMÍLIA dentro do escopo filtrado acima
    const unreadMessagesCount = allRecentInteractions.filter(i => (i.sender === 'guardian' && i.status !== 'read') || (i.type === 'task' && i.status === 'completed')).length;

    const totalPending = requests.length + pendingConfirmations.length + pendingEvosList.length + unreadMessagesCount;

    // --- DADOS PARA O BI ---
    const analysisApps = relevantApps.filter(a => a.date >= anStart && a.date <= anEnd);
    const serviceStatsBI = services.map(s => ({name: s.name, count: analysisApps.filter(a => a.serviceId === s.id && ['realizado','faturado'].includes(a.status)).length})).sort((a,b)=>b.count-a.count).slice(0,5);
    const topPatients = [...patients].map(p => ({...p, count: analysisApps.filter(a => a.patientId === p.id && ['realizado','faturado'].includes(a.status)).length})).sort((a,b) => b.count - a.count).slice(0, 5);
    const topCancellers = [...patients].map(p => { const pApps = analysisApps.filter(a => a.patientId === p.id); return { ...p, total: pApps.length, cancels: pApps.filter(a => ['cancelado','falta'].includes(a.status)).length }; }).filter(p => p.cancels > 0).sort((a,b) => b.cancels - a.cancels).slice(0, 5);
    const churnRiskList = patients.filter(p => { if (!p.active) return false; const pApps = relevantApps.filter(a => a.patientId === p.id && ['realizado','faturado'].includes(a.status)); if (pApps.length === 0) return false; const lastAppDateStr = pApps.sort((a,b) => b.date.localeCompare(a.date))[0].date; return Math.ceil(Math.abs(today - new Date(lastAppDateStr)) / (1000 * 60 * 60 * 24)) > 45; });
    const serviceRevenue = services.map(s => ({name: s.name, value: monthApps.filter(a => a.serviceId === s.id && ['realizado','faturado'].includes(a.status)).reduce((acc, c) => acc + (Number(c.value)||0), 0)})).sort((a,b)=>b.value-a.value).slice(0,4);
    const profPerformance = professionals.map(p => ({name: p.name, count: monthApps.filter(a => a.professionalId === p.id && ['realizado','faturado'].includes(a.status)).length})).sort((a,b)=>b.count-a.count).slice(0,4);

    // 4. RENDERIZAÇÃO BI
    const renderAnalysis = () => (
        <div className="animate-fade-in space-y-6">
            <div className="flex flex-wrap items-end gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div><label className="label-text">De:</label><input type="date" value={anStart} onChange={e=>setAnStart(e.target.value)} className="input-field"/></div>
                <div><label className="label-text">Até:</label><input type="date" value={anEnd} onChange={e=>setAnEnd(e.target.value)} className="input-field"/></div>
                <div className="pb-2 text-xs text-gray-500 font-medium">Analisando <b>{analysisApps.length}</b> atendimentos</div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm"><h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><PieChart size={18} className="text-blue-500"/> Top Serviços (Qtd)</h4><div className="space-y-3">{serviceStatsBI.map((s,i) => (<div key={i}><div className="flex justify-between text-xs mb-1"><span className="font-bold text-slate-700">{s.name}</span><span>{s.count}</span></div><div className="w-full bg-slate-100 rounded-full h-1.5"><div className="bg-blue-500 h-1.5 rounded-full" style={{width: `${(s.count / Math.max(...serviceStatsBI.map(v=>v.count),1))*100}%`}}></div></div></div>))}</div></div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm"><h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><User size={18} className="text-teal-500"/> Top Pacientes (Assiduidade)</h4><div className="space-y-3">{topPatients.map((p,i) => (<div key={i} className="flex justify-between items-center text-xs border-b border-dashed border-slate-100 pb-1"><span className="font-bold text-slate-700 truncate w-32">{p.name}</span><span className="bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full font-bold">{p.count} presenças</span></div>))}</div></div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm"><h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><AlertTriangle size={18} className="text-red-500"/> Maiores Cancelamentos</h4><div className="space-y-3">{topCancellers.length === 0 ? <p className="text-gray-400 text-xs">Nenhum cancelamento no período.</p> : topCancellers.map((p,i) => (<div key={i} className="flex justify-between items-center text-xs"><span className="text-slate-700 font-medium">{p.name}</span><span className="text-red-600 font-bold">{p.cancels} faltas</span></div>))}</div></div>
            </div>
            {churnRiskList.length > 0 && (<div className="bg-orange-50 border border-orange-200 rounded-xl p-5"><h4 className="font-bold text-orange-800 mb-2 flex items-center gap-2"><AlertTriangle size={18}/> Risco de Abandono (Ausentes &gt; 45 dias)</h4><div className="flex flex-wrap gap-2">{churnRiskList.map(p => <span key={p.id} className="bg-white text-orange-700 border border-orange-200 px-3 py-1 rounded-full text-xs font-bold shadow-sm">{p.name}</span>)}</div></div>)}
        </div>
    );

    // 5. RENDERIZAÇÃO
    return (
        <div className="p-6 space-y-6 animate-fade-in pb-20">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                {canToggleView ? (
                    <div className="bg-white p-1 rounded-xl border border-slate-200 shadow-sm flex">
                        <button onClick={() => setViewScope('personal')} className={`px-4 py-2 text-sm font-bold rounded-lg transition-all flex items-center gap-2 ${viewScope === 'personal' ? 'bg-teal-600 text-white shadow' : 'text-gray-500 hover:bg-gray-50'}`}><User size={16}/> Minha Visão</button>
                        <button onClick={() => setViewScope('global')} className={`px-4 py-2 text-sm font-bold rounded-lg transition-all flex items-center gap-2 ${viewScope === 'global' ? 'bg-blue-600 text-white shadow' : 'text-gray-500 hover:bg-gray-50'}`}><Building2 size={16}/> Visão Global</button>
                    </div>
                ) : <h2 className="text-xl font-bold text-slate-800">{userRole === 'admin' ? 'Visão Geral da Clínica' : 'Meu Painel'}</h2>}
                
                <div className="flex flex-wrap gap-2 bg-white p-1 rounded-xl border border-slate-200 w-fit shadow-sm">
                    <button onClick={() => setDashTab('overview')} className={`px-4 py-2 text-sm font-bold flex items-center gap-2 rounded-lg transition-all ${dashTab === 'overview' ? 'bg-slate-100 text-slate-800 shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}><LayoutDashboard size={16}/> Resumo</button>
                    <button onClick={() => setDashTab('tasks')} className={`px-4 py-2 text-sm font-bold flex items-center gap-2 rounded-lg transition-all ${dashTab === 'tasks' ? 'bg-red-50 text-red-600 shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}>
                        <ClipboardList size={16}/> Pendências 
                        {totalPending > 0 && <span className="bg-red-500 text-white text-[10px] px-1.5 rounded-full animate-pulse">{totalPending}</span>}
                    </button>
                    <button onClick={() => setDashTab('analysis')} className={`px-4 py-2 text-sm font-bold flex items-center gap-2 rounded-lg transition-all ${dashTab === 'analysis' ? 'bg-blue-50 text-blue-700 shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}><BarChart3 size={16}/> BI</button>
                </div>
            </div>
            
            {dashTab === 'overview' && (
                <div className="animate-fade-in space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* CARD DE MENSAGENS */}
                        <div onClick={() => setDashTab('tasks')} className={`p-5 rounded-xl border shadow-sm cursor-pointer transition-transform hover:scale-[1.02] ${unreadMessagesCount > 0 ? 'bg-purple-600 text-white border-purple-700' : 'bg-white border-slate-200'}`}>
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className={`text-xs font-bold uppercase mb-1 ${unreadMessagesCount > 0 ? 'text-purple-200' : 'text-gray-500'}`}>Mural de Recados</p>
                                    <h4 className={`text-3xl font-bold ${unreadMessagesCount > 0 ? 'text-white' : 'text-slate-800'}`}>{unreadMessagesCount}</h4>
                                    <p className={`text-xs mt-1 ${unreadMessagesCount > 0 ? 'text-purple-100' : 'text-gray-400'}`}>
                                        {unreadMessagesCount > 0 ? 'Novas mensagens!' : 'Sem novas mensagens'}
                                    </p>
                                </div>
                                <div className={`p-2 rounded-lg ${unreadMessagesCount > 0 ? 'bg-purple-500' : 'bg-slate-100'}`}>
                                    <MessageCircle size={24} className={unreadMessagesCount > 0 ? 'text-white' : 'text-slate-400'} />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm"><p className="text-gray-500 text-xs font-bold uppercase mb-1">Agendados (Hoje)</p><h4 className="text-2xl xl:text-3xl font-bold text-slate-800">{todayApps.length}</h4></div>
                        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm"><p className="text-gray-500 text-xs font-bold uppercase mb-1">Faturamento (Mês)</p><h4 className="text-2xl xl:text-3xl font-bold text-teal-700">{formatCurrency(realizedVal)}</h4></div>
                        {viewScope === 'global' && <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm"><p className="text-gray-500 text-xs font-bold uppercase mb-1">Pendente Nota</p><h4 className="text-2xl xl:text-3xl font-bold text-orange-600">{formatCurrency(pendingInvoiceVal)}</h4></div>}
                    </div>
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm"><h4 className="font-bold text-slate-700 mb-6 flex items-center gap-2"><BarChart3 size={18} className="text-teal-600"/> {viewScope === 'global' ? 'Faturamento Semestral da Clínica' : 'Meu Faturamento Semestral'}</h4>{chartData.some(d => d.value > 0) ? <SimpleBarChart data={chartData} color="#0d9488" /> : <div className="h-40 flex items-center justify-center text-gray-400 bg-slate-50 rounded-lg text-sm">Sem dados financeiros no período.</div>}</div>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col"><h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><Clock size={18} className="text-blue-600"/> {viewScope === 'global' ? 'Agenda de Hoje' : 'Minha Agenda Hoje'}</h4><div className="flex-1 overflow-y-auto max-h-[300px] space-y-3 custom-scrollbar pr-2">{todayApps.length === 0 ? <p className="text-sm text-gray-400 italic text-center py-10">Agenda livre.</p> : todayApps.map(app => (<div key={app.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100"><div className="flex items-center gap-3"><span className="font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded text-xs">{app.time}</span><div><p className="text-sm font-bold text-slate-700 truncate w-32">{patients.find(p=>p.id===app.patientId)?.name.split(' ')[0]}</p><p className="text-[10px] text-gray-500">{professionals.find(p=>p.id===app.professionalId)?.name.split(' ')[0]}</p></div></div><div className={`w-2 h-2 rounded-full ${app.status==='realizado'?'bg-teal-500':app.status==='confirmado'?'bg-yellow-500':'bg-blue-300'}`}></div></div>))}</div></div>
                        {viewScope === 'global' && (<div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col"><h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><PieChart size={18} className="text-purple-600"/> Receita por Serviço</h4><div className="space-y-4 flex-1 overflow-y-auto max-h-[300px] custom-scrollbar pr-2">{serviceRevenue.length === 0 ? <p className="text-sm text-gray-400 italic text-center py-10">Sem dados.</p> : serviceRevenue.map((s, i) => (<div key={i}><div className="flex justify-between text-xs mb-1 font-medium"><span className="text-slate-700">{s.name}</span><span className="text-slate-500">{formatCurrency(s.value)}</span></div><div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden"><div className="bg-purple-500 h-full rounded-full" style={{width: `${(s.value / Math.max(...serviceRevenue.map(v=>v.value),1)) * 100}%`}}></div></div></div>))}</div></div>)}
                        {viewScope === 'global' && (<div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col"><h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2"><Award size={18} className="text-orange-500"/> Top Profissionais</h4><div className="space-y-4 flex-1 overflow-y-auto max-h-[300px] custom-scrollbar pr-2">{profPerformance.length === 0 ? <p className="text-sm text-gray-400 italic text-center py-10">Sem dados.</p> : profPerformance.map((p, i) => (<div key={i} className="flex items-center gap-3"><div className="w-6 h-6 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center text-xs font-bold">#{i+1}</div><div className="flex-1"><div className="flex justify-between text-xs mb-1"><span className="font-bold text-slate-700">{p.name}</span><span className="text-slate-500">{p.count} sessões</span></div><div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden"><div className="bg-orange-400 h-full rounded-full" style={{width: `${(p.count / Math.max(...profPerformance.map(v=>v.count),1)) * 100}%`}}></div></div></div></div>))}</div></div>)}
                    </div>
                </div>
            )}
            
            {dashTab === 'tasks' && (
                <div className="animate-fade-in space-y-6">
                    <div className="bg-white rounded-xl border border-purple-200 shadow-sm overflow-hidden">
                        <div className="bg-purple-50 p-4 border-b border-purple-200 flex justify-between items-center"><h3 className="font-bold text-purple-800 flex items-center gap-2"><MessageCircle size={20}/> 🔔 Mural: Recados e Mensagens</h3><span className="bg-white text-purple-600 px-3 py-1 rounded-full text-xs font-bold shadow-sm">{allRecentInteractions.length}</span></div>
                        
                        {allRecentInteractions.length === 0 ? <p className="p-6 text-center text-gray-400 text-sm">Nenhuma mensagem.</p> : (
                            <div className="max-h-[400px] overflow-y-auto divide-y divide-purple-50">
                                {allRecentInteractions.map(item => (
                                    <div key={item.id} className="p-4 hover:bg-purple-50/20 flex justify-between items-start">
                                        <div className="flex-1">
                                            <div className="flex justify-between mb-1">
                                                <p className="font-bold text-slate-800 text-sm flex items-center gap-2">
                                                    {patients.find(p=>p.id===item.patientId)?.name} 
                                                    {item.sender === 'guardian' ? (
                                                        <span className="bg-purple-100 text-purple-700 text-[10px] px-2 rounded border border-purple-200 font-bold">Da Família</span>
                                                    ) : (
                                                        <span className="bg-gray-100 text-gray-500 text-[10px] px-2 rounded border border-gray-200 flex items-center gap-1">Enviado por: {item.professionalName || 'Equipe'} <CheckCircle size={10}/></span>
                                                    )}
                                                </p>
                                                <span className="text-[10px] text-gray-400">{new Date(item.date).toLocaleString('pt-BR')}</span>
                                            </div>
                                            <p className="text-xs text-gray-600 italic border-l-2 border-purple-200 pl-2">
                                                {item.attachmentType?.startsWith('image/') ? '📷 [Foto Anexada]' : item.content}
                                            </p>
                                        </div>
                                        <button onClick={()=>handleDeleteInteraction(item.id)} className="text-gray-300 hover:text-red-500 p-2 ml-2"><Trash2 size={16}/></button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    
                    <div className="bg-white rounded-xl border border-blue-200 shadow-sm overflow-hidden"><div className="bg-blue-50 p-4 border-b border-blue-200 flex justify-between items-center"><h3 className="font-bold text-blue-800 flex items-center gap-2"><Mail size={20}/> Solicitações do Portal</h3><span className="bg-white text-blue-600 px-3 py-1 rounded-full text-xs font-bold shadow-sm">{requests.length}</span></div>{requests.length === 0 ? <p className="p-6 text-center text-gray-400 text-sm">Nenhuma solicitação.</p> : requests.map(req => (<div key={req.id} className="p-4 border-b last:border-0 flex flex-col md:flex-row justify-between items-center gap-4 hover:bg-blue-50/20"><div><p className="font-bold text-slate-800">{req.patientName}</p><p className="text-sm text-gray-600">Deseja: <b>{formatDate(req.date)}</b> às <b>{req.time}</b></p>{req.obs && <p className="text-xs text-gray-500 italic">"{req.obs}"</p>}</div><div className="flex items-center gap-2 w-full md:w-auto"><select id={`prof-${req.id}`} className="input-field text-xs py-1"><option value="">Profissional</option>{professionals.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select><button onClick={() => handleApproveRequest(req, document.getElementById(`prof-${req.id}`).value)} className="btn-primary bg-green-600 text-xs py-1 hover:bg-green-700">Aprovar</button><button onClick={() => handleRejectRequest(req.id)} className="btn-secondary text-red-500 text-xs py-1 border-red-200 hover:bg-red-50">Rejeitar</button></div></div>))}</div>
                    <div className="bg-white rounded-xl border border-orange-100 shadow-sm overflow-hidden"><div className="bg-orange-50 p-4 border-b border-orange-100 flex justify-between items-center"><h3 className="font-bold text-orange-800 flex items-center gap-2"><MessageCircle size={20}/> Confirmar para Amanhã</h3><span className="bg-white text-orange-600 px-3 py-1 rounded-full text-xs font-bold shadow-sm">{pendingConfirmations.length}</span></div>{pendingConfirmations.length === 0 ? <p className="p-6 text-center text-gray-400 text-sm">Nada para confirmar.</p> : pendingConfirmations.map(app => (<div key={app.id} className="p-4 border-b last:border-0 flex justify-between items-center hover:bg-orange-50/20"><div className="flex items-center gap-4"><div className="bg-orange-100 text-orange-700 font-bold p-2 rounded text-sm w-16 text-center">{app.time}</div><div><p className="font-bold text-slate-700">{patients.find(p=>p.id===app.patientId)?.name}</p></div></div><button onClick={()=>quickWhatsApp(app)} className="btn-secondary text-xs flex items-center gap-2 text-green-600 border-green-200 hover:bg-green-50"><MessageCircle size={14}/> Zap</button></div>))}</div>
                    <div className="bg-white rounded-xl border border-red-100 shadow-sm overflow-hidden"><div className="bg-red-50 p-4 border-b border-red-100 flex justify-between items-center"><h3 className="font-bold text-red-800 flex items-center gap-2"><FileSignature size={20}/> Prontuários Pendentes (Pós 01/12)</h3><span className="bg-white text-red-600 px-3 py-1 rounded-full text-xs font-bold shadow-sm">{pendingEvosList.length}</span></div>{pendingEvosList.length === 0 ? <p className="p-6 text-center text-gray-400 text-sm">Tudo em dia!</p> : (<div className="max-h-80 overflow-y-auto"><table className="w-full text-sm text-left"><thead className="bg-red-50/50 text-red-800 text-xs uppercase"><tr><th className="p-3">Data</th><th className="p-3">Paciente</th><th className="p-3">Profissional</th><th className="p-3 text-right">Ação</th></tr></thead><tbody className="divide-y divide-red-50">{pendingEvosList.map(app => (<tr key={app.id} className="hover:bg-red-50/20"><td className="p-3 text-gray-600">{formatDate(app.date)}</td><td className="p-3 font-bold text-slate-800">{patients.find(p=>p.id===app.patientId)?.name}</td><td className="p-3 text-gray-500 text-xs">{professionals.find(p=>p.id===app.professionalId)?.name}</td><td className="p-3 text-right"><button onClick={() => setEvoModal({ patientId: app.patientId, date: app.date, professional: '', status: 'draft', content: '' })} className="px-3 py-1 bg-red-100 text-red-700 text-xs font-bold rounded hover:bg-red-200">Evoluir</button></td></tr>))}</tbody></table></div>)}</div>
                </div>
            )}
            
            {dashTab === 'analysis' && renderAnalysis()}
        </div>
    );
};



// --- AGENDA (VISUAL AJUSTADO: FONTES MAIORES E LEGÍVEIS) ---
const Agenda = ({ appointments, patients, professionals, services, userRole, linkedProfId, db, appId, logAction, addToast, setSelPat, setPatientsView, setActiveTab, setActiveInnerTab, holidays, moodLogs }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [viewMode, setViewMode] = useState('week'); 
    const [modal, setModal] = useState(null);
    const [filterProf, setFilterProf] = useState(userRole === 'professional' && linkedProfId ? linkedProfId : '');
    const [agendaValue, setAgendaValue] = useState(''); 
    const [draggedApp, setDraggedApp] = useState(null);
    const [dragOverId, setDragOverId] = useState(null);
    const [isSelectionMode, setIsSelectionMode] = useState(false);
    const [selectedApps, setSelectedApps] = useState([]); 

    useEffect(() => { if (userRole === 'professional' && linkedProfId) setFilterProf(linkedProfId); }, [userRole, linkedProfId]);
    useEffect(() => { 
        if (modal && modal.id) setAgendaValue(modal.value); 
        else if (modal && !modal.id) setAgendaValue(''); 
    }, [modal]);

    const updatePriceOnServiceChange = (serviceId) => {
        const s = services.find(srv => srv.id === serviceId);
        if (s) setAgendaValue(s.price);
    };

    // --- LÓGICA DE FILTRAGEM ---
    const targetProfId = modal?.professionalId || (userRole === 'professional' ? linkedProfId : filterProf);
    const targetProfessional = professionals.find(p => p.id === targetProfId);

    const availableServices = services.filter(s => {
        if (!s.category || s.category === "" || s.category === "Geral" || s.category === "Administrativo/Outros") return true;
        if (!targetProfessional?.category) return true;
        return s.category === targetProfessional.category;
    });

    // Helpers
    const handleNavigate = (d) => { const n = new Date(currentDate); if (viewMode === 'day') n.setDate(currentDate.getDate() + d); else if (viewMode === 'week') n.setDate(currentDate.getDate() + (d * 7)); else n.setMonth(currentDate.getMonth() + d); setCurrentDate(n); };
    const goToToday = () => setCurrentDate(new Date());
    const goToDate = (dStr, m=null) => { const [y, mth, d] = dStr.split('-').map(Number); setCurrentDate(new Date(y, mth - 1, d)); if(m) setViewMode(m); };
    const getWeekDays = (date) => { const curr = new Date(date); const first = curr.getDate() - curr.getDay(); const days = []; for (let i = 0; i < 7; i++) { let next = new Date(curr); next.setDate(first + i); days.push(next); } return days; }
    
    const getPatientMoodToday = (pid, dStr) => { 
        if (!moodLogs) return null; 
        const l = moodLogs.filter(m => m.patientId === pid && m.date.startsWith(dStr)); 
        return l.length ? l.sort((a,b)=>new Date(b.date)-new Date(a.date))[0] : null; 
    };
    
    const MoodIconSmall = ({ type }) => { 
        if(type==='happy') return <Smile size={18} className="text-green-600"/>; // Aumentei ícone
        if(type==='neutral') return <Meh size={18} className="text-yellow-600"/>; 
        if(type==='sad') return <Frown size={18} className="text-blue-600"/>; 
        return null; 
    };
    
    const getProfBadgeColor = (id) => { if(!id) return 'bg-gray-100'; const c=['bg-red-100 text-red-800','bg-blue-100 text-blue-800','bg-green-100 text-green-800','bg-purple-100 text-purple-800']; let h=0; for(let i=0;i<id.length;i++)h=id.charCodeAt(i)+((h<<5)-h); return c[Math.abs(h)%c.length]; };

    // --- RENDERIZAÇÃO DO CARD (VISUAL MAIOR) ---
    const renderAppItem = (a) => {
        const isSel = selectedApps.includes(a.id);
        const pName = patients.find(p=>p.id===a.patientId)?.name.split(' ')[0] || 'Desconhecido';
        const colors = STATUS_COLORS[a.status] || { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-300' };
        const mood = getPatientMoodToday(a.patientId, a.date);
        const profName = professionals.find(p=>p.id===a.professionalId)?.name.split(' ')[0];

        return (
            <div key={a.id} draggable={!isSelectionMode} onDragStart={(e)=>{if(!isSelectionMode){setDraggedApp(a); e.dataTransfer.effectAllowed="move";}}} 
                onClick={(e)=>{ e.stopPropagation(); isSelectionMode ? toggleSelection(a.id) : setModal(a); }}
                // AQUI ESTÃO AS MUDANÇAS DE TAMANHO DE FONTE E PADDING
                className={`
                    p-2 mb-2 rounded border-l-[6px] cursor-pointer shadow-sm flex flex-col gap-1 overflow-hidden transition-all hover:brightness-95
                    text-xs md:text-sm 
                    ${isSelectionMode ? (isSel ? 'bg-teal-600 text-white border-teal-800' : 'bg-gray-100 opacity-50') : `${colors.bg} ${colors.text} ${colors.border}`}
                `}
            >
                <div className="flex items-center justify-between gap-2 w-full">
                    <div className="flex items-center gap-2 overflow-hidden flex-1">
                        {isSelectionMode && (isSel ? <CheckCircle size={14}/> : <div className="w-3 h-3 border border-gray-400 rounded-full"/>)}
                        
                        {/* Hora em Negrito e Maior */}
                        <span className="font-black text-slate-700/80 shrink-0">{a.time}</span> 
                        
                        {/* Nome do Paciente Maior */}
                        <span className="truncate font-bold text-sm md:text-base">{pName}</span>
                    </div>
                    {!isSelectionMode && mood && <div className="shrink-0"><MoodIconSmall type={mood.mood} /></div>}
                </div>

                {/* Nome do Profissional (Badge) */}
                {userRole === 'admin' && profName && (
                    <div className={`self-start px-2 py-0.5 rounded text-[10px] md:text-xs font-bold uppercase tracking-wide mt-0.5 ${getProfBadgeColor(a.professionalId)}`}>
                        {profName}
                    </div>
                )}
            </div>
        )
    };

    const handleSave = async (e) => {
        e.preventDefault(); const data = Object.fromEntries(new FormData(e.target));
        if (userRole === 'professional' && linkedProfId) data.professionalId = linkedProfId; 
        
        if (!data.patientId && modal.patientId) data.patientId = modal.patientId;

        const value = agendaValue !== '' ? Number(agendaValue) : 0;
        const payload = { ...data, value, status: modal.id ? modal.status : 'agendado' };
        if(modal.id) { await updateDoc(doc(db,'artifacts',appId,'public','data','appointments',modal.id), payload); addToast("Atualizado!"); }
        else { await addDoc(collection(db,'artifacts',appId,'public','data','appointments'), payload); addToast("Criado!"); }
        setModal(null);
    };
    const updateStatus = async (id, st) => { await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'appointments', id), { status: st }); addToast("Status atualizado!"); if(modal) setModal(null); };
    const deleteApp = async (id) => { if(window.confirm("Excluir agendamento?")) { await deleteDoc(doc(db,'artifacts',appId,'public','data','appointments',id)); setModal(null); addToast("Excluído!"); } };
    const handleWhatsApp = (app) => { const p = patients.find(p => p.id === app.patientId); if (!p?.phone) return addToast("Sem telefone.", "error"); let phone = p.phone.replace(/\D/g, ''); if (phone.length <= 11) phone = '55' + phone; window.open(`https://wa.me/${phone}?text=Olá, confirmando atendimento para ${p.name} dia ${formatDate(app.date)} às ${app.time}.`, '_blank'); };
    const handleOpenRecord = () => { if(!modal?.patientId) return; setSelPat(patients.find(p => p.id === modal.patientId)); setPatientsView('details'); setActiveTab('patients'); setActiveInnerTab('history'); setModal(null); };
    const toggleSelection = (id) => setSelectedApps(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    const handleBulkCancel = async () => { if(!window.confirm("Cancelar selecionados?")) return; const batch = writeBatch(db); selectedApps.forEach(id => batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'appointments', id), { status: 'cancelado' })); await batch.commit(); setSelectedApps([]); setIsSelectionMode(false); addToast("Cancelados!"); };
    const handleDrop = async (e, d) => { e.preventDefault(); if(draggedApp && draggedApp.date !== d) { await updateDoc(doc(db,'artifacts',appId,'public','data','appointments',draggedApp.id), {date:d}); setDraggedApp(null); } };

    return (
        <div className="p-6 h-full flex flex-col animate-fade-in">
            <div className="flex flex-col xl:flex-row justify-between mb-4 gap-4 items-center">
                <div className="flex items-center gap-4 flex-wrap justify-center md:justify-start">
                    <div className="flex bg-white rounded-lg border p-1 shadow-sm gap-1 items-center">
                        <button onClick={goToToday} className="px-3 py-1.5 rounded text-sm font-bold text-gray-600 hover:bg-gray-100">Hoje</button>
                        <div className="w-px h-4 bg-gray-200"></div>
                        {['month','week','day'].map(m => <button key={m} onClick={()=>setViewMode(m)} className={`px-3 py-1.5 rounded text-sm font-bold capitalize transition-all ${viewMode===m?'bg-teal-600 text-white shadow-sm':'text-gray-600 hover:bg-gray-50'}`}>{m === 'month' ? 'Mês' : m === 'week' ? 'Semana' : 'Dia'}</button>)}
                    </div>
                    <div className="flex items-center bg-white px-2 py-1.5 rounded-lg border shadow-sm gap-2">
                        <button onClick={() => handleNavigate(-1)} className="p-1.5 hover:bg-gray-100 rounded-full text-slate-600"><ChevronLeft size={20}/></button>
                        <div className="relative group cursor-pointer flex items-center justify-center min-w-[180px]">
                            <span className="font-black text-gray-800 text-sm md:text-base capitalize select-none flex items-center gap-2">{viewMode === 'day' ? currentDate.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })} <Calendar size={14} className="text-gray-400"/></span>
                            <input type="date" className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10" onChange={(e)=>{if(e.target.value) goToDate(e.target.value, viewMode)}} />
                        </div>
                        <button onClick={() => handleNavigate(1)} className="p-1.5 hover:bg-gray-100 rounded-full text-slate-600"><ChevronRight size={20}/></button>
                    </div>
                    {userRole === 'admin' && <select className="input-field w-32 text-xs" value={filterProf} onChange={e=>setFilterProf(e.target.value)}><option value="">Todos Prof.</option>{professionals.map(p=><option key={p.id} value={p.id}>{p.name.split(' ')[0]}</option>)}</select>}
                </div>
                <div className="flex gap-2">
                    <button onClick={()=>{setIsSelectionMode(!isSelectionMode); setSelectedApps([])}} className={`btn-secondary text-sm font-bold flex items-center gap-2 px-4 py-2 ${isSelectionMode ? 'bg-slate-800 text-white border-slate-800' : ''}`}><List size={18}/> {isSelectionMode ? 'Cancelar' : 'Seleção'}</button>
                    {!isSelectionMode && <button onClick={()=>setModal({date: currentDate.toISOString().split('T')[0], professionalId: linkedProfId||''})} className="btn-primary text-sm font-bold flex items-center gap-2 px-6 py-2 shadow-lg"><Plus size={20}/> Novo</button>}
                </div>
            </div>

            <div className="flex-1 overflow-y-auto relative bg-white border rounded-xl shadow-sm">
                {viewMode === 'month' && (
                    <div className="grid grid-cols-7 gap-px bg-gray-200">
                        {['DOM','SEG','TER','QUA','QUI','SEX','SÁB'].map(d=><div key={d} className="bg-gray-50 p-2 text-center text-xs font-bold text-gray-500">{d}</div>)}
                        {[...Array(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay()).fill(null), ...Array.from({length: new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate()}, (_, i) => i + 1)].map((day,i)=>{ 
                            if(!day) return <div key={i} className="bg-white min-h-[120px]"/>; // Aumentei altura mínima da célula
                            const dStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth()+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`; 
                            const apps = appointments.filter(a=>a.date===dStr && (filterProf?a.professionalId===filterProf:true)).sort((a,b)=>a.time.localeCompare(b.time)); 
                            
                            return (
                                <div key={i} className={`min-h-[120px] p-1 border-t border-l bg-white hover:bg-gray-50 transition-colors`} onDragOver={e=>e.preventDefault()} onDrop={e=>handleDrop(e,dStr)}>
                                    <div className="flex justify-between items-start mb-1 px-1">
                                        <button onClick={(e)=>{e.stopPropagation(); goToDate(dStr, 'day')}} className={`text-sm font-bold w-7 h-7 rounded-full flex items-center justify-center hover:bg-teal-100 hover:text-teal-700`}>{day}</button>
                                    </div>
                                    <div className="space-y-1">{apps.slice(0,5).map(renderAppItem)}</div> {/* Espaço maior entre itens */}
                                </div> 
                            )
                        })}
                    </div>
                )}
                
                {viewMode === 'week' && (
                    <div className="grid grid-cols-7 gap-0 min-w-[1000px] h-full divide-x"> {/* Aumentei largura mínima para caber texto */}
                        {getWeekDays(currentDate).map((day, i) => { 
                            const dStr = day.toISOString().split('T')[0]; 
                            const apps = appointments.filter(a=>a.date===dStr && (filterProf?a.professionalId===filterProf:true)).sort((a,b)=>a.time.localeCompare(b.time)); 
                            return (
                                <div key={i} className={`flex flex-col bg-white`} onDragOver={e=>e.preventDefault()} onDrop={e=>handleDrop(e,dStr)}>
                                    <div className="p-3 text-center border-b">
                                        <div className="text-xs font-bold uppercase mb-1 text-slate-500">{['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'][day.getDay()]}</div>
                                        <button onClick={() => goToDate(dStr, 'day')} className="text-2xl font-black text-slate-700">{day.getDate()}</button>
                                    </div>
                                    <div className="p-2 space-y-2 flex-1 overflow-y-auto custom-scrollbar">{apps.map(renderAppItem)}</div>
                                </div> 
                            )
                        })}
                    </div>
                )}
                
                {viewMode === 'day' && (
                    <div className="p-6">
                        <div className="max-w-4xl mx-auto space-y-3">
                            {appointments
                                .filter(a => a.date === currentDate.toISOString().split('T')[0] && (filterProf ? a.professionalId === filterProf : true))
                                .sort((a,b)=>a.time.localeCompare(b.time))
                                .map(renderAppItem)}
                            {appointments.filter(a => a.date === currentDate.toISOString().split('T')[0]).length === 0 && <p className="text-center text-gray-400 py-10 bg-white rounded-xl border-2 border-dashed">Agenda livre.</p>}
                        </div>
                    </div>
                )}
            </div>

            {isSelectionMode && selectedApps.length > 0 && <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-6 py-3 rounded-xl shadow-2xl z-50 flex gap-4 items-center border border-slate-700"><span className="font-bold">{selectedApps.length} selecionados</span><div className="h-6 w-px bg-gray-600"></div><button onClick={handleBulkCancel} className="text-orange-400 hover:text-white text-sm font-bold flex gap-2 items-center"><XCircle size={18}/> Cancelar</button></div>}

            {modal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
                        <div className="p-4 border-b flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-lg text-slate-800">Agendamento</h3>
                            <button onClick={()=>setModal(null)} className="p-2 hover:bg-slate-200 rounded-full"><X size={20}/></button>
                        </div>
                        <div className="p-6 overflow-y-auto">
                            {modal.id && (
                                <div className="flex flex-col gap-2 mb-6">
                                    <button onClick={()=>handleWhatsApp(modal)} className="btn-primary bg-green-500 border-green-500 hover:bg-green-600 flex justify-center gap-2"><MessageCircle size={18}/> Confirmar WhatsApp</button>
                                    <div className="flex gap-2">
                                        <button onClick={()=>updateStatus(modal.id,'confirmado')} className="flex-1 btn-secondary text-xs bg-yellow-50 text-yellow-700 border-yellow-200">Confirmar</button>
                                        <button onClick={()=>updateStatus(modal.id,'realizado')} className="flex-1 btn-secondary text-xs bg-teal-50 text-teal-700 border-teal-200">Realizar</button>
                                        <button onClick={()=>updateStatus(modal.id,'cancelado')} className="flex-1 btn-secondary text-xs bg-red-50 text-red-700 border-red-200">Cancelar</button>
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={()=>updateStatus(modal.id,'falta')} className="flex-1 btn-secondary text-xs bg-orange-50 text-orange-700 border-orange-200">Falta</button>
                                        <button onClick={handleOpenRecord} className="flex-1 btn-secondary text-xs bg-blue-50 text-blue-700 border-blue-200">Prontuário</button>
                                    </div>
                                </div>
                            )}
                            <form onSubmit={handleSave} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div><label className="label-text">Data</label><input required name="date" type="date" defaultValue={modal.date} className="input-field"/></div>
                                    <div><label className="label-text">Hora</label><input required name="time" type="time" defaultValue={modal.time} className="input-field"/></div>
                                </div>
                                <div>
                                    <label className="label-text">Paciente</label>
                                    <PatientSelect 
                                        patients={patients} 
                                        value={modal.patientId} 
                                        onChange={(v, p) => { 
                                            setModal(prev => ({ ...prev, patientId: v }));
                                            if (p && !modal.id) { 
                                                if (userRole === 'admin') setAgendaValue(p.negotiatedValue || ''); 
                                                else setAgendaValue(''); 
                                            } 
                                        }} 
                                        required 
                                    />
                                    <input type="hidden" name="patientId" value={modal.patientId || ''}/>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="label-text">Profissional</label>
                                        <select 
                                            name="professionalId" 
                                            value={targetProfId || ''}
                                            onChange={(e) => setModal(prev => ({...prev, professionalId: e.target.value, serviceId: ''}))}
                                            required 
                                            disabled={userRole === 'professional'} 
                                            className={`input-field ${userRole === 'professional' ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''}`}
                                        >
                                            <option value="">Selecione...</option>
                                            {professionals.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="label-text">Serviço {targetProfessional?.category ? `(${targetProfessional.category})` : ''}</label>
                                        <select name="serviceId" defaultValue={modal.serviceId} required className="input-field" onChange={(e)=>updatePriceOnServiceChange(e.target.value)}>
                                            <option value="">Selecione...</option>
                                            {availableServices.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
                                        </select>
                                        {availableServices.length === 0 && targetProfId && <p className="text-[10px] text-red-500 mt-1">Nenhum serviço para esta categoria.</p>}
                                    </div>
                                </div>
                                <div><label className="label-text">Valor (R$)</label><input name="value" type="number" step="0.01" value={agendaValue} onChange={e=>setAgendaValue(e.target.value)} className="input-field"/></div>
                                {!modal.id && <div><label className="label-text">Recorrência</label><select name="recurrence" className="input-field"><option value="0">Só hoje</option><option value="4">Mensal (4x)</option><option value="12">Trimestral (12x)</option></select></div>}
                                <div className="flex justify-between pt-4 border-t mt-4">
                                    {modal.id && <button type="button" onClick={()=>deleteApp(modal.id)} className="text-red-500 hover:bg-red-50 p-2 rounded"><Trash2/></button>}
                                    <button className="btn-primary px-8 ml-auto">Salvar</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};


 
// --- PATIENTS (COM NOVA ABA DE INTERAÇÕES) ---
// --- PATIENTS (COM UPLOAD E EXCLUSÃO DE ARQUIVOS) ---
const Patients = ({ linkedProfId, patients, setPatients, appointments, evolutions, assessments, insurances, userRole, storage, db, appId, logAction, addToast, clinic, logoBase64, professionals, services, selPat, setSelPat, patientsView, setPatientsView, activeInnerTab, setActiveInnerTab, setEvoModal, interactions }) => {
    const [search, setSearch] = useState('');
    const [showOnlyActive, setShowOnlyActive] = useState(true);
    const [assessModal, setAssessModal] = useState(null);
    const [uploading, setUploading] = useState(false);

    // Helpers
    const calculateAge = (birthDate) => {
        if (!birthDate) return '';
        const today = new Date();
        const birth = new Date(birthDate);
        let age = today.getFullYear() - birth.getFullYear();
        const m = today.getMonth() - birth.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
        return `${age} anos`;
    };

    const getNextAppointment = (patientId) => {
        const todayStr = new Date().toISOString().split('T')[0];
        const nextApp = appointments
          .filter(a => a.patientId === patientId && a.date >= todayStr && a.status !== 'cancelado')
          .sort((a,b) => {
            if (a.date !== b.date) return a.date.localeCompare(b.date);
            return a.time.localeCompare(b.time);
          })[0];
        return nextApp;
    };

    const handleQuickWhatsApp = (e, phone, name) => {
        e.stopPropagation(); 
        if(!phone) return alert("Paciente sem telefone.");
        let num = phone.replace(/\D/g, '');
        if(num.length <= 11) num = '55' + num;
        window.open(`https://wa.me/${num}?text=Olá, contato da Clínica Catavento sobre o paciente ${name}.`, '_blank');
    };

    // --- ARQUIVOS: UPLOAD E DELETE ---
    const handleFileUpload = async (e, type) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploading(true);
        try {
            const storageRef = ref(storage, `patients/${selPat.id}/${type}/${Date.now()}_${file.name}`);
            await uploadBytes(storageRef, file);
            const url = await getDownloadURL(storageRef);
            const newDoc = { name: file.name, url, date: new Date().toISOString(), type };
            const currentDocs = selPat.documents || [];
            
            await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'patients', selPat.id), {
                documents: [...currentDocs, newDoc],
                photoUrl: type === 'photo' ? url : (selPat.photoUrl || '')
            });
            
            setSelPat(prev => ({ ...prev, documents: [...currentDocs, newDoc], photoUrl: type === 'photo' ? url : prev.photoUrl }));
            logAction('Arquivos', `Upload de ${type}: ${file.name} para ${selPat.name}`);
            addToast("Sucesso!", "success");
        } catch (error) { 
            console.error(error);
            addToast("Erro no upload.", "error"); 
        }
        setUploading(false);
    };

    const handleDeleteFile = async (docToDelete) => {
        if(!window.confirm(`Tem certeza que deseja excluir "${docToDelete.name}"?`)) return;

        try {
            // 1. Remove da lista local
            const updatedDocs = selPat.documents.filter(d => d.url !== docToDelete.url);

            // 2. Atualiza no Banco de Dados
            await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'patients', selPat.id), {
                documents: updatedDocs
            });

            // 3. Tenta remover do Storage (Nuvem)
            try {
                // Cria a referência baseada na URL do arquivo
                const fileRef = ref(storage, docToDelete.url);
                await deleteObject(fileRef);
            } catch (storageError) {
                console.warn("Arquivo removido do banco, mas não encontrado no storage (ou sem permissão).", storageError);
            }

            // 4. Atualiza Estado
            setSelPat(prev => ({ ...prev, documents: updatedDocs }));
            logAction('Arquivos', `Excluiu arquivo: ${docToDelete.name}`);
            addToast("Arquivo excluído!", "success");

        } catch (e) {
            console.error(e);
            addToast("Erro ao excluir arquivo.", "error");
        }
    };

    // --- Outras Ações ---
    const handleSaveAssessment = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = {};
        for (let [key, value] of formData.entries()) {
            if (data[key]) { if (!Array.isArray(data[key])) data[key] = [data[key]]; data[key].push(value); } else { data[key] = value; }
        }
        const payload = { ...data, patientId: selPat.id, date: new Date().toISOString() };
        if(assessModal.id) { await updateDoc(doc(db,'artifacts',appId,'public','data','assessments',assessModal.id), payload); logAction('Avaliação', `Atualizou avaliação de ${selPat.name}`); } else { await addDoc(collection(db,'artifacts',appId,'public','data','assessments'), payload); logAction('Avaliação', `Criou nova avaliação para ${selPat.name}`); }
        setAssessModal(null); addToast("Triagem salva!", "success");
    };

    const deleteAssessment = async (id) => { if(window.confirm("Excluir Triagem?")) { await deleteDoc(doc(db,'artifacts',appId,'public','data','assessments',id)); logAction('Avaliação', `Excluiu avaliação (ID: ${id})`); setAssessModal(null); } }
    
    const printAssessment = async (assess) => {
        generatePDF(`Avaliacao_${selPat.name}`, clinic, logoBase64, (doc, y, w) => {
            doc.setFontSize(14); doc.setFont("helvetica", "bold"); doc.text(assess.type.toUpperCase(), 14, y); y+=10;
            doc.setFontSize(10); doc.setFont("helvetica", "normal"); doc.text(`Data: ${formatDate(assess.date)}`, 14, y); doc.text(`Paciente: ${selPat.name}`, w/2, y); y+=15;
            const printSection = (title, content) => { if(!content) return; doc.setFillColor(240); doc.rect(14, y, w-28, 8, 'F'); doc.setFont("helvetica", "bold"); doc.text(title, 16, y+5); y+=12; doc.setFont("helvetica", "normal"); const lines = doc.splitTextToSize(content, w-32); doc.text(lines, 16, y); y += (lines.length * 5) + 5; if(y > 270) { doc.addPage(); y=20; } }
            const printMarcos = (title, data) => { doc.setFillColor(240); doc.rect(14, y, w-28, 8, 'F'); doc.setFont("helvetica", "bold"); doc.text(title, 16, y+5); y+=12; doc.setFont("helvetica", "normal"); const marcos = Object.keys(data).filter(k => k.startsWith('marco_') && data[k]); if(marcos.length > 0) { marcos.forEach(mKey => { const name = mKey.replace('marco_', ''); const val = data[mKey]; doc.text(`${name}: ${val}`, 16, y); y+=6; }); y += 5; } }
            printSection("QUEIXA PRINCIPAL", assess.queixa); printSection("HISTÓRICO", assess.medico); printMarcos("MARCOS DO DESENVOLVIMENTO", assess);
            const rotina = `SONO: ${assess.rotina_sono || '-'}\nALIMENTAÇÃO: ${assess.rotina_alimentacao || '-'}\nESCOLA: ${assess.rotina_escola || '-'}\nLAZER: ${assess.rotina_familia || '-'}`;
            printSection("ROTINA", rotina); printSection("CONCLUSÃO", assess.conclusao);
        });
    };

// --- Lógica do Mural (Adicione dentro de Patients, antes do return) ---
    const handleSendInteraction = async (e) => {
        e.preventDefault();
        const content = e.target.content.value;
        const type = e.target.type.value;
        if (!content) return;

        try {
            await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'interactions'), {
                patientId: selPat.id,
                professionalId: userRole === 'admin' ? 'admin' : linkedProfId,
                professionalName: 'Equipe Clínica', // Pode personalizar se quiser
                type: type, // 'message' ou 'task'
                content: content,
                date: new Date().toISOString(),
                status: 'pending',
                sender: 'professional'
            });
            e.target.reset();
            addToast("Mensagem enviada!", "success");
        } catch (err) {
            console.error(err);
            addToast("Erro ao enviar.", "error");
        }
    };

    const deletePatient = async () => { if(window.confirm("TEM CERTEZA? Isso apagará todo o histórico.")) { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'patients', selPat.id)); logAction('Pacientes', `Excluiu paciente ${selPat.name} e histórico`); setSelPat(null); setPatientsView('list'); } }
    const toggleActive = async () => { const newState = !selPat.active; await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'patients', selPat.id), { active: newState }); setSelPat(prev => ({...prev, active: newState})); addToast(`Paciente ${newState ? 'ativado' : 'inativado'}!`, "success"); }
    
    // Filtro da Lista
    const sortedPatients = [...patients].filter(p => (showOnlyActive ? p.active !== false : true) && p.name && p.name.toLowerCase().includes(search.toLowerCase())).sort((a,b) => a.name.localeCompare(b.name));

    // --- VIEW: LISTA (GRID) ---
    if(patientsView==='list') return (
        <div className="p-6 animate-fade-in space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <h2 className="text-2xl font-bold text-slate-800">Pacientes ({sortedPatients.length})</h2>
                <div className="flex gap-3 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
                        <input type="text" placeholder="Buscar..." className="input-field pl-10 w-full" value={search} onChange={(e) => setSearch(e.target.value)}/>
                    </div>
                    <button onClick={() => setShowOnlyActive(!showOnlyActive)} className={`btn-secondary flex items-center gap-2 ${showOnlyActive ? 'bg-teal-50 text-teal-700 border-teal-200' : 'text-gray-600'}`}>
                        <Filter size={18}/> {showOnlyActive ? 'Ativos' : 'Todos'}
                    </button>
                    <button onClick={()=>{setSelPat({}); setPatientsView('form')}} className="btn-primary flex items-center gap-2 shadow-md hover:shadow-lg"><Plus size={20}/> Novo</button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {sortedPatients.map(patient => {
                    const nextApp = getNextAppointment(patient.id);
                    const initials = patient.name.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase();
                    return (
                        <div key={patient.id} onClick={()=>{setSelPat(patient); setPatientsView('details'); setActiveInnerTab('details')}} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer group overflow-hidden relative">
                            {patient.active === false && <div className="absolute top-0 inset-x-0 h-1 bg-gray-300"></div>}
                            <div className="p-5">
                                <div className="flex items-start gap-4">
                                    {patient.photoUrl ? (
                                        <img src={patient.photoUrl} className="h-12 w-12 rounded-full object-cover border-2 border-white shadow-sm" alt=""/>
                                    ) : (
                                        <div className={`h-12 w-12 rounded-full flex items-center justify-center text-lg font-bold text-white shrink-0 ${patient.active === false ? 'bg-gray-400' : 'bg-teal-500'}`}>{initials}</div>
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-bold text-slate-800 text-lg truncate group-hover:text-teal-700 transition-colors">{patient.name}</h3>
                                        <div className="flex flex-col gap-1 mt-1">
                                            {patient.guardianName && <p className="text-sm text-gray-500 truncate flex items-center gap-1"><User size={14} className="text-gray-400"/> Resp: {patient.guardianName.split(' ')[0]}</p>}
                                            <div className="flex items-center gap-3 text-sm text-gray-600">
                                                {patient.birthDate && <span className="flex items-center gap-1 bg-slate-50 px-2 py-0.5 rounded text-xs font-medium border border-slate-100">🎂 {calculateAge(patient.birthDate)}</span>}
                                                {patient.phone && <span className="flex items-center gap-1 text-xs"><Phone size={14} className="text-gray-400"/> {patient.phone}</span>}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-gray-50 border-t border-gray-100 p-3 flex justify-between items-center">
                                <div className="text-xs text-gray-500 flex items-center gap-2">
                                    {nextApp ? (
                                        <><Clock size={16} className="text-teal-600"/><span>Próx: <strong>{formatDate(nextApp.date).substring(0,5)}</strong> às {nextApp.time}</span></>
                                    ) : (
                                        <span className="text-gray-400 italic flex items-center gap-1"><Calendar size={14}/> Sem agendamento</span>
                                    )}
                                </div>
                                <div className="flex gap-1">
                                    {patient.phone && <button onClick={(e) => handleQuickWhatsApp(e, patient.phone, patient.name)} className="p-2 text-green-600 hover:bg-green-100 rounded-full transition-colors" title="WhatsApp"><MessageCircle size={18}/></button>}
                                    <button className="p-2 text-gray-400 hover:bg-gray-200 hover:text-gray-700 rounded-full transition-colors group-hover:bg-white"><Edit3 size={18}/></button>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
            {sortedPatients.length === 0 && <div className="text-center py-20 text-gray-400 bg-gray-50 rounded-xl border-2 border-dashed"><User size={48} className="mx-auto mb-4 opacity-50"/><p>Nenhum paciente encontrado.</p></div>}
        </div>
    );

    // --- FUNÇÃO QUE ESTÁ FALTANDO ---
    const handleDeleteInteraction = async (id) => {
        if (!window.confirm("Apagar esta mensagem?")) return;
        try {
            await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'interactions', id));
            addToast("Mensagem apagada.", "success");
        } catch (err) { 
            console.error(err);
            addToast("Erro ao apagar.", "error");
        }
    };

    // --- VIEW: FORMULÁRIO ---
    // --- VIEW: FORMULÁRIO ---
    if (patientsView === 'form') return (
        <div className="p-6 animate-fade-in max-w-4xl mx-auto">
            <button onClick={() => setPatientsView('list')} className="flex items-center gap-2 text-gray-500 mb-4 hover:text-teal-600 transition-colors">
                <ArrowLeft size={16} /> Voltar para Lista
            </button>
            
            <div className="card p-8">
                <h2 className="text-xl font-bold mb-6 text-teal-700 flex items-center gap-2">
                    <UserPlus size={24} /> {selPat.id ? 'Editar Ficha' : 'Novo Paciente'}
                </h2>
                
                <form onSubmit={async (e) => {
                    e.preventDefault();
                    const d = Object.fromEntries(new FormData(e.target));
                    
                    // Lógica para salvar pontos como número
                    if (d.points) d.points = parseInt(d.points);

                    if (d.insuranceId && d.insuranceId !== "") {
                        const ins = insurances.find(i => i.id === d.insuranceId);
                        if (ins) d.negotiatedValue = ins.defaultPrice;
                    }
                    
                    if (selPat.id) {
                        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'patients', selPat.id), d);
                        logAction('Pacientes', `Atualizou dados de ${d.name}`);
                    } else {
                        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'patients'), { ...d, active: true, points: 0 });
                        logAction('Pacientes', `Criou paciente ${d.name}`);
                    }
                    setPatientsView('list');
                }} className="space-y-6">

                    {/* --- DADOS DA CRIANÇA (COM ESTRELAS) --- */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-400 uppercase mb-2 border-b pb-1">Dados da Criança</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label className="label-text">Nome Completo</label>
                                <input required name="name" defaultValue={selPat.name} className="input-field" />
                            </div>
                            <div>
                                <label className="label-text">Data Nascimento</label>
                                <input required name="birthDate" type="date" defaultValue={selPat.birthDate} className="input-field" />
                            </div>
                            
                            {/* Grid aninhado para Escola e Estrelas ficarem lado a lado */}
                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="label-text">Escola / Série</label>
                                    <input name="school" defaultValue={selPat.school} className="input-field" />
                                </div>
                                <div>
                                    <label className="label-text text-yellow-600">Estrelas ⭐</label>
                                    <input 
                                        type="number" 
                                        name="points" 
                                        defaultValue={selPat.points || 0} 
                                        className="input-field bg-yellow-50 text-yellow-700 font-bold"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* --- RESPONSÁVEL FINANCEIRO --- */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-400 uppercase mb-2 border-b pb-1">Responsável Financeiro</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label className="label-text">Nome do Responsável</label>
                                <input required name="guardianName" defaultValue={selPat.guardianName} className="input-field" />
                            </div>
                            <div>
                                <label className="label-text">CPF</label>
                                <input name="guardianCPF" defaultValue={selPat.guardianCPF} className="input-field" />
                            </div>
                            <div>
                                <label className="label-text">RG</label>
                                <input name="guardianRG" defaultValue={selPat.guardianRG} className="input-field" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="label-text">Endereço Completo</label>
                                <input name="address" defaultValue={selPat.address} className="input-field" />
                            </div>
                            <div>
                                <label className="label-text">Cidade / UF</label>
                                <input name="cityState" defaultValue={selPat.cityState} className="input-field" />
                            </div>
                            <div>
                                <label className="label-text">CEP</label>
                                <input name="zip" defaultValue={selPat.zip} className="input-field" />
                            </div>
                        </div>
                    </div>

                    {/* --- CONTATO E NEGOCIAÇÃO --- */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-400 uppercase mb-2 border-b pb-1">Contato e Negociação</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="label-text">Telefone / WhatsApp</label>
                                <input name="phone" defaultValue={selPat.phone} className="input-field" />
                            </div>
                            <div>
                                <label className="label-text">Email (Envio NF)</label>
                                <input name="email" defaultValue={selPat.email} className="input-field" />
                            </div>
                            <div>
                                <label className="label-text">Convênio</label>
                                <select name="insuranceId" defaultValue={selPat.insuranceId} className="input-field">
                                    <option value="">Particular / Nenhum</option>
                                    {insurances.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                                </select>
                            </div>
                            <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
                                <label className="label-text text-yellow-700">Valor Negociado (R$)</label>
                                <input type="number" name="negotiatedValue" defaultValue={selPat.negotiatedValue} className="input-field bg-white" placeholder="0.00" />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end pt-4 gap-3">
                        <button type="button" onClick={() => setPatientsView('list')} className="btn-secondary">Cancelar</button>
                        <button className="btn-primary px-8">Salvar Ficha</button>
                    </div>
                </form>
            </div>
        </div>
    );
    

    // --- VIEW: DETALHES ---
    return (
        <div className="p-6 h-full flex flex-col animate-fade-in bg-slate-50">
            <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-4"><button onClick={()=>setPatientsView('list')} className="p-2 hover:bg-gray-200 rounded-full"><ArrowLeft className="text-gray-600"/></button><div className="relative group cursor-pointer">{selPat.photoUrl ? <img src={selPat.photoUrl} className="w-16 h-16 rounded-full object-cover border-2 border-white shadow" alt=""/> : <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white ${selPat.active ? 'bg-teal-600' : 'bg-gray-400'}`}>{selPat.name[0]}</div>}<label className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs cursor-pointer">{uploading ? '...' : <Upload size={24}/>}<input type="file" className="hidden" accept="image/*" onChange={(e)=>handleFileUpload(e, 'photo')}/></label></div><div><div className="flex items-center gap-2"><h2 className="text-2xl font-bold text-slate-900">{selPat.name}</h2>{!selPat.active && <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded font-bold uppercase">Inativo</span>}</div><p className="text-sm text-gray-500">{selPat.guardianName} • <span className="text-gray-400">Paciente</span></p></div></div>
                <div className="flex gap-2"><button onClick={toggleActive} className={`p-2 border rounded-lg shadow-sm flex items-center justify-center w-10 h-10 ${selPat.active ? 'bg-white border-red-200 text-red-500 hover:bg-red-50' : 'bg-teal-50 border-teal-200 text-teal-600 hover:bg-teal-100'}`} title={selPat.active ? "Inativar Paciente" : "Ativar Paciente"}><Power size={18}/></button><button onClick={()=>setPatientsView('form')} className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex gap-2 items-center font-medium shadow-sm"><UserCog size={18}/> Editar</button>{userRole === 'admin' && <button onClick={deletePatient} className="p-2 bg-white border border-gray-300 rounded-lg text-gray-500 hover:text-red-500 hover:border-red-200 shadow-sm"><Trash2 size={18}/></button>}</div>
            </div>
            
            <div className="flex border-b border-gray-200 mb-6 overflow-x-auto">
                {[{id:'details', label:'Resumo', icon: User},{id:'interactions', label:'Mural & Tarefas', icon: MessageCircle},{id:'history', label:'Prontuário', icon: Activity},{id:'app_history', label:'Histórico', icon: History},{id:'assessment', label:'Avaliação', icon: ClipboardList},{id:'docs', label:'Arquivos', icon: Paperclip},{id:'school', label:'Relatório Escolar', icon: GraduationCap}].map(t => (<button key={t.id} onClick={()=>setActiveInnerTab(t.id)} className={`flex items-center gap-2 px-6 py-4 border-b-2 font-medium transition-colors whitespace-nowrap text-sm ${activeInnerTab===t.id ? 'border-teal-600 text-teal-700 bg-teal-50' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}><t.icon size={18} className={activeInnerTab===t.id ? 'text-teal-600' : 'text-gray-400'}/> {t.label}</button>))}
            </div>
            
            <div className="flex-1 overflow-y-auto">
                {activeInnerTab === 'details' && (<div className="grid grid-cols-1 md:grid-cols-2 gap-6"><div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100"><h3 className="font-bold text-lg mb-6 text-slate-800">Informações Básicas</h3><div className="space-y-4 text-sm"><div className="grid grid-cols-3"><span className="font-bold text-gray-500">Nascimento:</span> <span className="col-span-2 text-gray-900">{formatDate(selPat.birthDate)}</span></div><div className="grid grid-cols-3"><span className="font-bold text-gray-500">Escola:</span> <span className="col-span-2 text-gray-900">{selPat.school || '-'}</span></div><div className="grid grid-cols-3"><span className="font-bold text-gray-500">Endereço:</span> <span className="col-span-2 text-gray-900">{selPat.address}</span></div><div className="grid grid-cols-3"><span className="font-bold text-gray-500">Cidade:</span> <span className="col-span-2 text-gray-900">{selPat.cityState}</span></div></div></div><div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100"><h3 className="font-bold text-lg mb-6 text-slate-800">Financeiro</h3><div className="space-y-4 text-sm"><div className="grid grid-cols-3"><span className="font-bold text-gray-500">Responsável:</span> <span className="col-span-2 text-gray-900">{selPat.guardianName}</span></div><div className="grid grid-cols-3"><span className="font-bold text-gray-500">CPF:</span> <span className="col-span-2 text-gray-900">{selPat.guardianCPF}</span></div><div className="grid grid-cols-3"><span className="font-bold text-gray-500">Email:</span> <span className="col-span-2 text-gray-900">{selPat.email}</span></div>{selPat.insuranceId && (<div className="grid grid-cols-3"><span className="font-bold text-gray-500">Convênio:</span> <span className="col-span-2 text-teal-600 font-bold">{insurances.find(i=>i.id===selPat.insuranceId)?.name}</span></div>)}<div className="grid grid-cols-3"><span className="font-bold text-gray-500">Valor Acordado:</span> <span className="col-span-2 text-gray-900 font-medium">{formatCurrency(selPat.negotiatedValue)}</span></div></div></div></div>)}
                
                {/* --- ABA MURAL / CHAT COM ANEXOS --- */}
                {activeInnerTab === 'interactions' && (
                    <div className="flex flex-col h-[600px] bg-[#e5ddd5] rounded-xl overflow-hidden relative border border-slate-300">
                        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{backgroundImage: "url('https://www.transparenttextures.com/patterns/cubes.png')"}}></div>

                        {/* ÁREA DE MENSAGENS */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 relative z-10 flex flex-col-reverse">
                            {interactions.filter(i => i.patientId === selPat.id).length === 0 && (
                                <div className="text-center py-10 text-gray-500 bg-white/80 rounded-lg mx-auto w-3/4 shadow-sm">
                                    <p className="font-bold">Início da Conversa</p>
                                    <p className="text-xs">Envie recados, tarefas ou arquivos.</p>
                                </div>
                            )}

                            {[...interactions].filter(i => i.patientId === selPat.id).sort((a,b) => new Date(b.date) - new Date(a.date)).map(item => {
                                const isMe = item.sender === 'professional' || item.sender === 'admin';
                                return (
                                    <div key={item.id} className={`flex flex-col max-w-[85%] ${isMe ? 'self-end items-end' : 'self-start items-start'}`}>
                                        {!isMe && <span className="text-[10px] text-gray-600 font-bold ml-2 mb-0.5">{item.sender === 'guardian' ? selPat.guardianName?.split(' ')[0] : 'Sistema'}</span>}
                                        
                                        <div className={`relative p-3 rounded-lg shadow-sm text-sm ${isMe ? 'bg-[#d9fdd3] rounded-tr-none' : 'bg-white rounded-tl-none'}`}>
                                            
                                            {/* RENDERIZAÇÃO DE ANEXO (FOTO OU ARQUIVO) */}
                                            {item.attachmentUrl && (
                                                <div className="mb-2">
                                                    {item.attachmentType?.startsWith('image/') ? (
                                                        <a href={item.attachmentUrl} target="_blank" rel="noreferrer">
                                                            <img src={item.attachmentUrl} alt="Anexo" className="rounded-lg max-w-[200px] max-h-[200px] object-cover border border-black/10 hover:opacity-90 transition-opacity"/>
                                                        </a>
                                                    ) : (
                                                        <a href={item.attachmentUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 bg-black/5 p-2 rounded text-blue-600 hover:underline hover:bg-black/10 transition-colors">
                                                            <div className="bg-white p-1 rounded-full"><FileIcon size={16}/></div>
                                                            <span className="truncate max-w-[150px]">{item.attachmentName || 'Arquivo'}</span>
                                                        </a>
                                                    )}
                                                </div>
                                            )}

                                            {item.type === 'task' && (
                                                <div className="mb-2 pb-2 border-b border-black/10 flex items-center gap-2">
                                                    <div className="bg-orange-100 text-orange-600 p-1.5 rounded-full"><Star size={14}/></div>
                                                    <span className="font-bold text-orange-800 text-xs uppercase">Tarefa de Casa</span>
                                                </div>
                                            )}
                                            
                                            <p className="text-slate-800 whitespace-pre-wrap leading-relaxed min-w-[100px]">{item.content}</p>

                                            <div className="flex items-center justify-end gap-1 mt-1 opacity-60">
                                                <span className="text-[10px]">{new Date(item.date).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}</span>
                                                {isMe && <CheckCircle size={10} className="text-blue-500"/>}
                                            </div>

                                            {item.type === 'task' && (
                                                <div className={`mt-2 text-xs py-1 px-2 rounded font-bold flex items-center justify-center gap-1 ${item.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                                    {item.status === 'completed' ? '✅ Concluída' : '⏳ Pendente'}
                                                </div>
                                            )}
                                        </div>
                                        {isMe && item.professionalName && <span className="text-[9px] text-gray-500 mr-1 mt-1 text-right">Enviado por: {item.professionalName.split(' ')[0]}</span>}
                                        <button onClick={()=>handleDeleteInteraction(item.id)} className="text-[10px] text-gray-300 hover:text-red-400 mt-1 self-end px-2">Apagar</button>
                                    </div>
                                )
                            })}
                        </div>

                        {/* INPUT DE ENVIO COM ANEXO */}
                        <div className="bg-gray-100 p-3 relative z-20">
                            {/* Preview do Arquivo Selecionado */}
                            {uploading && <div className="absolute -top-8 left-4 text-xs bg-teal-600 text-white px-2 py-1 rounded animate-pulse">Enviando arquivo...</div>}
                            
                            <form onSubmit={async (e) => {
                                e.preventDefault();
                                const content = e.target.content.value;
                                const isTask = e.target.isTask?.checked;
                                const fileInput = e.target.fileInput;
                                const file = fileInput?.files[0];

                                if(!content.trim() && !file) return;

                                setUploading(true); // Estado local de loading (precisa criar useState no inicio do componente Patients se nao tiver)
                                let attachmentUrl = null;
                                let attachmentName = null;
                                let attachmentType = null;

                                if (file) {
                                    try {
                                        const storageRef = ref(storage, `chat_attachments/${selPat.id}/${Date.now()}_${file.name}`);
                                        await uploadBytes(storageRef, file);
                                        attachmentUrl = await getDownloadURL(storageRef);
                                        attachmentName = file.name;
                                        attachmentType = file.type;
                                    } catch (err) {
                                        console.error(err);
                                        addToast("Erro ao enviar arquivo", "error");
                                        setUploading(false);
                                        return;
                                    }
                                }

                                const myProfData = professionals.find(p => p.id === linkedProfId);
                                const myName = userRole === 'admin' && !linkedProfId ? 'Administração' : (myProfData?.name || 'Profissional');

                                await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'interactions'), {
                                    patientId: selPat.id,
                                    professionalId: linkedProfId || 'admin',
                                    professionalName: myName,
                                    type: isTask ? 'task' : 'message',
                                    content: content,
                                    attachmentUrl,
                                    attachmentName,
                                    attachmentType,
                                    date: new Date().toISOString(),
                                    status: 'pending',
                                    sender: 'professional'
                                });
                                e.target.reset();
                                setUploading(false);
                            }} className="flex items-end gap-2">
                                
                                <div className="flex-1 bg-white rounded-2xl flex flex-col border border-gray-300 shadow-sm overflow-hidden focus-within:border-teal-500 transition-all relative">
                                    <textarea name="content" rows="1" className="w-full p-3 pl-12 resize-none outline-none text-sm max-h-32" placeholder="Digite uma mensagem..." onInput={(e)=>{e.target.style.height='auto'; e.target.style.height=e.target.scrollHeight+'px'}}></textarea>
                                    
                                    {/* Botão de Clipe Dentro da Caixa */}
                                    <label className="absolute bottom-2 left-2 cursor-pointer text-gray-400 hover:text-teal-600 p-1 rounded-full hover:bg-gray-100 transition-colors">
                                        <Paperclip size={20}/>
                                        <input type="file" name="fileInput" className="hidden" onChange={(e)=>{
                                            if(e.target.files[0]) addToast(`Arquivo selecionado: ${e.target.files[0].name}`, "info");
                                        }}/>
                                    </label>
                                </div>

                                <label className="cursor-pointer group relative p-3 rounded-full hover:bg-gray-200 transition-colors" title="Marcar como Tarefa">
                                    <input type="checkbox" name="isTask" className="peer hidden" />
                                    <Star size={24} className="text-gray-400 peer-checked:text-orange-500 peer-checked:fill-orange-500 transition-colors"/>
                                </label>

                                <button disabled={uploading} className="bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white p-3 rounded-full shadow-md transition-transform active:scale-95 flex items-center justify-center">
                                    {uploading ? <RefreshCw size={20} className="animate-spin"/> : <Send size={20} className="ml-0.5"/>}
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                

                {activeInnerTab === 'app_history' && (
                    <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 text-gray-600 font-bold">
                                    <tr><th className="p-3">Data</th><th className="p-3">Hora</th><th className="p-3">Profissional</th><th className="p-3">Serviço</th><th className="p-3">Valor</th><th className="p-3">Status</th></tr>
                                </thead>
                                <tbody>
                                    {appointments.filter(a => a.patientId === selPat?.id && (userRole === 'admin' || a.professionalId === linkedProfId)).sort((a, b) => new Date(b.date) - new Date(a.date)).map(a => (
                                        <tr key={a.id} className="border-b hover:bg-gray-50">
                                            <td className="p-3">{formatDate(a.date)}</td><td className="p-3 font-bold">{a.time}</td><td className="p-3">{professionals.find(p => p.id === a.professionalId)?.name}</td><td className="p-3">{services.find(s => s.id === a.serviceId)?.name}</td><td className="p-3">{userRole === 'admin' ? formatCurrency(a.value) : '---'}</td><td className="p-3"><span className={`px-2 py-1 rounded text-xs font-bold ${STATUS_COLORS[a.status]?.bg} ${STATUS_COLORS[a.status]?.text}`}>{STATUS_COLORS[a.status]?.label}</span></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
                
                {activeInnerTab === 'history' && (
                    <div className="flex flex-col h-full">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-lg text-slate-800">Evolução Clínica (Histórico Completo)</h3>
                            <div className="flex gap-3">
                                <button onClick={()=>generatePDF(`Prontuario_${selPat.name}`, clinic, logoBase64, (doc, y, w) => { const evos = evolutions.filter(e=>e.patientId===selPat.id).sort((a,b)=>new Date(a.date)-new Date(b.date)); evos.forEach(e => { doc.setFillColor(245); doc.rect(14, y, w-28, 8, 'F'); doc.setFontSize(10); doc.setFont("helvetica", "bold"); doc.text(`${formatDate(e.date)} - ${e.professional}`, 16, y+5); y+=10; doc.setFont("helvetica", "normal"); const lines = doc.splitTextToSize(e.content, w-32); doc.text(lines, 16, y); y += (lines.length * 5) + 5; if (y > 270) { doc.addPage(); y=20; } }); })} className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex gap-2 items-center text-sm font-medium shadow-sm"><Printer size={16}/> PDF Prontuário</button>
                                <button onClick={()=>setEvoModal({patientId: selPat.id, professional: '', date: new Date().toISOString().split('T')[0], status:'draft', content: ''})} className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 flex gap-2 items-center text-sm font-bold shadow-sm"><Plus size={16}/> Nova Evolução</button>
                            </div>
                        </div>
                        <div className="space-y-4">
                            {/* Filtra evoluções deste paciente */}
                            {evolutions.filter(e=>e.patientId===selPat.id).sort((a,b)=>new Date(b.date)-new Date(a.date)).map(evo => {
                                // VERIFICAÇÃO DE SEGURANÇA: Só pode editar se for Admin OU se for o Dono da Evolução
                                // (Compara ID do profissional logado com o ID salvo na evolução)
                                const canEdit = userRole === 'admin' || (evo.professionalId === linkedProfId);

                                return (
                                    <div key={evo.id} className={`p-6 border rounded-xl shadow-sm transition-all group relative ${canEdit ? 'bg-white border-gray-200' : 'bg-slate-50 border-slate-100'}`}>
                                        <div className="flex justify-between mb-3 items-center">
                                            <div className="flex items-center gap-3">
                                                <span className="font-bold text-teal-700 text-lg">{formatDate(evo.date)}</span>
                                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded border font-medium flex items-center gap-1">
                                                    <User size={12}/> {evo.professional} {/* Nome do Profissional */}
                                                </span>
                                                {evo.status === 'locked' && <Lock size={14} className="text-gray-400" title="Registro Finalizado"/>}
                                            </div>
                                            
                                            {/* SÓ MOSTRA AÇÕES SE FOR O AUTOR OU ADMIN */}
                                            {canEdit && (
                                                <div className="flex gap-2">
                                                    {evo.status !== 'locked' && <button onClick={()=>setEvoModal(evo)} className="text-teal-600 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-teal-50 rounded"><Edit3 size={18}/></button>}
                                                    {evo.status !== 'locked' && <button onClick={()=>{ if(window.confirm("Excluir evolução?")) deleteDoc(doc(db,'artifacts',appId,'public','data','evolutions',evo.id)) }} className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-50 rounded"><Trash2 size={18}/></button>}
                                                </div>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">{evo.content}</p>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}
                {activeInnerTab === 'assessment' && (<div className="flex flex-col min-h-full"><div className="flex justify-between items-center mb-6"><h3 className="font-bold text-lg text-slate-800">Protocolos de Avaliação</h3><button onClick={()=>setAssessModal({type:'Triagem Inicial'})} className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 flex gap-2 items-center text-sm font-bold shadow-sm"><ClipboardList size={16}/> Nova Avaliação</button></div><div className="space-y-4">{assessments.filter(a=>a.patientId===selPat.id).length === 0 ? (<div className="text-center py-12 text-gray-400 bg-white border border-dashed border-gray-300 rounded-xl"><Activity size={48} className="mx-auto mb-2 opacity-20"/><p>Nenhuma avaliação registrada.</p></div>) : (assessments.filter(a=>a.patientId===selPat.id).map(a=>(<div key={a.id} className="flex items-center justify-between p-4 border rounded-lg bg-white shadow-sm hover:shadow-md transition-all"><div><p className="font-bold text-teal-800">{a.type}</p><p className="text-xs text-gray-500 mt-1">{formatDate(a.date.split('T')[0])} • {a.professional}</p></div><div className="flex gap-2"><button onClick={()=>printAssessment(a)} className="p-2 border rounded hover:bg-gray-100 text-gray-600" title="Imprimir"><Printer size={16}/></button><button onClick={()=>setAssessModal(a)} className="px-3 py-1 border rounded text-sm hover:bg-gray-50 text-gray-700 font-medium">Ver / Editar</button>{userRole === 'admin' && <button onClick={()=>deleteAssessment(a.id)} className="p-2 border border-red-100 text-red-500 rounded hover:bg-red-50"><Trash2 size={16}/></button>}</div></div>)))}</div></div>)}
                
                {/* --- ABA DE DOCUMENTOS (COM LIXEIRA) --- */}
                {activeInnerTab === 'docs' && (
                    <div className="card shadow-none border-0 bg-transparent">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-lg text-slate-800">Arquivos & Documentos</h3>
                            <label className="btn-primary cursor-pointer flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 font-bold text-sm shadow-sm">
                                <Upload size={16}/> Upload
                                <input type="file" className="hidden" onChange={(e)=>handleFileUpload(e, 'doc')}/>
                            </label>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {selPat.documents?.filter(d => d.type !== 'photo').map((doc, idx) => (
                                <div key={idx} className="flex items-center justify-between p-4 bg-white border rounded-xl shadow-sm hover:shadow-md transition-all">
                                    <div className="flex items-center gap-3 overflow-hidden">
                                        <div className="bg-blue-100 p-2 rounded-lg text-blue-600"><FileIcon size={20}/></div>
                                        <div className="flex flex-col truncate">
                                            <span className="text-sm font-bold text-gray-700 truncate">{doc.name}</span>
                                            <span className="text-xs text-gray-400">{formatDate(doc.date)}</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <a href={doc.url} target="_blank" rel="noreferrer" className="text-gray-400 hover:text-teal-600 p-2 rounded hover:bg-gray-50" title="Baixar">
                                            <Download size={18}/>
                                        </a>
                                        {/* Botão de Excluir */}
                                        <button onClick={() => handleDeleteFile(doc)} className="text-red-300 hover:text-red-500 p-2 rounded hover:bg-red-50" title="Excluir Arquivo">
                                            <Trash2 size={18}/>
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {(!selPat.documents || selPat.documents.filter(d => d.type !== 'photo').length === 0) && (
                                <p className="col-span-2 text-center text-gray-400 py-10 bg-white border border-dashed rounded-xl">Nenhum arquivo anexado.</p>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {assessModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setAssessModal(null)}></div>
                    <div className="bg-white rounded-xl w-full max-w-3xl shadow-2xl relative flex flex-col max-h-[90vh]">
                        <div className="flex justify-between items-center p-6 border-b shrink-0"><h3 className="font-bold text-xl text-teal-800 flex items-center gap-2"><Stethoscope/> Avaliação Multidisciplinar</h3><button onClick={()=>setAssessModal(null)}><X/></button></div>
                        <div className="p-6 overflow-y-auto">
                            <form onSubmit={handleSaveAssessment} className="space-y-8">
                                <input type="hidden" name="type" value="Avaliação de Desenvolvimento" />
                                <input type="hidden" name="professional" value="Terapeuta Ocupacional" />
                                {/* (Campos do formulário de avaliação mantidos iguais) */}
                                <div className="bg-slate-50 p-5 rounded-xl border"><h4 className="font-bold text-gray-700 mb-4 flex items-center gap-2"><Baby size={18}/> Anamnese & Histórico</h4><div className="grid grid-cols-1 md:grid-cols-2 gap-4"><div className="col-span-2"><label className="label-text">Queixa Principal</label><textarea name="queixa" className="input-field" rows="2" defaultValue={assessModal.queixa}></textarea></div><div><label className="label-text">Gestação/Parto</label><input name="gestacao" className="input-field" placeholder="Ex: Termo, Cesárea" defaultValue={assessModal.gestacao}/></div><div><label className="label-text">Peso/Altura Nasc.</label><input name="medidas" className="input-field" defaultValue={assessModal.medidas}/></div><div className="col-span-2"><label className="label-text">Histórico Médico (Doenças/Cirurgias)</label><textarea name="medico" className="input-field" rows="2" defaultValue={assessModal.medico}></textarea></div></div></div>
                                <div className="bg-slate-50 p-5 rounded-xl border"><h4 className="font-bold text-gray-700 mb-4 flex items-center gap-2"><Activity size={18}/> Marcos do Desenvolvimento (Idade em Meses/Anos)</h4><div className="grid grid-cols-2 md:grid-cols-4 gap-4">{['Sustentou cabeça', 'Rolou', 'Sentou s/ apoio', 'Engatinhou', 'Andou s/ apoio', 'Primeiras palavras', 'Frases curtas', 'Desfralde'].map(m => (<div key={m} className="flex flex-col"><label className="text-xs font-bold text-gray-500 mb-1">{m}</label><input name={`marco_${m}`} className="input-field h-8 text-sm" placeholder="Idade/Obs" defaultValue={assessModal[`marco_${m}`] || ''} /></div>))}</div></div>
                                <div className="bg-slate-50 p-5 rounded-xl border"><h4 className="font-bold text-gray-700 mb-4 flex items-center gap-2"><Clock size={18}/> Informações sobre a Rotina</h4><div className="grid grid-cols-1 md:grid-cols-2 gap-4"><div><label className="label-text">Rotina de Sono</label><textarea name="rotina_sono" className="input-field" rows="3" defaultValue={assessModal.rotina_sono} placeholder="Horários, qualidade..."></textarea></div><div><label className="label-text">Alimentação</label><textarea name="rotina_alimentacao" className="input-field" rows="3" defaultValue={assessModal.rotina_alimentacao} placeholder="Seletividade, horários..."></textarea></div><div><label className="label-text">Rotina Escolar</label><textarea name="rotina_escola" className="input-field" rows="3" defaultValue={assessModal.rotina_escola} placeholder="Adaptação, comportamento..."></textarea></div><div><label className="label-text">Lazer & Família</label><textarea name="rotina_familia" className="input-field" rows="3" defaultValue={assessModal.rotina_familia} placeholder="Brincadeiras, telas..."></textarea></div></div></div>
                                <div><label className="label-text">Conclusão e Plano Terapêutico</label><textarea name="conclusao" className="input-field w-full" rows="4" defaultValue={assessModal.conclusao}></textarea></div>
                                <div className="flex justify-end gap-3 pt-4 border-t"><button type="button" onClick={()=>setAssessModal(null)} className="btn-secondary px-6">Cancelar</button><button type="submit" className="btn-primary px-8 text-lg">Salvar Avaliação</button></div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- FINANCEIRO COMPLETO (COM DESCRIÇÃO NF + DESPESAS + PRIVACIDADE) ---
const Finance = ({ appointments, subleases, patients, professionals, services, db, appId, logAction, logoBase64, clinic, addToast, userRole, linkedProfId }) => {
    const [tab, setTab] = useState('clinical'); 
    const [month, setMonth] = useState(new Date().getMonth());
    const [year, setYear] = useState(new Date().getFullYear());
    const [expenses, setExpenses] = useState([]); 
    const [viewDetail, setViewDetail] = useState('summary');
    const [showBacklog, setShowBacklog] = useState(false);
    
    // Filtro inicia com o ID do usuário (se houver) para ele ver suas contas primeiro.
    const [adminFilterProf, setAdminFilterProf] = useState(linkedProfId || ''); 

    // Privacidade
    const isPrivacyMask = userRole === 'admin' && adminFilterProf !== '' && adminFilterProf !== linkedProfId;

    useEffect(() => {
        const q = query(collection(db, 'artifacts', appId, 'public', 'data', 'expenses'));
        const unsub = onSnapshot(q, (snap) => setExpenses(snap.docs.map(d => ({id: d.id, ...d.data()}))));
        return unsub;
    }, [db, appId]);

    // --- 1. FILTRAGEM DE ATENDIMENTOS ---
    const accessibleApps = appointments.filter(a => {
        if (userRole === 'professional') return a.professionalId === linkedProfId;
        if (userRole === 'admin') {
            if (adminFilterProf) return a.professionalId === adminFilterProf;
            return a.professionalId === linkedProfId || !a.professionalId; 
        }
        return false; 
    });

    const activeApps = accessibleApps.filter(a => {
        if (a.status !== 'realizado' && a.status !== 'faturado') return false;
        if (showBacklog) {
            const startOfSelectedMonth = `${year}-${String(Number(month) + 1).padStart(2, '0')}-01`;
            return a.invoiceStatus !== 'billed' && a.date < startOfSelectedMonth;
        } else {
            const parts = a.date.split('-');
            return parseInt(parts[1]) - 1 === Number(month) && parseInt(parts[0]) === Number(year);
        }
    });

    const revenueTotal = activeApps.reduce((acc, c) => acc + (Number(c.value)||0), 0);
    
    // --- 2. SUBLOCAÇÕES ---
    const activeSubleases = subleases.filter(s => {
        const parts = s.date.split('-');
        const isDateMatch = parseInt(parts[1]) - 1 === Number(month) && parseInt(parts[0]) === Number(year);
        if (userRole === 'professional') return isDateMatch && s.professionalId === linkedProfId;
        if (userRole === 'admin') {
            if (adminFilterProf) return isDateMatch && s.professionalId === adminFilterProf;
            return isDateMatch;
        }
        return isDateMatch;
    });
    const subTotal = activeSubleases.reduce((acc, c) => acc + (Number(c.value)||0), 0);

    // --- 3. DESPESAS ---
    const showAdminFinancials = userRole === 'admin' && (!adminFilterProf || adminFilterProf === linkedProfId);
    
    const currentExpenses = showAdminFinancials ? expenses.filter(e => {
        const parts = e.date.split('-');
        return parseInt(parts[1]) - 1 === Number(month) && parseInt(parts[0]) === Number(year);
    }) : [];
    const expenseTotal = currentExpenses.reduce((acc, c) => acc + (Number(c.value)||0), 0);
    
    const netResult = (userRole === 'admin' && (!adminFilterProf || adminFilterProf === linkedProfId))
        ? (revenueTotal + subTotal) - expenseTotal
        : revenueTotal - subTotal;

    const displayValue = (val) => isPrivacyMask ? '---' : formatCurrency(val);

    // --- HANDLERS ---
    const toggleBillStatus = async (groupApps, isCurrentlyBilled) => {
        if(isPrivacyMask) return alert("Ação restrita.");
        if(!window.confirm(isCurrentlyBilled ? "Reabrir faturamento?" : "Confirmar emissão de nota?")) return;
        const batch = writeBatch(db);
        const newStatus = isCurrentlyBilled ? null : 'billed'; 
        groupApps.forEach(app => batch.update(doc(db, 'artifacts', appId, 'public', 'data', 'appointments', app.id), { invoiceStatus: newStatus }));
        await batch.commit();
        if(addToast) addToast("Status atualizado!", "success");
        if(showBacklog && newStatus === 'billed') setTimeout(() => { if(activeApps.length <= groupApps.length) setShowBacklog(false); }, 500);
    };

    const handleAddSublease = async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); const pName = professionals.find(p => p.id === d.professionalId)?.name; await addDoc(collection(db,'artifacts',appId,'public','data','subleases'),{...d, professionalName: pName}); e.target.reset(); };
    const delSub = async (id) => { if(window.confirm("Excluir?")) await deleteDoc(doc(db,'artifacts',appId,'public','data','subleases',id)); };
    const handleAddExpense = async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'expenses'), d); e.target.reset(); addToast("Despesa salva!"); };
    const deleteExpense = async (id) => { if(window.confirm("Excluir?")) await deleteDoc(doc(db,'artifacts',appId,'public','data','expenses',id)); };

    const handleExportExcel = () => { /* Mantido igual */ }; // (Pode manter o código anterior ou simplificar)
    const handleExportPDF = () => { /* Mantido igual */ }; // (Pode manter o código anterior)

    const consolidatedByService = activeApps.reduce((acc, curr) => {
        const sName = services.find(s=>s.id===curr.serviceId)?.name || 'Outros';
        if(!acc[sName]) acc[sName] = 0; acc[sName] += Number(curr.value || 0); return acc;
    }, {});

    // --- RELATÓRIO CONSOLIDADO COM DESCRIÇÃO NF ---
    const ConsolidatedReport = () => {
        const grouped = activeApps.reduce((acc, app) => {
            const pid = app.patientId;
            const patient = patients.find(p => p.id === pid) || { name: 'Desconhecido', guardianName: 'Não informado' };
            if(!acc[pid]) acc[pid] = { patient, apps: [], total: 0 };
            acc[pid].apps.push(app);
            acc[pid].total += Number(app.value || 0);
            return acc;
        }, {});
        const sortedGroups = Object.values(grouped).sort((a, b) => (a.patient.name || '').localeCompare(b.patient.name || ''));

        // Função para gerar o texto da NF
        const generateNFText = (group) => {
            const uniqueServices = [...new Set(group.apps.map(a => services.find(s=>s.id===a.serviceId)?.name))].join(', ');
            const days = group.apps.map(a => a.date.split('-')[2]).sort().join(', ');
            const mName = new Date(0, month).toLocaleDateString('pt-BR', {month:'long'});
            return `Serviços de ${uniqueServices} prestados a ${group.patient.name}. Dias: ${days}. Ref: ${mName}/${year}.`;
        };

        const copyText = (text) => {
            navigator.clipboard.writeText(text);
            addToast("Copiado!", "success");
        };

        const generateIndividualPDF = (group) => {
             const mName = new Date(0, month).toLocaleDateString('pt-BR', {month:'long'});
             generatePDF(`Extrato_${group.patient.name}`, clinic, logoBase64, (doc, y, w) => {
                 doc.text("DEMONSTRATIVO", 14, y); y+=10; doc.text(`Paciente: ${group.patient.name}`, 14, y); y+=15;
                 doc.autoTable({ startY: y, head: [['Data', 'Serviço', 'Valor']], body: group.apps.map(a => [formatDate(a.date), services.find(s=>s.id===a.serviceId)?.name, displayValue(a.value)]) });
             });
        }

        return (
            <div className="space-y-4">
                {isPrivacyMask && <div className="bg-blue-50 p-4 rounded-xl text-blue-700 text-sm mb-4 border border-blue-100 font-bold text-center">🔒 Modo de Privacidade Ativo</div>}
                {sortedGroups.map((group, idx) => {
                    const allBilled = group.apps.every(a => a.invoiceStatus === 'billed');
                    const nfText = generateNFText(group);
                    
                    return (
                        <div key={idx} className="border rounded-xl p-4 shadow-sm bg-white border-gray-200">
                            {/* Cabeçalho do Card */}
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <div className="flex items-center gap-2">
                                        {!allBilled && <AlertCircle size={16} className="text-orange-500"/>}
                                        <h4 className="font-bold text-gray-800">{group.patient.name}</h4>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">Resp: {group.patient.guardianName} • {group.apps.length} atendimentos</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-slate-700 text-lg">{displayValue(group.total)}</p>
                                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${allBilled ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>{allBilled ? 'Nota Emitida' : 'Pendente NF'}</span>
                                </div>
                            </div>

                            {/* Caixa de Descrição NF (RESTAURADA) */}
                            <div className="bg-slate-50 border border-slate-200 rounded p-3 mb-4">
                                <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Descrição para NF:</p>
                                <p className="text-sm text-slate-600 font-mono leading-tight">{nfText}</p>
                            </div>

                            {/* Botões de Ação */}
                            <div className="flex gap-2 justify-end border-t pt-3 flex-wrap">
                                <button onClick={() => generateIndividualPDF(group)} className="btn-secondary text-xs py-1.5 flex gap-1"><Printer size={14}/> Gerar PDF (Histórico)</button>
                                <button onClick={() => copyText(nfText)} className="btn-secondary text-xs py-1.5 flex gap-1"><Copy size={14}/> Copiar Texto</button>
                                {!isPrivacyMask && (
                                    <button onClick={() => toggleBillStatus(group.apps, allBilled)} className={`btn-primary text-xs py-1.5 flex gap-1 ${allBilled ? 'bg-gray-500 border-gray-500' : 'bg-teal-600 border-teal-600'}`}>
                                        {allBilled ? <RotateCcw size={14}/> : <CheckCircle size={14}/>} {allBilled ? 'Reabrir' : 'Dar Baixa'}
                                    </button>
                                )}
                            </div>
                        </div>
                    )
                })}
                {sortedGroups.length === 0 && <p className="text-center text-gray-400 py-10">Nenhum registro encontrado para esta visão.</p>}
            </div>
        )
    }

    return (
        <div className="p-6 animate-fade-in">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">Financeiro {showBacklog && <span className="text-sm bg-orange-100 text-orange-700 px-2 py-1 rounded border border-orange-200">Modo: Pendências</span>}</h2>
            
            {/* Filtros e Controles */}
            {!showBacklog && (
                <div className="flex flex-wrap gap-4 items-center mb-6 bg-gray-50 p-3 rounded-lg w-fit border border-gray-200">
                    <div className="flex gap-2">
                        <select value={month} onChange={e=>setMonth(e.target.value)} className="input-field w-32 py-1 text-sm font-bold">{Array.from({length:12}).map((_,i)=><option key={i} value={i}>{new Date(0,i).toLocaleDateString('pt-BR',{month:'long'})}</option>)}</select>
                        <input type="number" value={year} onChange={e=>setYear(e.target.value)} className="input-field w-20 py-1 text-sm font-bold"/>
                    </div>
                    {userRole === 'admin' && (
                        <>
                            <div className="h-8 w-px bg-gray-300 mx-2 hidden md:block"></div>
                            <select value={adminFilterProf} onChange={e=>setAdminFilterProf(e.target.value)} className="input-field w-64 py-1 text-sm font-bold text-teal-800 border-teal-200 bg-teal-50">
                                <option value="">🏢 Caixa da Clínica (Aluguéis)</option>
                                {professionals.map(p => <option key={p.id} value={p.id}>👤 {p.name.split(' ')[0]} (Profissional)</option>)}
                            </select>
                        </>
                    )}
                </div>
            )}
            
            {/* Cards de Resumo */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className={`bg-white p-4 rounded-xl border border-slate-200 shadow-sm ${!adminFilterProf && userRole === 'admin' ? 'opacity-50 grayscale' : ''}`}>
                    <p className="text-xs text-gray-500 uppercase font-bold">Atendimentos (Mês)</p>
                    <p className="text-xl font-bold text-teal-600">{!adminFilterProf && userRole === 'admin' ? '---' : displayValue(revenueTotal)}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <p className="text-xs text-gray-500 uppercase font-bold">{(!adminFilterProf && userRole === 'admin') ? 'Receita Aluguéis' : 'Aluguel a Pagar'}</p>
                    <p className={`text-xl font-bold ${(!adminFilterProf && userRole === 'admin') ? 'text-blue-600' : 'text-red-500'}`}>{formatCurrency(subTotal)}</p>
                </div>
                {showAdminFinancials && (
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                        <p className="text-xs text-gray-500 uppercase font-bold">(-) Despesas Clínicas</p>
                        <p className="text-xl font-bold text-red-500">{formatCurrency(expenseTotal)}</p>
                    </div>
                )}
                {!isPrivacyMask && (
                    <div className={`p-4 rounded-xl border shadow-sm ${netResult >= 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                        <p className="text-xs uppercase font-bold text-gray-600">Líquido</p>
                        <p className={`text-2xl font-black ${netResult >= 0 ? 'text-green-700' : 'text-red-700'}`}>{formatCurrency(netResult)}</p>
                    </div>
                )}
            </div>

            {/* Abas */}
            <div className="flex gap-4 border-b mb-6 overflow-x-auto">
                <button onClick={()=>setTab('clinical')} className={`px-4 py-2 font-bold whitespace-nowrap ${tab==='clinical'?'text-teal-600 border-b-2 border-teal-600':'text-gray-400'}`}>Visão Geral</button>
                <button onClick={()=>setTab('consolidated')} className={`px-4 py-2 font-bold whitespace-nowrap ${tab==='consolidated'?'text-teal-600 border-b-2 border-teal-600':'text-gray-400'}`}>Por Paciente</button>
                {!showBacklog && <button onClick={()=>setTab('sublease')} className={`px-4 py-2 font-bold whitespace-nowrap ${tab==='sublease'?'text-blue-600 border-b-2 border-blue-600':'text-gray-400'}`}>{(!adminFilterProf && userRole === 'admin') ? 'Gestão de Aluguéis' : 'Meus Aluguéis'}</button>}
                {showAdminFinancials && !showBacklog && !isPrivacyMask && <button onClick={()=>setTab('expenses')} className={`px-4 py-2 font-bold whitespace-nowrap ${tab==='expenses'?'text-red-600 border-b-2 border-red-600':'text-gray-400'}`}>Despesas da Clínica</button>}
            </div>

            {/* Conteúdo: Visão Geral */}
            {tab === 'clinical' && (
                <div className="card p-0 overflow-hidden">
                     {viewDetail === 'detailed' ? (
                         <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-white text-gray-600 border-b sticky top-0 hidden md:table-header-group"><tr><th className="p-3">Data</th><th className="p-3">Paciente</th><th className="p-3">Serviço</th><th className="p-3 text-right">Valor</th><th className="p-3 text-center">Status</th></tr></thead>
                                <tbody className="block md:table-row-group">
                                    {activeApps.map(a=>(
                                        <tr key={a.id} className="hover:bg-slate-50 border-b md:border-b-0 flex flex-col md:table-row p-4 md:p-0 mb-4 md:mb-0 bg-white md:bg-transparent rounded-xl md:rounded-none shadow-sm md:shadow-none border border-slate-100 md:border-none">
                                            <td className="p-1 md:p-3 flex justify-between md:table-cell"><span className="md:hidden font-bold text-gray-400 text-xs">DATA:</span>{formatDate(a.date)}</td>
                                            <td className="p-1 md:p-3 flex justify-between md:table-cell"><span className="md:hidden font-bold text-gray-400 text-xs">PACIENTE:</span>{patients.find(p=>p.id===a.patientId)?.name}</td>
                                            <td className="p-1 md:p-3 flex justify-between md:table-cell"><span className="md:hidden font-bold text-gray-400 text-xs">SERVIÇO:</span>{services.find(s=>s.id===a.serviceId)?.name}</td>
                                            <td className="p-1 md:p-3 flex justify-between md:table-cell md:text-right"><span className="md:hidden font-bold text-gray-400 text-xs">VALOR:</span><span className="font-bold text-teal-600">{displayValue(a.value)}</span></td>
                                            <td className="p-1 md:p-3 flex justify-between md:table-cell md:text-center"><span className="md:hidden font-bold text-gray-400 text-xs">STATUS:</span>{a.invoiceStatus==='billed'?<span className="text-[10px] bg-green-100 text-green-700 px-2 py-1 rounded font-bold">Emitida</span>:<span className="text-[10px] bg-orange-100 text-orange-700 px-2 py-1 rounded font-bold">Pendente</span>}</td>
                                        </tr>
                                    ))}
                                    {activeApps.length === 0 && <tr><td colSpan="5" className="p-6 text-center text-gray-400">{(!adminFilterProf && userRole === 'admin') ? 'Visão Caixa da Clínica: Nenhum atendimento direto.' : 'Nenhum atendimento no período.'}</td></tr>}
                                </tbody>
                            </table>
                         </div>
                     ) : (
                        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                            {Object.entries(consolidatedByService).map(([svc, val]) => (
                                <div key={svc} className="p-4 border rounded-xl bg-white shadow-sm flex flex-col items-center justify-center">
                                    <p className="text-gray-500 text-xs font-bold uppercase mb-1">{svc}</p>
                                    <p className="text-xl font-bold text-slate-800">{displayValue(val)}</p>
                                </div>
                            ))}
                            {Object.keys(consolidatedByService).length === 0 && <p className="col-span-3 text-center text-gray-400">Sem dados para resumo.</p>}
                        </div>
                     )}
                     <div className="p-4 bg-gray-50 border-t flex justify-between items-center">
                        <div className="flex gap-2"><button onClick={()=>setViewDetail('summary')} className={`px-3 py-1 rounded text-xs font-bold ${viewDetail==='summary'?'bg-teal-600 text-white':'bg-white border'}`}>Resumo</button><button onClick={()=>setViewDetail('detailed')} className={`px-3 py-1 rounded text-xs font-bold ${viewDetail==='detailed'?'bg-teal-600 text-white':'bg-white border'}`}>Lista</button></div>
                        <div className="flex gap-2"><button onClick={handleExportExcel} className="btn-secondary text-xs flex items-center gap-2"><FileSpreadsheet size={14}/> Excel</button><button onClick={handleExportPDF} className="btn-secondary text-xs flex items-center gap-2"><Printer size={14}/> PDF</button></div>
                     </div>
                </div>
            )}

            {tab === 'consolidated' && <ConsolidatedReport />}

            {tab === 'expenses' && showAdminFinancials && (
                <div className="card p-6">
                    <h3 className="font-bold text-slate-700 mb-4">Despesas Fixas da Clínica</h3>
                    <form onSubmit={handleAddExpense} className="flex gap-4 items-end flex-wrap mb-6 bg-slate-50 p-4 rounded-xl border">
                        <div className="flex-1"><label className="label-text">Descrição</label><input required name="description" className="input-field"/></div>
                        <div className="w-32"><label className="label-text">Valor</label><input required type="number" step="0.01" name="value" className="input-field"/></div>
                        <div className="w-32"><label className="label-text">Data</label><input required type="date" name="date" className="input-field"/></div>
                        <button className="btn-primary bg-red-600 border-red-600">Salvar</button>
                    </form>
                    <table className="w-full text-sm text-left"><tbody className="divide-y">{currentExpenses.map(e=>(<tr key={e.id}><td className="p-3">{formatDate(e.date)}</td><td className="p-3">{e.description}</td><td className="p-3 text-right text-red-600">-{formatCurrency(e.value)}</td><td className="p-3 text-right"><button onClick={()=>deleteExpense(e.id)}><Trash2 size={16} className="text-gray-400 hover:text-red-500"/></button></td></tr>))}</tbody></table>
                </div>
            )}

            {tab === 'sublease' && !showBacklog && (
                <div className="card p-6">
                    <h3 className="font-bold mb-4 flex items-center gap-2">{(!adminFilterProf && userRole === 'admin') ? <><TrendingUp size={20} className="text-blue-600"/> Receita de Sublocações (Todos)</> : <><TrendingDown size={20} className="text-red-500"/> Aluguéis a Pagar</>}</h3>
                    {userRole === 'admin' && (
                        <form onSubmit={handleAddSublease} className="flex gap-4 mb-6 items-end bg-gray-50 p-4 rounded border flex-wrap">
                            <div className="w-full md:w-auto md:flex-1"><label className="label-text">Descrição</label><input name="description" placeholder="Ex: Sala 01" className="input-field w-full" required/></div>
                            <div className="w-full md:w-48"><label className="label-text">Profissional</label><select name="professionalId" className="input-field w-full" required><option value="">Selecione...</option>{professionals.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
                            <div className="w-32"><label className="label-text">Data</label><input type="date" name="date" className="input-field w-full" required/></div>
                            <div className="w-32"><label className="label-text">Valor (R$)</label><input type="number" name="value" placeholder="0.00" step="0.01" className="input-field w-full" required/></div>
                            <button className="btn-primary">Lançar</button>
                        </form>
                    )}
                    <table className="w-full text-sm">
                        <thead className="bg-gray-100 text-gray-500 font-bold"><tr><th className="p-3 text-left">Data</th><th className="p-3 text-left">Descrição</th>{userRole === 'admin' && <th className="p-3 text-left">Profissional</th>}<th className="p-3 text-right">Valor</th>{userRole === 'admin' && <th className="p-3 text-right">Ação</th>}</tr></thead>
                        <tbody className="divide-y">
                            {activeSubleases.map(s=>(<tr key={s.id}><td className="p-3">{formatDate(s.date)}</td><td className="p-3">{s.description}</td>{userRole === 'admin' && <td className="p-3">{s.professionalName || '---'}</td>}<td className={`p-3 text-right font-bold ${(!adminFilterProf && userRole === 'admin') ? 'text-blue-600' : 'text-red-500'}`}>{(!adminFilterProf && userRole === 'admin') ? '+' : '-'}{formatCurrency(s.value)}</td>{userRole === 'admin' && <td className="p-3 text-right"><button onClick={()=>delSub(s.id)} className="text-red-400 hover:text-red-600"><Trash2 size={16}/></button></td>}</tr>))}
                            {activeSubleases.length === 0 && <tr><td colSpan="5" className="p-6 text-center text-gray-400">Nenhum registro.</td></tr>}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};


// --- SETTINGS (User Management & Configurations) ---
const SettingsView = ({ professionals, services, insurances, appUsers, clinic, systemLogs, db, appId, logAction, auth }) => {
    const [stTab, setStTab] = useState('users'); 
    const [editUser, setEditUser] = useState(null);
    const [editProf, setEditProf] = useState(null); // Edit State for Professionals
    const [editingItem, setEditingItem] = useState(null); // Generic Edit State for Services/Insurances

    // LISTA PADRÃO DE CATEGORIAS (Para garantir que Profissional e Serviço "falem a mesma língua")
    const CATEGORIES = [
        "Terapia Ocupacional",
        "Fonoaudiologia",
        "Psicologia",
        "Psicopedagogia",
        "Nutrição",
        "Fisioterapia",
        "Administrativo/Outros"
    ];

    // Reset editing when switching tabs
    useEffect(() => {
        setEditingItem(null);
        setEditProf(null);
        setEditUser(null);
    }, [stTab]);

    // Função genérica para salvar (Serviços, Convênios, Usuários)
    const handleSave = async (e, col) => { 
        e.preventDefault(); 
        const d = Object.fromEntries(new FormData(e.target)); 
        
        if(editingItem && editingItem.id) {
            await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', col, editingItem.id), d);
            logAction('Configurações', `Atualizou item em ${col}: ${editingItem.id}`);
            setEditingItem(null);
            alert("Atualizado com sucesso!");
        } else if (col === 'app_users' && !editUser) { // Novo usuário (app_users é tratado separado no handleUpdateUser se for edição)
             // Para novos usuários, a lógica de criação seria idealmente via Firebase Auth + Firestore, 
             // mas mantendo a estrutura simplificada do seu código:
             await addDoc(collection(db,'artifacts',appId,'public','data',col), d); 
             logAction('Configurações', `Adicionou novo item em ${col}`);
             alert("Adicionado com sucesso!");
        } else {
            await addDoc(collection(db,'artifacts',appId,'public','data',col), d); 
            logAction('Configurações', `Adicionou novo item em ${col}`);
            alert("Adicionado com sucesso!");
        }
        e.target.reset(); 
    };

    // Lógica Específica para Atualizar Profissional (Com Categoria)
    const handleUpdateProf = async (e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(e.target));
        if(editProf && editProf.id) {
            await updateDoc(doc(db,'artifacts',appId,'public','data','professionals',editProf.id), d);
            logAction('Configurações', `Atualizou profissional ${d.name}`);
            setEditProf(null);
            alert("Profissional atualizado!");
            e.target.reset();
        }
    };

    // Lógica Específica para Atualizar Usuário do App
    const handleUpdateUser = async (e) => {
        e.preventDefault();
        const d = Object.fromEntries(new FormData(e.target)); 
        if (editUser && editUser.id) {
            await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'app_users', editUser.id), d);
            logAction('Configurações', `Atualizou usuário ${d.email}`);
            setEditUser(null);
            alert("Usuário atualizado!");
        }
    };

    // Salvar Configurações da Clínica
    const handleSaveClinic = async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        // Mapeia os checkboxes
        const patientModules = {
            agenda: formData.get('mod_agenda') === 'on',
            activities: formData.get('mod_activities') === 'on',
            mood: formData.get('mod_mood') === 'on',
            docs: formData.get('mod_docs') === 'on',
            finance: formData.get('mod_finance') === 'on',
            history: formData.get('mod_history') === 'on',
            store: formData.get('mod_store') === 'on',
            meds: formData.get('mod_meds') === 'on',
            routine: formData.get('mod_routine') === 'on',
            school: formData.get('mod_school') === 'on',
        };

        const data = {
            name: formData.get('name'),
            cnpj: formData.get('cnpj'),
            address: formData.get('address'),
            logoUrl: formData.get('logoUrl'),
            patientModules: patientModules
        };

        try {
            if(clinic.id) await updateDoc(doc(db,'artifacts',appId,'public','data','clinic_settings',clinic.id), data);
            else await addDoc(collection(db,'artifacts',appId,'public','data','clinic_settings'), data);
            
            logAction('Configurações', 'Atualizou configurações e módulos do app');
            alert("Configurações salvas com sucesso!");
        } catch (error) {
            console.error("Erro ao salvar:", error);
            alert("Erro ao salvar configurações.");
        }
    };

    const del = async (col, id) => { 
        if(window.confirm('Excluir este item permanentemente?')) { 
            await deleteDoc(doc(db,'artifacts',appId,'public','data',col,id)); 
            logAction('Configurações', `Excluiu item de ${col} (ID: ${id})`); 
        } 
    };
    
    const sendReset = async (email) => {
        try {
            await sendPasswordResetEmail(auth, email);
            alert(`Email de redefinição enviado para ${email}`);
            logAction('Configurações', `Enviou reset de senha para ${email}`);
        } catch (err) {
            alert("Erro ao enviar email. Verifique se o email é válido.");
        }
    }

    return (
        <div className="p-6 animate-fade-in max-w-5xl">
            <h2 className="text-2xl font-bold mb-6">Configurações</h2>
            
            {/* Menu de Abas */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                {[{id:'users', label:'Usuários'}, {id:'services', label:'Serviços'}, {id:'insurances', label:'Convênios'}, {id:'professionals', label:'Profissionais'}, {id:'clinic', label:'Clínica'}].map(t=>(
                    <button key={t.id} onClick={()=>setStTab(t.id)} className={`px-4 py-2 rounded-lg font-bold whitespace-nowrap transition-colors ${stTab===t.id?'bg-teal-600 text-white shadow-md':'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'}`}>{t.label}</button>
                ))}
                <button onClick={()=>setStTab('logs')} className={`px-4 py-2 rounded-lg font-bold whitespace-nowrap flex items-center gap-2 transition-colors ${stTab==='logs'?'bg-slate-800 text-white shadow-md':'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'}`}><ShieldAlert size={16}/> Logs</button>
            </div>
            
            {/* --- ABA: LOGS DE SEGURANÇA --- */}
            {stTab === 'logs' && <div className="card p-0 overflow-hidden border border-slate-200 rounded-xl shadow-sm">
                <div className="bg-slate-50 p-4 border-b flex justify-between items-center">
                    <h3 className="font-bold text-slate-700 flex items-center gap-2"><Shield size={18}/> Auditoria de Sistema</h3>
                    <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded border">Últimos 100 registros</span>
                </div>
                <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-100 text-slate-600 font-bold sticky top-0">
                            <tr><th className="p-3">Data/Hora</th><th className="p-3">Usuário</th><th className="p-3">Ação</th><th className="p-3">Detalhes</th></tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {systemLogs.sort((a,b) => new Date(b.date) - new Date(a.date)).map(log => (
                                <tr key={log.id} className="hover:bg-slate-50">
                                    <td className="p-3 whitespace-nowrap text-gray-500">{new Date(log.date).toLocaleString('pt-BR')}</td>
                                    <td className="p-3 font-bold text-teal-700">{log.userEmail}</td>
                                    <td className="p-3"><span className="bg-gray-100 border px-2 py-1 rounded text-xs font-bold uppercase text-gray-600">{log.action}</span></td>
                                    <td className="p-3 text-gray-600 break-all max-w-md">{log.details}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>}

            {/* --- ABA: USUÁRIOS --- */}
            {stTab === 'users' && <div className="card p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
                <h3 className="font-bold mb-4 text-slate-700">{editUser ? 'Editar Usuário' : 'Novo Usuário / Acesso'}</h3>
                <form onSubmit={editUser ? handleUpdateUser : (e)=>handleSave(e,'app_users')} className="flex gap-4 mb-6 items-end flex-wrap bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <div className="flex-1 min-w-[200px]">
                        <label className="label-text">Email (Login)</label>
                        <input required name="email" type="email" defaultValue={editUser?.email} className="input-field w-full"/>
                    </div>
                    <div className="w-40">
                        <label className="label-text">Permissão</label>
                        <select name="role" defaultValue={editUser?.role} className="input-field w-full">
                            <option value="admin">Administrador</option>
                            <option value="professional">Profissional</option>
                        </select>
                    </div>
                    <div className="w-48">
                        <label className="label-text">Vincular Profissional</label>
                        <select name="professionalId" defaultValue={editUser?.professionalId} className="input-field w-full">
                            <option value="">Nenhum (Admin Geral)</option>
                            {professionals.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                    <div className="flex gap-2">
                        {editUser && <button type="button" onClick={()=>setEditUser(null)} className="btn-secondary">Cancelar</button>}
                        <button className="btn-primary">{editUser ? 'Atualizar' : 'Adicionar'}</button>
                    </div>
                </form>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left border rounded-lg overflow-hidden">
                        <thead className="bg-gray-50 text-gray-500 font-bold">
                            <tr><th className="p-3">Email</th><th className="p-3">Permissão</th><th className="p-3">Vínculo</th><th className="p-3 text-right">Ações</th></tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {appUsers.map(u => (
                                <tr key={u.id} className="hover:bg-gray-50">
                                    <td className="p-3 font-medium text-slate-700">{u.email}</td>
                                    <td className="p-3"><span className={`text-xs font-bold px-2 py-1 rounded uppercase ${u.role==='admin'?'bg-purple-100 text-purple-700':'bg-blue-100 text-blue-700'}`}>{u.role}</span></td>
                                    <td className="p-3 text-gray-500">{professionals.find(p=>p.id===u.professionalId)?.name || '-'}</td>
                                    <td className="p-3 text-right flex justify-end gap-2">
                                        <button onClick={()=>sendReset(u.email)} title="Redefinir Senha" className="p-1 text-yellow-500 hover:bg-yellow-50 rounded"><Key size={16}/></button>
                                        <button onClick={()=>setEditUser(u)} title="Editar" className="p-1 text-blue-500 hover:bg-blue-50 rounded"><Edit3 size={16}/></button>
                                        <button onClick={()=>del('app_users', u.id)} title="Excluir" className="p-1 text-red-500 hover:bg-red-50 rounded"><Trash2 size={16}/></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>}

            {/* --- ABA: SERVIÇOS (COM CATEGORIA) --- */}
            {stTab === 'services' && <div className="card p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-slate-700">{editingItem ? 'Editar Serviço' : 'Novo Serviço'}</h3>
                    {editingItem && <button onClick={()=>setEditingItem(null)} className="text-xs text-red-500 hover:underline">Cancelar Edição</button>}
                </div>
                <form key={editingItem?.id || 'new'} onSubmit={(e)=>handleSave(e,'services')} className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6 items-end bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <div className="md:col-span-5"><label className="label-text">Nome do Serviço</label><input required name="name" defaultValue={editingItem?.name} className="input-field w-full"/></div>
                    
                    {/* CAMPO DE CATEGORIA PARA SERVIÇOS */}
                    <div className="md:col-span-4">
                        <label className="label-text">Categoria (Restrição)</label>
                        <select name="category" required defaultValue={editingItem?.category || ''} className="input-field w-full">
                            <option value="">Selecione...</option>
                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>

                    <div className="md:col-span-2"><label className="label-text">Preço (R$)</label><input required name="price" type="number" step="0.01" defaultValue={editingItem?.price} className="input-field w-full"/></div>
                    <div className="md:col-span-1"><button className="btn-primary w-full flex justify-center"><Save size={18}/></button></div>
                </form>
                <div className="border rounded-lg overflow-hidden">
                    <ul className="divide-y divide-gray-100">
                        {services.map(s=>(
                            <li key={s.id} className="flex justify-between p-3 hover:bg-gray-50 items-center">
                                <div>
                                    <span className="font-bold text-slate-700">{s.name}</span>
                                    <div className="text-xs text-gray-500 flex gap-2">
                                        <span className="bg-gray-100 px-1.5 rounded">{s.category || 'Geral'}</span>
                                        <span>• {formatCurrency(s.price)}</span>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={()=>setEditingItem(s)} className="text-blue-500 hover:bg-blue-50 p-1.5 rounded"><Edit3 size={16}/></button>
                                    <button onClick={()=>del('services',s.id)} className="text-red-500 hover:bg-red-50 p-1.5 rounded"><Trash2 size={16}/></button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>}
            
            {/* --- ABA: CONVÊNIOS --- */}
            {stTab === 'insurances' && <div className="card p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-slate-700">{editingItem ? 'Editar Convênio' : 'Novo Convênio'}</h3>
                    {editingItem && <button onClick={()=>setEditingItem(null)} className="text-xs text-red-500 hover:underline">Cancelar Edição</button>}
                </div>
                <form key={editingItem?.id || 'new'} onSubmit={(e)=>handleSave(e,'insurances')} className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6 items-end bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <div className="md:col-span-9"><label className="label-text">Nome do Convênio</label><input required name="name" defaultValue={editingItem?.name} className="input-field w-full"/></div>
                    <div className="md:col-span-3"><label className="label-text">Valor Padrão (R$)</label><input required name="defaultPrice" type="number" step="0.01" defaultValue={editingItem?.defaultPrice} className="input-field w-full"/></div>
                    <div className="md:col-span-12 flex justify-end"><button className="btn-primary w-full md:w-auto">{editingItem ? 'Atualizar' : 'Adicionar'}</button></div>
                </form>
                <div className="border rounded-lg overflow-hidden">
                    <ul className="divide-y divide-gray-100">
                        {insurances.map(i=>(
                            <li key={i.id} className="flex justify-between p-3 hover:bg-gray-50 font-medium items-center">
                                <span className="text-slate-700">{i.name} <span className="text-gray-400 font-normal ml-2 text-sm">- {formatCurrency(i.defaultPrice)}</span></span> 
                                <div className="flex gap-2">
                                    <button onClick={()=>setEditingItem(i)} className="text-blue-500 hover:bg-blue-50 p-1.5 rounded"><Edit3 size={16}/></button>
                                    <button onClick={()=>del('insurances',i.id)} className="text-red-500 hover:bg-red-50 p-1.5 rounded"><Trash2 size={16}/></button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>}
            
            {/* --- ABA: PROFISSIONAIS (COM CATEGORIA) --- */}
            {stTab === 'professionals' && <div className="card p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-slate-700">{editProf ? 'Editar Profissional' : 'Novo Profissional'}</h3>
                    {editProf && <button onClick={()=>{setEditProf(null)}} className="text-xs text-red-500 hover:underline">Cancelar</button>}
                </div>
                
                <form onSubmit={editProf ? handleUpdateProf : (e)=>handleSave(e,'professionals')} className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6 items-end bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <div className="md:col-span-5"><label className="label-text">Nome Completo</label><input required name="name" defaultValue={editProf?.name} className="input-field w-full"/></div>
                    
                    {/* CAMPO DE CATEGORIA PARA PROFISSIONAIS */}
                    <div className="md:col-span-4">
                        <label className="label-text">Categoria (Área)</label>
                        <select name="category" required defaultValue={editProf?.category || ''} className="input-field w-full">
                            <option value="">Selecione...</option>
                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>

                    <div className="md:col-span-3"><label className="label-text">Conselho (Nº)</label><input required name="councilNumber" defaultValue={editProf?.councilNumber} className="input-field w-full"/></div>
                    <div className="md:col-span-12 flex gap-2 justify-end">
                        <button className="btn-primary w-full md:w-auto">{editProf ? 'Atualizar' : 'Adicionar'}</button>
                    </div>
                </form>
                
                <div className="border rounded-lg overflow-hidden">
                    <ul className="divide-y divide-gray-100">
                        {professionals.map(s=>(
                            <li key={s.id} className="flex justify-between items-center p-3 hover:bg-gray-50">
                                <div>
                                    <p className="font-bold text-slate-800">{s.name}</p>
                                    <p className="text-gray-500 text-sm">{s.category || 'Sem Categoria'} <span className="text-gray-300">|</span> {s.councilNumber}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={()=>setEditProf(s)} className="text-blue-500 hover:bg-blue-50 p-1.5 rounded"><Edit3 size={16}/></button>
                                    <button onClick={()=>del('professionals',s.id)} className="text-red-500 hover:bg-red-50 p-1.5 rounded"><Trash2 size={16}/></button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>}

            {/* --- ABA: CLÍNICA --- */}
            {stTab === 'clinic' && (
                <div className="card p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
                    <form onSubmit={handleSaveClinic} className="space-y-6">
                        {/* Dados Básicos */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2 bg-slate-50 p-4 rounded-xl border border-dashed border-slate-300 text-center">
                                <ImageIcon className="mx-auto text-slate-400 mb-2"/>
                                <label className="label-text block mb-1">URL da Logo (Firebase Storage)</label>
                                <input name="logoUrl" defaultValue={clinic.logoUrl} placeholder="https://..." className="input-field text-center w-full bg-white"/>
                            </div>
                            <div className="col-span-2 md:col-span-1"><label className="label-text">Nome Fantasia</label><input name="name" defaultValue={clinic.name} className="input-field w-full"/></div>
                            <div className="col-span-2 md:col-span-1"><label className="label-text">CNPJ</label><input name="cnpj" defaultValue={clinic.cnpj} className="input-field w-full"/></div>
                            <div className="col-span-2"><label className="label-text">Endereço</label><input name="address" defaultValue={clinic.address} className="input-field w-full"/></div>
                        </div>

                        <div className="border-t pt-6">
                            <h3 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2">
                                <Smartphone className="text-teal-600"/> Módulos do App (Pacientes)
                            </h3>
                            <p className="text-sm text-gray-500 mb-4">Marque o que deve aparecer para os pais:</p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {[
                                    {key:'mod_agenda', label:'Agenda', icon:Calendar, color:'text-teal-600'},
                                    {key:'mod_activities', label:'Missões/Tarefas', icon:Star, color:'text-orange-500'},
                                    {key:'mod_mood', label:'Diário de Humor', icon:Smile, color:'text-blue-500'},
                                    {key:'mod_docs', label:'Arquivos/Envios', icon:Upload, color:'text-purple-500'},
                                    {key:'mod_finance', label:'Financeiro', icon:Wallet, color:'text-slate-700'},
                                    {key:'mod_history', label:'Evolução/Prontuário', icon:Activity, color:'text-emerald-600'},
                                    {key:'mod_store', label:'Loja de Estrelas', icon:Gift, color:'text-pink-500'},
                                    {key:'mod_meds', label:'Medicação', icon:Pill, color:'text-red-500'},
                                    {key:'mod_routine', label:'Rotina Visual', icon:Sun, color:'text-orange-500'},
                                    {key:'mod_school', label:'Relatório Escolar', icon:GraduationCap, color:'text-indigo-600'},
                                ].map(m => (
                                    <label key={m.key} className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-slate-50 transition-colors select-none bg-white">
                                        <input 
                                            type="checkbox" 
                                            name={m.key} 
                                            defaultChecked={clinic.patientModules ? clinic.patientModules[m.key.replace('mod_', '')] : true}
                                            className="w-5 h-5 text-teal-600 rounded focus:ring-teal-500"
                                        />
                                        <div className="flex items-center gap-2">
                                            <m.icon size={20} className={m.color}/>
                                            <span className="font-bold text-slate-700">{m.label}</span>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <button className="btn-primary w-full py-3 shadow-lg hover:shadow-xl transition-all">Salvar Configurações</button>
                    </form>
                </div>
            )}
       </div>
    )
};





// --- TELA DE SELEÇÃO DE PERFIL (ESTILO NETFLIX) ---
const ProfileSelection = ({ myPatients, onSelect, onLogout }) => {
    return (
        <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-center animate-fade-in">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Quem vai usar o app?</h1>
            <p className="text-slate-400 mb-12">Selecione o perfil da criança para continuar.</p>
            
            <div className="flex flex-wrap justify-center gap-8">
                {myPatients.map(p => (
                    <div key={p.id} onClick={() => onSelect(p)} className="group cursor-pointer flex flex-col items-center gap-4">
                        <div className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-transparent group-hover:border-teal-500 overflow-hidden transition-all bg-slate-800 flex items-center justify-center relative shadow-xl group-hover:scale-105">
                            {p.photoUrl ? (
                                <img src={p.photoUrl} className="w-full h-full object-cover" alt={p.name} />
                            ) : (
                                <span className="text-3xl md:text-4xl font-bold text-white">{p.name.charAt(0)}</span>
                            )}
                            {/* Indicador de Estrelas (Gamificação) */}
                            {p.points > 0 && (
                                <div className="absolute bottom-2 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                                    <Star size={10} fill="currentColor"/> {p.points}
                                </div>
                            )}
                        </div>
                        <span className="text-slate-300 font-medium text-lg group-hover:text-white transition-colors">{p.name.split(' ')[0]}</span>
                    </div>
                ))}
            </div>

            <button onClick={onLogout} className="mt-16 text-slate-500 hover:text-white border border-slate-700 hover:border-slate-500 px-6 py-2 rounded-full text-sm transition-all">
                Sair da conta
            </button>
        </div>
    );
};

const GlobalSearch = ({ onSearch }) => (
    <div className="relative hidden md:block w-96">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input 
            type="text" 
            placeholder="Buscar paciente, telefone ou serviço..." 
            className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-full text-sm focus:bg-white focus:ring-2 focus:ring-teal-500 transition-all"
            onChange={(e) => onSearch(e.target.value)}
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 border border-slate-300 px-1.5 rounded">Ctrl K</div>
    </div>
);

// --- App Principal (Corrigido: Props do Dashboard e PatientView) ---
export default function App() {
  useExternalScripts();
  usePWAFeatures(); 
  
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState('checking'); 
  const [linkedProfId, setLinkedProfId] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [dataLoaded, setDataLoaded] = useState({ users: false, patients: false });

  // UI States
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [toasts, setToasts] = useState([]);
  
  // Data States
  const [holidays, setHolidays] = useState([]);
  const [clinic, setClinic] = useState({});
  const [logoBase64, setLogoBase64] = useState(null);
  const [patients, setPatients] = useState([]);
  const [professionals, setProfessionals] = useState([]);
  const [services, setServices] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [evolutions, setEvolutions] = useState([]);
  const [subleases, setSubleases] = useState([]);
  const [appUsers, setAppUsers] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [insurances, setInsurances] = useState([]);
  const [systemLogs, setSystemLogs] = useState([]); 
  
  // NOVO ESTADO: Interações (Recados/Tarefas)
  const [interactions, setInteractions] = useState([]); 
  const [moodLogs, setMoodLogs] = useState([]); // NOVO ESTADO

  const [patientsView, setPatientsView] = useState('list');
  const [showOnlyActive, setShowOnlyActive] = useState(true);
  const [evoModal, setEvoModal] = useState(null); 
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [selPat, setSelPat] = useState(null);
  const [activeInnerTab, setActiveInnerTab] = useState('details');
  const [myPatients, setMyPatients] = useState([]); // <--- ADICIONE ESTE ESTADO NOVO

  const addToast = (msg, type = 'success') => {
      const id = Date.now();
      setToasts(prev => [...prev, {id, msg, type}]);
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  useEffect(() => {
    const handler = (e) => { e.preventDefault(); setDeferredPrompt(e); };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') setDeferredPrompt(null);
    } else {
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
      alert(isIOS ? "Para instalar no iPhone/iPad:\n1. Toque no botão Compartilhar.\n2. Toque em 'Adicionar à Tela de Início'." : "Para instalar: Abra as configurações do navegador e selecione 'Instalar aplicativo'.");
    }
  };

  const logAction = async (action, details) => {
      if (!user) return;
      try {
          await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'system_logs'), {
              date: new Date().toISOString(),
              userEmail: user.email,
              userId: user.uid,
              action,
              details: typeof details === 'object' ? JSON.stringify(details) : details
          });
      } catch (e) { console.error("Log error:", e); }
  };

  const handleSaveEvo = async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(e.target));
      
      let finalProfessionalName = data.professional;
      let finalProfessionalId = null;

      // TRAVA DE SEGURANÇA NO BACKEND (SAVE)
      if (userRole === 'professional' && linkedProfId) {
          // Se for profissional, ignora o select e pega o nome/ID do usuário logado
          const myProfData = professionals.find(p => p.id === linkedProfId);
          if (myProfData) {
              finalProfessionalName = myProfData.name;
              finalProfessionalId = myProfData.id;
          }
      } else {
          // Se for Admin, usa o que foi selecionado, mas busca o ID correto
          // O select manda o 'name' no value, então precisamos achar o ID correspondente
          const selectedProf = professionals.find(p => p.name === data.professional);
          if(selectedProf) finalProfessionalId = selectedProf.id;
      }

      const payload = { 
          ...data, 
          professional: finalProfessionalName, 
          professionalId: finalProfessionalId, // Salva o ID para verificação futura
          patientId: evoModal.patientId, 
          status: evoModal.status || 'draft' 
      };

      if(evoModal.id) {
          await updateDoc(doc(db,'artifacts',appId,'public','data','evolutions',evoModal.id), payload);
          logAction('Prontuário', `Atualizou evolução`);
      } else {
          await addDoc(collection(db,'artifacts',appId,'public','data','evolutions'), payload);
          logAction('Prontuário', `Criou evolução`);
      }
      setEvoModal(null);
      addToast("Evolução salva!", "success");
  };



  const lockEvo = async (id) => { 
      if(window.confirm("Finalizar? Isso impedirá edições futuras.")) { 
          await updateDoc(doc(db,'artifacts',appId,'public','data','evolutions',id), {status:'locked'}); 
          logAction('Prontuário', `Finalizou/Bloqueou evolução (ID: ${id})`);
          setEvoModal(null); 
          addToast("Evolução finalizada!", "success");
      } 
  }
  const deleteEvo = async (id) => { 
      if(window.confirm("Excluir evolução?")) { 
          await deleteDoc(doc(db,'artifacts',appId,'public','data','evolutions',id)); 
          logAction('Prontuário', `Excluiu evolução (ID: ${id})`);
          setEvoModal(null); 
          addToast("Evolução excluída.");
      } 
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => { 
        setUser(u); 
        if(!u) {
            setLoadingAuth(false);
            setUserRole('checking'); 
            setSelPat(null);
            setDataLoaded({ users: false, patients: false });
        } else {
            setLoadingAuth(true);
        }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!user) return;

    const sub = (col, setter) => onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', col), (s) => {
        const data = s.docs.map(d => ({id: d.id, ...d.data()}));
        setter(data);
    });

    const unsubAppUsers = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'app_users'), (s) => {
        const data = s.docs.map(d => ({id: d.id, ...d.data()}));
        setAppUsers(data);
        setDataLoaded(prev => ({...prev, users: true}));
    });

    const unsubPatients = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'patients'), (s) => {
        const data = s.docs.map(d => ({id: d.id, ...d.data()}));
        setPatients(data);
        setDataLoaded(prev => ({...prev, patients: true}));
    });

    const unsubs = [
        sub('professionals', setProfessionals),
        sub('services', setServices),
        sub('appointments', setAppointments),
        sub('evolutions', setEvolutions),
        sub('subleases', setSubleases),
        sub('assessments', setAssessments),
        sub('insurances', setInsurances),
        sub('holidays', setHolidays),
        sub('interactions', setInteractions),
        sub('mood_logs', setMoodLogs), // <--- LINHA NOVA ADICIONADA
        sub('system_logs', setSystemLogs)
    ];
    
    const unsubClinic = onSnapshot(collection(db, 'artifacts', appId, 'public', 'data', 'clinic_settings'), (s) => {
        const data = s.docs.map(d => ({id: d.id, ...d.data()}));
        if(data[0]) {
            setClinic(data[0]);
            if(data[0].logoUrl) getDataUri(data[0].logoUrl).then(base64 => setLogoBase64(base64));
        }
    });


    return () => { unsubAppUsers(); unsubPatients(); unsubClinic(); unsubs.forEach(u => u()); };
  }, [user]);

// 3. Role Listener (ATUALIZADO PARA MÚLTIPLOS PERFIS)
  useEffect(() => {
      if(!user) return;
      if (!dataLoaded.users || !dataLoaded.patients) return;

      // 1. Verifica se é Equipe/Profissional
      const myProfile = appUsers.find(u => u.email && u.email.toLowerCase() === user.email.toLowerCase());
      if (myProfile) {
          setUserRole(myProfile.role || 'professional');
          setLinkedProfId(myProfile.professionalId || null);
          setLoadingAuth(false);
          return;
      }

      // 2. Verifica se é Paciente/Responsável
      // AQUI MUDOU: Usamos .filter em vez de .find para pegar TODOS os filhos
      const foundPatients = patients.filter(p => p.email && p.email.toLowerCase() === user.email.toLowerCase());
      
if (foundPatients.length > 0) { 
          setMyPatients(foundPatients); 
          setUserRole('patient'); 
          
          // Lógica CORRIGIDA para manter a seleção após atualizações (como uploads)
          setSelPat(prev => {
              // Se tiver só um paciente, seleciona ele direto sempre
              if (foundPatients.length === 1) return foundPatients[0];
              
              // Se tiver vários e já tiver um selecionado (prev não é null)
              if (prev) {
                  // Procura a versão mais recente desse paciente na lista atualizada
                  const stillExists = foundPatients.find(p => p.id === prev.id);
                  return stillExists || null; // Mantém selecionado (com dados novos) ou volta pro menu se foi excluído
              }
              
              // Se não tinha ninguém selecionado, continua no menu
              return null;
          });
          
          setLoadingAuth(false); 
          return; 
      }

      // 3. Não encontrou nada
      setUserRole('guest');
      setLoadingAuth(false);

  }, [user, appUsers, patients, dataLoaded]);

  const handleLogout = async () => { 
      await logAction('Autenticação', 'Usuário saiu do sistema'); 
      await signOut(auth); 
      window.location.reload(); 
  };

  if (loadingAuth) return <div className="h-screen flex flex-col items-center justify-center bg-slate-50 text-teal-600"><RefreshCw className="animate-spin mb-4" size={32}/><p className="font-bold text-slate-500 animate-pulse">{(!dataLoaded.users || !dataLoaded.patients) ? 'Sincronizando dados...' : 'Verificando permissões...'}</p></div>;
  if (!user) return <><ToastContainer toasts={toasts}/><AuthScreen clinicSettings={clinic} addToast={addToast} /></>;
  if (userRole === 'guest') return <div className="h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center"><div className="bg-white p-8 rounded-2xl shadow-xl max-w-sm"><div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4"><XCircle size={32}/></div><h2 className="text-xl font-bold text-slate-800 mb-2">Acesso não encontrado</h2><p className="text-slate-500 mb-6">O e-mail <b>{user.email}</b> não está cadastrado.</p><button onClick={handleLogout} className="btn-primary w-full">Voltar / Sair</button></div></div>;

  // --- SUBSTIRUA O BLOCO DO PACIENTE DENTRO DA FUNÇÃO APP() POR ESTE: ---

  if (userRole === 'patient') {
      // Se não escolheu perfil, mostra seleção
      if (!selPat) return <ProfileSelection myPatients={myPatients} onSelect={(p) => setSelPat(p)} onLogout={handleLogout} />;
      
      // Se escolheu, mostra o painel
      return (
        <>
            <style>{`.input-field { width: 100%; padding: 0.75rem; border-radius: 0.5rem; border: 1px solid #e2e8f0; background: #f8fafc; outline: none; } .btn-primary { background: #0d9488; color: white; padding: 0.75rem 1.5rem; border-radius: 0.5rem; font-weight: 600; }`}</style>
            <ToastContainer toasts={toasts}/>
            <PatientView 
                user={user} 
                patientData={selPat} 
                appointments={appointments} 
                db={db} 
                appId={appId} 
                logAction={logAction} 
                addToast={addToast} 
                clinic={clinic} 
                evolutions={evolutions} 
                interactions={interactions} 
                moodLogs={moodLogs} 
                logoBase64={logoBase64}
                professionals={professionals} // <--- ADICIONE ESTA LINHA
                
                storage={storage} // <--- ESTA É A LINHA QUE CORRIGE O ERRO
                
                myPatients={myPatients} 
                setSelPat={setSelPat}
            />
        </>
      );
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
      <style>{` .input-field { width: 100%; padding: 0.6rem; border-radius: 0.5rem; border: 1px solid #e2e8f0; background: #f8fafc; outline: none; } .btn-primary { background: #0d9488; color: white; padding: 0.6rem 1.2rem; border-radius: 0.5rem; font-weight: 600; } .btn-secondary { background: white; color: #475569; border: 1px solid #e2e8f0; padding: 0.6rem 1.2rem; border-radius: 0.5rem; font-weight: 600; } .card { background: white; border-radius: 0.75rem; box-shadow: 0 1px 3px rgba(0,0,0,0.05); border: 1px solid #f1f5f9; } .label-text { font-size: 0.75rem; font-weight: 700; color: #94a3b8; text-transform: uppercase; margin-bottom: 0.25rem; display: block; } `}</style>
      
      {/* --- INICIO DA BARRA LATERAL (SIDEBAR) --- */}
      <aside className={`hidden md:flex flex-col bg-slate-900 text-slate-300 transition-all duration-300 ${sidebarCollapsed ? 'w-20' : 'w-64'}`}>
          
          {/* Header da Sidebar */}
          <div className={`p-6 flex items-center gap-3 text-white border-b border-slate-800 ${sidebarCollapsed ? 'justify-center px-2' : ''}`}>
               <div className="w-10 h-10 shrink-0 bg-gradient-to-br from-teal-400 to-teal-600 rounded-xl flex items-center justify-center font-black text-2xl rotate-3 shadow-lg shadow-teal-900/50">C</div>
               {!sidebarCollapsed && <div className="overflow-hidden whitespace-nowrap"><h1 className="font-bold text-lg tracking-tight leading-none">catavento</h1><p className="text-[10px] opacity-50 uppercase tracking-widest">SaaS Clinic</p></div>}
          </div>

          {/* Menu de Navegação */}
          <nav className="flex-1 px-2 space-y-1 mt-4">
              {[
                  {id:'dashboard', label:'Dashboard', icon:LayoutDashboard}, 
                  {id:'agenda', label:'Agenda', icon:Calendar}, 
                  {id:'patients', label:'Pacientes', icon:Users}, 
                  // AQUI ESTÁ A ALTERAÇÃO: adminOnly removido para liberar financeiro
                  {id:'finance', label:'Financeiro', icon:DollarSign, adminOnly: false}, 
                  {id:'settings', label:'Configurações', icon:Settings, adminOnly:true}
              ]
              .filter(i => userRole === 'admin' || !i.adminOnly)
              .map(i=>(
                  <button key={i.id} onClick={()=>setActiveTab(i.id)} title={sidebarCollapsed ? i.label : ''} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab===i.id ? 'bg-teal-600 text-white shadow-lg shadow-teal-900/20 font-medium' : 'hover:bg-slate-800 hover:text-white'} ${sidebarCollapsed ? 'justify-center' : ''}`}>
                      <i.icon size={20} className="shrink-0"/> {!sidebarCollapsed && <span className="truncate">{i.label}</span>}
                  </button>
              ))}
          </nav>

          {/* Footer da Sidebar */}
          <div className="p-4 border-t border-slate-800 flex flex-col gap-4">
              {!sidebarCollapsed && <div className="bg-slate-800 rounded-lg p-3">
                  <p className="text-xs text-slate-400 mb-2">Instalar Aplicativo</p>
                  <button onClick={handleInstallClick} className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white text-xs font-bold py-2 rounded hover:bg-teal-500 transition-colors"><Smartphone size={14}/> Instalar</button>
              </div>}
              
              <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="text-slate-500 hover:text-white self-center">{sidebarCollapsed ? <PanelLeftOpen size={20}/> : <PanelLeftClose size={20}/>}</button>
              
              <div className={`flex items-center gap-3 ${sidebarCollapsed ? 'justify-center' : ''}`}>
                  <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center font-bold text-xs text-white cursor-pointer" title={user?.email}>{user?.email?.charAt(0).toUpperCase()}</div>
                  {!sidebarCollapsed && <div className="overflow-hidden"><p className="text-sm font-bold text-white truncate w-32">{user?.email}</p><button onClick={handleLogout} className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 mt-1"><LogOut size={10}/> Sair</button></div>}
              </div>
          </div>
      </aside>
      {/* --- FIM DA BARRA LATERAL --- */}

      {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)}></div>
              <aside className="relative bg-slate-900 text-slate-300 w-64 flex flex-col h-full shadow-2xl animate-fade-in-right z-50">
                  <div className="p-6 flex justify-between items-center text-white border-b border-slate-800">
                      <span className="font-bold text-xl">Menu</span>
                      <button onClick={() => setSidebarOpen(false)} className="p-1 hover:bg-slate-800 rounded"><X size={24}/></button>
                  </div>
                  <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto">
                      {[{id:'dashboard', label:'Dashboard', icon:LayoutDashboard}, {id:'agenda', label:'Agenda', icon:Calendar}, {id:'patients', label:'Pacientes', icon:Users}, {id:'finance', label:'Financeiro', icon:DollarSign, adminOnly:true}, {id:'settings', label:'Configurações', icon:Settings, adminOnly:true}]
                      .filter(i => userRole === 'admin' || !i.adminOnly)
                      .map(item => (
                          <button key={item.id} onClick={()=>{setActiveTab(item.id); setSidebarOpen(false);}} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg ${activeTab===item.id ? 'bg-teal-600 text-white' : 'hover:bg-slate-800'}`}><item.icon size={20}/> {item.label}</button>
                      ))}
                  </nav>
                  <div className="p-4 border-t border-slate-800 flex flex-col gap-3">
                      <div className="bg-slate-800 rounded-lg p-3">
                          <p className="text-xs text-slate-400 mb-2">Instalar Aplicativo</p>
                          <button onClick={handleInstallClick} className="w-full flex items-center justify-center gap-2 bg-teal-600 text-white text-xs font-bold py-2 rounded hover:bg-teal-500 transition-colors"><Smartphone size={14}/> Instalar</button>
                      </div>
                      <button onClick={handleLogout} className="flex items-center gap-2 text-red-400 w-full justify-center py-2 hover:bg-slate-800 rounded"><LogOut size={18}/> Sair</button>
                  </div>
              </aside>
          </div>
      )}

      <main className="flex-1 flex flex-col h-screen overflow-hidden relative bg-slate-50">
          <header className="md:hidden bg-white p-4 border-b flex justify-between items-center shadow-sm z-40 relative">
              <div className="flex items-center gap-2 font-bold text-slate-800 text-lg"><div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white text-sm">C</div> Catavento</div>
              <button onClick={()=>setSidebarOpen(true)} className="p-2 bg-slate-100 rounded text-slate-600"><Menu size={24}/></button>
          </header>
          <div className="flex-1 overflow-y-auto scroll-smooth">
              {/* CORREÇÃO AQUI: Passando interactions também para o Patients */}
{activeTab === 'dashboard' && <Dashboard appointments={appointments} userRole={userRole} linkedProfId={linkedProfId} patients={patients} professionals={professionals} services={services} evolutions={evolutions} setEvoModal={setEvoModal} addToast={addToast} db={db} appId={appId} logAction={logAction} interactions={interactions} moodLogs={moodLogs} />}
              {activeTab === 'agenda' && <Agenda appointments={appointments} patients={patients} professionals={professionals} services={services} userRole={userRole} linkedProfId={linkedProfId} db={db} appId={appId} logAction={logAction} addToast={addToast} setSelPat={setSelPat} setPatientsView={setPatientsView} setActiveTab={setActiveTab} setActiveInnerTab={setActiveInnerTab} holidays={holidays} moodLogs={moodLogs} />}
              {activeTab === 'patients' && <Patients linkedProfId={linkedProfId} patients={patients} setPatients={setPatients} appointments={appointments} evolutions={evolutions} assessments={assessments} insurances={insurances} userRole={userRole} storage={storage} db={db} appId={appId} logAction={logAction} addToast={addToast} clinic={clinic} logoBase64={logoBase64} professionals={professionals} services={services} selPat={selPat} setSelPat={setSelPat} patientsView={patientsView} setPatientsView={setPatientsView} activeInnerTab={activeInnerTab} setActiveInnerTab={setActiveInnerTab} setEvoModal={setEvoModal} interactions={interactions} />}
              {activeTab === 'finance' && (
                  <Finance 
                      appointments={appointments} 
                      subleases={subleases} 
                      patients={patients} 
                      professionals={professionals} 
                      services={services} 
                      db={db} 
                      appId={appId} 
                      logAction={logAction} 
                      logoBase64={logoBase64} 
                      clinic={clinic} 
                      addToast={addToast}
                      // As props devem ficar ANTES do fechamento />
                      userRole={userRole} 
                      linkedProfId={linkedProfId} 
                  />
              )}
              {activeTab === 'settings' && userRole === 'admin' && <SettingsView professionals={professionals} services={services} insurances={insurances} appUsers={appUsers} clinic={clinic} systemLogs={systemLogs} db={db} appId={appId} logAction={logAction} auth={auth} />}
          </div>
      </main>

      {evoModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setEvoModal(null)}></div>
              <div className="bg-white rounded-xl w-full max-w-lg shadow-2xl relative flex flex-col max-h-[90vh] animate-fade-in-up">
                  {/* Modal Evolução (Conteúdo Mantido) */}
                  <div className="p-6 pb-0 shrink-0 border-b pb-4 mb-2">
                      <h3 className="font-bold text-lg text-slate-800">{evoModal.status==='locked'?'Registro Finalizado':'Nova Evolução'}</h3>
                      <p className="text-sm text-gray-500">
                          {patients.find(p=>p.id===evoModal.patientId)?.name} • {formatDate(evoModal.date)}
                      </p>
                  </div>
                  <div className="p-6 overflow-y-auto">
                      <form onSubmit={handleSaveEvo} className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                              <input disabled={evoModal.status==='locked'} required name="date" type="date" defaultValue={evoModal.date || new Date().toISOString().split('T')[0]} className="input-field"/>
                              <select disabled={evoModal.status==='locked'} name="professional" required defaultValue={evoModal.professional} className="input-field">{professionals.map(p=><option key={p.id} value={p.name}>{p.name}</option>)}</select>
                          </div>
                          <div className="relative">
                              <textarea id="evo-text" disabled={evoModal.status==='locked'} required name="content" rows="8" defaultValue={evoModal.content} className="input-field pr-10 resize-none"></textarea>
                              {evoModal.status!=='locked' && <button type="button" onClick={()=>{
                                  const recognition = new window.webkitSpeechRecognition();
                                  recognition.lang = 'pt-BR'; recognition.start();
                                  recognition.onresult = (e) => document.getElementById('evo-text').value += ' ' + e.results[0][0].transcript;
                              }} className="absolute right-2 bottom-2 p-2 text-gray-400 hover:text-teal-600"><Mic size={18}/></button>}
                          </div>
                          <div className="flex justify-between pt-2">
                              {evoModal.id && evoModal.status!=='locked' && (
                                  <>
                                      <button type="button" onClick={()=>deleteEvo(evoModal.id)} className="text-red-500 text-xs font-bold border border-red-200 px-3 rounded hover:bg-red-50 flex gap-1 items-center"><Trash2 size={12}/> Excluir</button>
                                      <button type="button" onClick={()=>lockEvo(evoModal.id)} className="text-teal-600 text-xs font-bold border border-teal-200 px-3 rounded hover:bg-teal-50 flex gap-1 items-center"><Lock size={12}/> Finalizar</button>
                                  </>
                              )}
                              <div className="flex gap-2 ml-auto">
                                  <button type="button" onClick={()=>setEvoModal(null)} className="btn-secondary">Fechar</button>
                                  {evoModal.status!=='locked' && <button className="btn-primary">Salvar</button>}
                              </div>
                          </div>
                      </form>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
}
