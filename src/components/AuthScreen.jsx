import React, { useState } from 'react';
import { 
  Mail, Lock, ShieldAlert, RefreshCw, ArrowRight, ArrowLeft, ShieldCheck 
} from 'lucide-react';
import { 
  getAuth, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail
} from 'firebase/auth';

const AuthScreen = ({ clinicSettings, addToast }) => {
    const [mode, setMode] = useState('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const auth = getAuth();
    
    const DEFAULT_LOGO = "https://cataventodesenvolve.com.br/wp-content/uploads/2025/09/cropped-catavento.png";
    const logo = clinicSettings?.logoUrl || DEFAULT_LOGO;

    const handleSubmit = async (e) => {
        e.preventDefault(); setLoading(true); setError('');
        try {
            if (mode === 'reset') {
                await sendPasswordResetEmail(auth, email);
                addToast("Email de recuperação enviado! Verifique sua caixa de entrada.", "success");
                setMode('login');
            } else if (mode === 'register') {
                await createUserWithEmailAndPassword(auth, email.toLowerCase().trim(), password);
                addToast("Conta criada! Verificando acesso...", "success");
            } else {
                await signInWithEmailAndPassword(auth, email.toLowerCase().trim(), password);
            }
        } catch(err) { 
            console.error(err);
            if (mode === 'register' && err.code === 'auth/email-already-in-use') {
                setError("Este e-mail já possui cadastro. Tente fazer login.");
            } else if (mode === 'register' && err.code === 'auth/weak-password') {
                setError("A senha deve ter pelo menos 6 caracteres.");
            } else {
                setError("Credenciais inválidas. Verifique e tente novamente."); 
            }
        }
        setLoading(false);
    }
    
    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-900 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
                <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] bg-teal-500/20 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute top-[40%] -right-[10%] w-[60%] h-[60%] bg-emerald-500/20 rounded-full blur-[100px] animate-pulse" style={{animationDelay: '2s'}}></div>
                <div className="absolute -bottom-[20%] left-[20%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-[100px]"></div>
            </div>

            <div className="relative z-10 w-full max-w-5xl bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[600px] m-4 border border-white/50 animate-fade-in-up">
                <div className="w-full md:w-5/12 bg-gradient-to-br from-teal-600 to-emerald-700 p-12 text-white flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                    <div className="relative z-10">
                        <div className="mb-8">
                            <img src={logo} alt="Logo Clínica" className="h-20 w-auto object-contain drop-shadow-lg" />
                        </div>
                        <h1 className="text-4xl font-bold leading-tight mb-4">Gestão Clínica <br/><span className="text-teal-200">Inteligente</span></h1>
                        <p className="text-teal-100 text-lg opacity-90">Tecnologia e cuidado integrados para simplificar o seu dia a dia.</p>
                    </div>
                    <div className="relative z-10 mt-8">
                        <div className="flex items-center gap-3 text-sm font-medium bg-black/20 w-fit px-4 py-2 rounded-full border border-white/10">
                            <ShieldCheck size={16} className="text-teal-300"/>
                            <span>Ambiente Seguro & Criptografado</span>
                        </div>
                        <p className="text-xs text-teal-200/60 mt-4">© {new Date().getFullYear()} Clínica Catavento • SaaS v2.5</p>
                    </div>
                </div>

                <div className="w-full md:w-7/12 p-8 md:p-16 flex flex-col justify-center bg-white/50">
                    <div className="max-w-md mx-auto w-full">
                        <div className="mb-8">
                            <h2 className="text-3xl font-bold text-slate-800 mb-2">
                                {mode === 'reset' ? 'Recuperar Senha' : mode === 'register' ? 'Criar Conta' : 'Bem-vindo(a)!'}
                            </h2>
                            <p className="text-slate-500">
                                {mode === 'reset' ? 'Receba um link no seu e-mail.' : mode === 'register' ? 'Defina sua senha de acesso.' : 'Insira suas credenciais para acessar.'}
                            </p>
                        </div>

                        {mode !== 'reset' && (
                            <div className="flex bg-slate-100 p-1 rounded-xl mb-6">
                                <button onClick={()=>setMode('login')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${mode==='login'?'bg-white text-teal-700 shadow-sm':'text-gray-500 hover:text-gray-700'}`}>Entrar</button>
                                <button onClick={()=>setMode('register')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${mode==='register'?'bg-white text-teal-700 shadow-sm':'text-gray-500 hover:text-gray-700'}`}>Primeiro Acesso</button>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-500 uppercase ml-1">E-mail</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-teal-600 transition-colors">
                                        <Mail size={20} />
                                    </div>
                                    <input className="w-full pl-12 pr-4 py-4 bg-white border-2 border-slate-100 rounded-xl text-slate-700 placeholder-slate-300 focus:outline-none focus:border-teal-500 focus:ring-0 transition-all font-medium shadow-sm hover:border-slate-200" placeholder="seu.email@exemplo.com" value={email} onChange={e=>setEmail(e.target.value)} type="email" required />
                                </div>
                            </div>

                            {mode !== 'reset' && (
                                <div className="space-y-1">
                                    <div className="flex justify-between ml-1"><label className="text-xs font-bold text-slate-500 uppercase">Senha</label></div>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-teal-600 transition-colors">
                                            <Lock size={20} />
                                        </div>
                                        <input className="w-full pl-12 pr-4 py-4 bg-white border-2 border-slate-100 rounded-xl text-slate-700 placeholder-slate-300 focus:outline-none focus:border-teal-500 focus:ring-0 transition-all font-medium shadow-sm hover:border-slate-200" type="password" placeholder="••••••••" value={password} onChange={e=>setPassword(e.target.value)} required />
                                    </div>
                                </div>
                            )}

                            {error && <div className="flex items-center gap-2 text-red-600 bg-red-50 p-4 rounded-xl text-sm font-medium border border-red-100 animate-shake"><ShieldAlert size={18} />{error}</div>}

                            <button className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-teal-600/30 hover:shadow-teal-600/50 hover:-translate-y-0.5 transition-all active:scale-[0.98] flex items-center justify-center gap-2 mt-4 group">
                                {loading ? <RefreshCw className="animate-spin" /> : (mode === 'reset' ? 'Enviar Link' : mode === 'register' ? 'Criar Acesso' : 'Acessar Painel')}
                                {!loading && mode !== 'reset' && <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform"/>}
                            </button>
                        </form>

                        <div className="mt-8 text-center">
                            {mode === 'login' ? (
                                <button onClick={()=>{setMode('reset'); setError('');}} className="text-sm font-medium text-slate-400 hover:text-teal-600 transition-colors">Esqueceu sua senha?</button>
                            ) : (
                                <button onClick={()=>{setMode('login'); setError('');}} className="text-sm font-bold text-teal-600 hover:text-teal-800 transition-colors flex items-center justify-center gap-2 mx-auto"><ArrowLeft size={16} /> Voltar ao Login</button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AuthScreen;

