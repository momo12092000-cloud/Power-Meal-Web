import React, { useState } from 'react';
import { SportsActivity } from '../types';
import { ActivityRepositoryService } from '../services/activityRepository';
import { AddEditActivityModal } from './AddEditActivityModal';
import { ActivityCsvImportModal } from './ActivityCsvImportModal';
import { 
  Search, Plus, Dumbbell, ShieldCheck, Download, 
  Upload, Trash2, Edit3, Power, Check, AlertTriangle, 
  Activity as ActivityIcon, ArrowUpDown, Filter, Sparkles 
} from 'lucide-react';

interface SportsActivityDatabaseViewProps {
  activitiesList: SportsActivity[];
  onReloadActivities: () => void;
  isAdmin?: boolean;
  onOpenAdminModal?: () => void;
}

export const SportsActivityDatabaseView: React.FC<SportsActivityDatabaseViewProps> = ({
  activitiesList,
  onReloadActivities,
  isAdmin = false,
  onOpenAdminModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'disabled'>('all');
  const [sortBy, setSortBy] = useState<'sortOrder' | 'name' | 'activityFactor' | 'proteinFactor'>('sortOrder');

  // Modals
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState<boolean>(false);
  const [editingActivity, setEditingActivity] = useState<SportsActivity | null>(null);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState<boolean>(false);

  // Filtered & Sorted activities
  const filteredActivities = activitiesList
    .filter((act) => {
      // Status filter
      if (!isAdmin && act.isActive === false) return false;
      if (statusFilter === 'active' && act.isActive === false) return false;
      if (statusFilter === 'disabled' && act.isActive !== false) return false;

      // Search term
      if (searchTerm.trim()) {
        const cleanSearch = searchTerm.trim().toLowerCase();
        if (!act.nameAr.toLowerCase().includes(cleanSearch)) {
          return false;
        }
      }

      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'sortOrder') return (a.sortOrder || 0) - (b.sortOrder || 0);
      if (sortBy === 'name') return a.nameAr.localeCompare(b.nameAr, 'ar');
      if (sortBy === 'activityFactor') return b.activityFactor - a.activityFactor;
      if (sortBy === 'proteinFactor') return b.proteinFactor - a.proteinFactor;
      return 0;
    });

  const handleSaveActivity = async (data: Omit<SportsActivity, 'id'>) => {
    if (editingActivity) {
      await ActivityRepositoryService.updateActivity(editingActivity.id, data);
    } else {
      await ActivityRepositoryService.addActivity(data);
    }
    onReloadActivities();
  };

  const handleToggleActive = async (activity: SportsActivity) => {
    const newStatus = activity.isActive === false ? true : false;
    await ActivityRepositoryService.toggleActiveStatus(activity.id, newStatus);
    onReloadActivities();
  };

  const handleDelete = async (activity: SportsActivity) => {
    if (window.confirm(`هل أنت متأكد من حذف النشاط الرياضي "${activity.nameAr}"؟`)) {
      await ActivityRepositoryService.deleteActivity(activity.id);
      onReloadActivities();
    }
  };

  const handleExportCSV = () => {
    const csvContent = ActivityRepositoryService.exportToCSV(filteredActivities);
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `powermeah_sports_activities_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalCount = activitiesList.length;
  const activeCount = activitiesList.filter((a) => a.isActive !== false).length;
  const disabledCount = totalCount - activeCount;

  return (
    <div className="space-y-5 pb-24 text-right">
      {/* Header Banner */}
      <div className="bg-[#0B132B] text-white p-5 rounded-3xl border border-[#84CC16]/30 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#84CC16]/20 border border-[#84CC16]/40 flex items-center justify-center">
              <Dumbbell className="w-6 h-6 text-[#84CC16]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black tracking-wide">قاعدة الأنشطة الرياضية المركزية</h2>
                {isAdmin ? (
                  <span className="text-[10px] bg-[#84CC16] text-[#0B132B] px-2 py-0.5 rounded-full font-black border border-[#84CC16]/40 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    <span>وضع المسؤول (Admin)</span>
                  </span>
                ) : (
                  <span className="text-[10px] bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded-full font-bold border border-slate-700">
                    قاعدة بيانات ديناميكية
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300 mt-1">
                معاملات النشاط والبروتين الدقيقة المستخدمة لحساب الاحتياجات اليومية للرياضيين
              </p>
            </div>
          </div>

          {/* Quick Stats Pills */}
          <div className="flex items-center gap-2 text-xs">
            <div className="bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700">
              <span className="text-slate-400 ml-1.5 text-[10px]">إجمالي الأنشطة:</span>
              <span className="font-black text-white">{totalCount}</span>
            </div>
            <div className="bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700">
              <span className="text-slate-400 ml-1.5 text-[10px]">النشطة:</span>
              <span className="font-black text-[#84CC16]">{activeCount}</span>
            </div>
            {isAdmin && disabledCount > 0 && (
              <div className="bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700">
                <span className="text-slate-400 ml-1.5 text-[10px]">المعطلة:</span>
                <span className="font-black text-amber-400">{disabledCount}</span>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons Toolbar - Only shown when Admin is active */}
        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
            <button
              type="button"
              onClick={() => {
                setEditingActivity(null);
                setIsAddEditModalOpen(true);
              }}
              className="bg-[#84CC16] hover:bg-[#84CC16]/90 text-[#0B132B] font-extrabold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-md shadow-[#84CC16]/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة نشاط يدوي</span>
            </button>

            <button
              type="button"
              onClick={() => setIsCsvModalOpen(true)}
              className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 border border-slate-700 transition-all"
            >
              <Upload className="w-4 h-4 text-[#84CC16]" />
              <span>استيراد ملف CSV</span>
            </button>

            <button
              type="button"
              onClick={handleExportCSV}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 border border-slate-700 transition-all mr-auto"
            >
              <Download className="w-4 h-4 text-slate-400" />
              <span>تصدير CSV</span>
            </button>
          </div>
        )}
      </div>

      {/* Filter and Search Controls */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Box */}
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث عن نشاط رياضي (مثال: كمال الأجسام، جري، سباحة...)"
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl pr-10 pl-4 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#84CC16] focus:bg-white transition-all"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                مسح
              </button>
            )}
          </div>

          {/* Status Filter (Admin) */}
          {isAdmin && (
            <div className="md:col-span-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#84CC16]"
              >
                <option value="all">جميع الحالات ({totalCount})</option>
                <option value="active">الأنشطة النشطة فقط ({activeCount})</option>
                <option value="disabled">الأنشطة المعطلة ({disabledCount})</option>
              </select>
            </div>
          )}

          {/* Sort By */}
          <div className={`${isAdmin ? 'md:col-span-3' : 'md:col-span-6'}`}>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#84CC16]"
            >
              <option value="sortOrder">الترتيب الافتراضي</option>
              <option value="name">الاسم الأبجدي (أ - ي)</option>
              <option value="activityFactor">الأعلى في معامل النشاط (AMR)</option>
              <option value="proteinFactor">الأعلى في معامل البروتين</option>
            </select>
          </div>
        </div>
      </div>

      {/* Activities Grid */}
      {filteredActivities.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
            <Dumbbell className="w-7 h-7" />
          </div>
          <h3 className="font-bold text-slate-800 text-sm">لا توجد أنشطة رياضية مطابقة للبحث</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            تأكد من كتابة الاسم بالعربية أو أعد ضبط شروط الفلترة
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredActivities.map((act) => {
            const isCurrentlyActive = act.isActive !== false;

            return (
              <div
                key={act.id}
                className={`bg-white rounded-3xl p-4 border transition-all shadow-sm hover:shadow-md flex flex-col justify-between ${
                  !isCurrentlyActive
                    ? 'border-slate-200 bg-slate-50/60 opacity-75'
                    : 'border-slate-200/80 hover:border-[#84CC16]/50'
                }`}
              >
                <div>
                  {/* Top Bar: Name & Badges */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-[#0B132B] text-[#84CC16] flex items-center justify-center shrink-0 font-black text-xs">
                        #{act.sortOrder || 1}
                      </div>
                      <div>
                        <h4 className="font-black text-sm text-[#0B132B]">{act.nameAr}</h4>
                        <span className="text-[10px] text-slate-400 font-mono">ID: {act.id}</span>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                        isCurrentlyActive
                          ? 'bg-[#84CC16]/20 text-[#0B132B] border border-[#84CC16]/30'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {isCurrentlyActive ? 'نشط' : 'معطل'}
                    </span>
                  </div>

                  {/* Scientific Factors Card */}
                  <div className="grid grid-cols-2 gap-2 bg-slate-50 rounded-2xl p-2.5 border border-slate-100 mb-3 text-center">
                    {/* Activity Factor */}
                    <div className="bg-white p-2 rounded-xl border border-slate-100">
                      <span className="text-[10px] text-slate-500 block mb-0.5">معامل النشاط (AMR)</span>
                      <span className="text-base font-black text-[#0B132B] font-mono">
                        {act.activityFactor}
                      </span>
                    </div>

                    {/* Protein Factor */}
                    <div className="bg-white p-2 rounded-xl border border-slate-100">
                      <span className="text-[10px] text-slate-500 block mb-0.5">معامل البروتين (g/kg)</span>
                      <span className="text-base font-black text-[#84CC16] font-mono">
                        {act.proteinFactor}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Admin Actions Bar */}
                {isAdmin && (
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1 text-xs">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingActivity(act);
                          setIsAddEditModalOpen(true);
                        }}
                        className="p-1.5 text-slate-600 hover:text-[#0B132B] hover:bg-slate-100 rounded-xl transition-colors"
                        title="تعديل النشاط"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(act)}
                        className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors"
                        title="حذف النشاط"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleActive(act)}
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-xl flex items-center gap-1 transition-all ${
                        isCurrentlyActive
                          ? 'bg-slate-100 text-slate-700 hover:bg-rose-100 hover:text-rose-700'
                          : 'bg-[#84CC16]/20 text-[#0B132B] hover:bg-[#84CC16]/30'
                      }`}
                    >
                      <Power className="w-3 h-3" />
                      <span>{isCurrentlyActive ? 'تعطيل' : 'تفعيل'}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Activity Modal */}
      <AddEditActivityModal
        isOpen={isAddEditModalOpen}
        onClose={() => {
          setIsAddEditModalOpen(false);
          setEditingActivity(null);
        }}
        onSave={handleSaveActivity}
        activityToEdit={editingActivity}
        existingActivities={activitiesList}
      />

      {/* CSV Import Modal */}
      <ActivityCsvImportModal
        isOpen={isCsvModalOpen}
        onClose={() => setIsCsvModalOpen(false)}
        onImportComplete={() => {
          onReloadActivities();
          setIsCsvModalOpen(false);
        }}
        existingActivities={activitiesList}
      />
    </div>
  );
};
