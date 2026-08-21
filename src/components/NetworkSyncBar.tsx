import React, { useState, useEffect } from 'react';
import { SyncEngineService, SyncEngineStatus } from '../services/syncEngine';
import { AuthService, UserSession } from '../services/authService';
import { Wifi, WifiOff, RefreshCw, CloudCheck, UserCheck, Lock, Shield } from 'lucide-react';

interface NetworkSyncBarProps {
  onOpenAuthModal: () => void;
  isAdmin?: boolean;
  onOpenAdminModal?: () => void;
}

export const NetworkSyncBar: React.FC<NetworkSyncBarProps> = ({
  onOpenAuthModal,
  isAdmin = false,
  onOpenAdminModal,
}) => {
  const [syncStatus, setSyncStatus] = useState<SyncEngineStatus>(SyncEngineService.getStatus());
  const [currentUser, setCurrentUser] = useState<UserSession>(AuthService.getCurrentUser());

  useEffect(() => {
    const unsubSync = SyncEngineService.onStatusChange(setSyncStatus);
    const unsubAuth = AuthService.onAuthStateChange(setCurrentUser);

    SyncEngineService.refreshPendingCount();

    return () => {
      unsubSync();
      unsubAuth();
    };
  }, []);

  const handleManualSync = () => {
    SyncEngineService.triggerSync();
  };

  return (
    <div className="bg-[#0B132B]/90 backdrop-blur-md text-white border-b border-slate-800 text-[11px] px-4 py-1.5 flex items-center justify-between font-sans">
      {/* Online / Offline Status Badge */}
      <div className="flex items-center gap-2">
        {syncStatus.isOnline ? (
          <div className="flex items-center gap-1.5 text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <Wifi className="w-3 h-3" />
            <span>متصل</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-amber-400 font-bold bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            <WifiOff className="w-3 h-3" />
            <span>غير متصل (محلي)</span>
          </div>
        )}

        {/* Sync Pending / Progress Status */}
        {syncStatus.syncState === 'syncing' ? (
          <div className="flex items-center gap-1 text-cyan-400 animate-pulse">
            <RefreshCw className="w-3 h-3 animate-spin" />
            <span>جاري المزامنة...</span>
          </div>
        ) : syncStatus.pendingCount > 0 ? (
          <div className="flex items-center gap-1 text-amber-300">
            <span className="bg-amber-500/20 text-amber-300 px-1.5 py-0.2 rounded font-mono text-[10px]">
              {syncStatus.pendingCount}
            </span>
            <span>تغييرات معلقة</span>
          </div>
        ) : (
          <div className="hidden sm:flex items-center gap-1 text-slate-400">
            <CloudCheck className="w-3 h-3 text-emerald-400" />
            <span>مزامن</span>
            {syncStatus.lastSyncedAt && <span className="text-[9px] text-slate-500">({syncStatus.lastSyncedAt})</span>}
          </div>
        )}
      </div>

      {/* Sync Button & User Session Trigger */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleManualSync}
          disabled={!syncStatus.isOnline || syncStatus.syncState === 'syncing'}
          className="p-1 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white disabled:opacity-40 transition-all"
          title="مزامنة مع السحابة الآن"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncStatus.syncState === 'syncing' ? 'animate-spin text-cyan-400' : ''}`} />
        </button>

        <button
          onClick={onOpenAuthModal}
          className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 px-2 py-0.5 rounded-lg border border-slate-700 transition-all active:scale-95"
        >
          {currentUser.isAnonymous ? (
            <>
              <Lock className="w-3 h-3 text-amber-400" />
              <span className="text-[10px] text-amber-300">نسخ احتياطي / دخول</span>
            </>
          ) : (
            <>
              <UserCheck className="w-3 h-3 text-emerald-400" />
              <span className="text-[10px] truncate max-w-[100px]">{currentUser.email}</span>
            </>
          )}
        </button>

        {onOpenAdminModal && (
          <button
            onClick={onOpenAdminModal}
            className={`flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10px] font-bold transition-all active:scale-95 ${
              isAdmin
                ? 'bg-[#84CC16]/20 text-[#84CC16] border-[#84CC16]/50 hover:bg-[#84CC16]/30'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
            }`}
            title={isAdmin ? 'وضع المسؤول مفعل - انقر للخروج' : 'تسجيل دخول المسؤول'}
          >
            <Shield className={`w-3 h-3 ${isAdmin ? 'text-[#84CC16]' : 'text-slate-400'}`} />
            <span>admin</span>
          </button>
        )}
      </div>
    </div>
  );
};
