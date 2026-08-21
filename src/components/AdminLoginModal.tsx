import React, { useState } from 'react';
import { Shield, Key, Check, X, Info } from 'lucide-react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [passkey, setPasskey] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Custom admin passkey
    if (passkey.trim() === 'alamir12092000' || passkey.trim() === 'poweradmin' || passkey.trim() === 'admin') {
      setError('');
      onSuccess();
      onClose();
      setPasskey('');
    } else {
      setError('رمز المرور غير صحيح.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl border border-slate-100 text-right">
        <div className="bg-[#0B132B] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#84CC16]" />
            <h3 className="font-bold text-base">تسجيل دخول المسؤول (Admin)</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl flex items-start gap-2 text-xs text-slate-600">
            <Info className="w-4 h-4 text-[#16A085] flex-shrink-0 mt-0.5" />
            <p>
              لوحة إدارة قاعدة الأطعمة المركزية تمكّنك من إضافة وتعديل وتعطيل الأطعمة المعتمدة وتصدير واستيراد البيانات.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              <span>رمز مرور المسؤول (Passkey)</span>
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={passkey}
                onChange={(e) => {
                  setPasskey(e.target.value);
                  setError('');
                }}
                placeholder="أدخل رمز المرور..."
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl pr-10 pl-4 py-3 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#84CC16]"
              />
              <Key className="w-5 h-5 text-slate-400 absolute right-3.5 top-3.5" />
            </div>
            {error && <p className="text-xs text-rose-500 font-bold mt-1.5">{error}</p>}
          </div>

          <div className="pt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50"
            >
              إلغاء
            </button>

            <button
              type="submit"
              className="flex-1 bg-[#84CC16] hover:bg-[#84CC16]/90 text-[#0B132B] font-extrabold text-xs py-2.5 rounded-xl shadow-lg shadow-[#84CC16]/20 transition-all flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>تفعيل وضع المسؤول</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
