import React, { useState } from 'react';
import { AuthService, UserSession } from '../services/authService';
import { SyncEngineService } from '../services/syncEngine';
import { X, ShieldCheck, Cloud, User, Lock, Mail, Key, LogOut, Trash2, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserSession;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, currentUser }) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (mode === 'signup') {
        const res = await AuthService.signUp(email, password);
        if (res.error) setErrorMsg(res.error);
        else {
          setSuccessMsg('تم إنشاء الحساب والمزامنة مع السحابة بنجاح!');
          SyncEngineService.triggerSync();
        }
      } else {
        const res = await AuthService.signIn(email, password);
        if (res.error) setErrorMsg(res.error);
        else {
          setSuccessMsg('تم تسجيل الدخول بنجاح وتفعيل النسخ الاحتياطي السحابي!');
          SyncEngineService.triggerSync();
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'حدث خطأ أثناء العملية');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setLoading(true);
    await AuthService.signOut();
    setLoading(false);
    onClose();
  };

  const handleDeleteAccount = async () => {
    setLoading(true);
    const res = await AuthService.deleteAccount();
    setLoading(false);
    setShowDeleteConfirm(false);
    setSuccessMsg(res.message || 'تم حذف الحساب بنجاح');
    setTimeout(() => onClose(), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 text-right dir-rtl font-sans">
      <div className="bg-[#0B132B] text-white rounded-3xl w-full max-w-md border border-[#16A085]/30 shadow-2xl overflow-hidden relative">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#16A085]/20 border border-[#16A085]/40 flex items-center justify-center text-[#22D3EE]">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">الحساب والمزامنة السحابية</h2>
              <p className="text-[11px] text-slate-400">حفظ واصطحاب بياناتك الرياضية عبر كافة الأجهزة</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Messages */}
          {errorMsg && (
            <div className="p-3 bg-red-950/80 border border-red-500/40 text-red-200 rounded-2xl text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 rounded-2xl text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Current User Status Box */}
          <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">نوع الجلسة الحالية:</span>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${currentUser.isAnonymous ? 'bg-amber-950/60 text-amber-400 border-amber-500/30' : 'bg-emerald-950/60 text-emerald-400 border-emerald-500/30'}`}>
                {currentUser.isAnonymous ? 'حساب زائر محلي (أوفلاين)' : 'حساب موثق ومزامن'}
              </span>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <User className="w-4 h-4 text-[#22D3EE]" />
              <span className="text-xs font-bold text-slate-200 truncate">{currentUser.email}</span>
            </div>

            <div className="text-[10px] text-slate-400 pt-1 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#16A085]" />
              <span>البيانات معزولة ومخزنة بقاعدة بيانات Room المحلية الخاصة بجهازك.</span>
            </div>
          </div>

          {/* If Authenticated */}
          {!currentUser.isAnonymous ? (
            <div className="space-y-3 pt-2">
              <button
                onClick={() => SyncEngineService.triggerSync()}
                className="w-full py-3 bg-[#16A085] hover:bg-[#16A085]/90 text-white rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all"
              >
                <RefreshCw className="w-4 h-4" />
                <span>مزامنة فورية مع السحابة (Supabase Sync)</span>
              </button>

              <button
                onClick={handleSignOut}
                disabled={loading}
                className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-all"
              >
                <LogOut className="w-4 h-4 text-amber-400" />
                <span>تسجيل الخروج والتحويل لزائر محلي</span>
              </button>

              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="w-full py-2.5 bg-red-950/40 hover:bg-red-950/80 text-red-400 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 border border-red-500/30 transition-all mt-4"
              >
                <Trash2 className="w-4 h-4 text-red-400" />
                <span>حذف الحساب نهائياً (Delete Account)</span>
              </button>
            </div>
          ) : (
            /* Auth Form for Guests */
            <form onSubmit={handleSubmit} className="space-y-4 pt-1">
              <div className="flex bg-slate-900 p-1 rounded-2xl border border-slate-800 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setMode('signin')}
                  className={`flex-1 py-2 rounded-xl transition-all ${mode === 'signin' ? 'bg-[#16A085] text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
                >
                  تسجيل الدخول
                </button>
                <button
                  type="button"
                  onClick={() => setMode('signup')}
                  className={`flex-1 py-2 rounded-xl transition-all ${mode === 'signup' ? 'bg-[#16A085] text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
                >
                  إنشاء حساب جديد
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">البريد الإلكتروني</label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#22D3EE] pl-9"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">كلمة المرور</label>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-900 border border-slate-700 rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#22D3EE] pl-9"
                    />
                    <Key className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-[#16A085] to-[#22D3EE] text-slate-950 font-extrabold rounded-2xl text-xs flex items-center justify-center gap-2 hover:opacity-95 transition-all active:scale-98 shadow-lg disabled:opacity-50"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>{mode === 'signup' ? 'إنشاء حساب وتفعيل المزامنة' : 'تسجيل الدخول والمزامنة'}</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md p-6 flex items-center justify-center z-20">
            <div className="text-center space-y-4 max-w-xs">
              <div className="w-12 h-12 rounded-full bg-red-900/40 text-red-400 flex items-center justify-center mx-auto border border-red-500/40">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">هل أنت متأكد من حذف الحساب؟</h3>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                  سيتم حذف كافة وجباتك، سجل أوزانك، أطعمتك الخاصة، والنسخة السحابية بالكامل ولا يمكن استرجاعها.
                </p>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 text-xs font-bold"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleDeleteAccount}
                  disabled={loading}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center gap-1"
                >
                  {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : 'تأكيد الحذف'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
