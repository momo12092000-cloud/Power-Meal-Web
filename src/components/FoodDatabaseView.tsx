import React, { useState, useEffect } from 'react';
import { FoodItem, FoodCategory } from '../types';
import { OFFICIAL_CATEGORIES, FoodRepositoryService } from '../services/foodRepository';
import { AddEditFoodModal } from './AddEditFoodModal';
import { CsvImportModal } from './CsvImportModal';
import { AdminLoginModal } from './AdminLoginModal';
import { 
  Search, Star, Plus, Database, Shield, ShieldCheck, Download, 
  Upload, Filter, Trash2, Edit3, Power, Check, Info, Lock 
} from 'lucide-react';

interface FoodDatabaseViewProps {
  foodsList: FoodItem[];
  onReloadFoods: () => void;
  onToggleFavorite: (foodId: string) => void;
  onSelectFoodToAdd: (food: FoodItem) => void;
  userId: string;
  isAdmin?: boolean;
  setIsAdmin?: (val: boolean) => void;
  onOpenAdminModal?: () => void;
}

export const FoodDatabaseView: React.FC<FoodDatabaseViewProps> = ({
  foodsList,
  onReloadFoods,
  onToggleFavorite,
  onSelectFoodToAdd,
  userId,
  isAdmin: propsIsAdmin,
  setIsAdmin: propsSetIsAdmin,
  onOpenAdminModal: propsOnOpenAdminModal,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'official' | 'custom' | 'favorites'>('all');
  const [statusFilter, setStatusFilter] = useState<'active' | 'disabled' | 'all'>('active');

  // Admin state fallback
  const [internalIsAdmin, setInternalIsAdmin] = useState<boolean>(false);
  const [internalAdminModalOpen, setInternalAdminModalOpen] = useState<boolean>(false);

  const isAdmin = propsIsAdmin !== undefined ? propsIsAdmin : internalIsAdmin;
  const setIsAdmin = propsSetIsAdmin || setInternalIsAdmin;
 const isAdminModalOpen = internalAdminModalOpen;

const openAdminModal = () => {
  if (propsOnOpenAdminModal) {
    propsOnOpenAdminModal();
  } else {
    setInternalAdminModalOpen(true);
  }
};
  // Modals
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState<boolean>(false);
  const [editingFood, setEditingFood] = useState<FoodItem | null>(null);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState<boolean>(false);

  // Filtered Foods
  const filteredFoods = foodsList.filter((food) => {
    // Active status check (non-admins only see active foods)
if (
  !isAdmin &&
  food.isActive === false &&
  !(food.createdBy === userId && !food.isOfficial)
) {
  return false;
}
    if (isAdmin && statusFilter === 'active' && food.isActive === false) return false;
    if (isAdmin && statusFilter === 'disabled' && food.isActive !== false) return false;

    // Search term matching Arabic & English
    const searchClean = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !searchClean ||
      food.nameAr.toLowerCase().includes(searchClean) ||
      (food.nameEn && food.nameEn.toLowerCase().includes(searchClean));

    if (!matchesSearch) return false;

    // Type filter
    if (typeFilter === 'official' && !food.isOfficial) return false;
    if (typeFilter === 'custom' && food.isOfficial) return false;
    if (typeFilter === 'favorites' && !food.isFavorite) return false;

    // Category filter
    if (selectedCategory !== 'all' && food.category !== selectedCategory) return false;

    return true;
  });

  

  const handleToggleActive = async (food: FoodItem) => {
    const newStatus = food.isActive === false ? true : false;
    await FoodRepositoryService.toggleActiveStatus(food.id, newStatus);
    onReloadFoods();
  };
const handleSaveFood = async (
  foodData: Omit<FoodItem, 'id'>,
  isOfficial: boolean
) => {
  const effectiveOfficial = isAdmin && isOfficial;

  const sanitizedData = {
    ...foodData,
    isOfficial: effectiveOfficial,
    isVerified: effectiveOfficial,
    createdBy: effectiveOfficial ? 'system_admin' : userId,
  };

  if (editingFood) {
    await FoodRepositoryService.updateFood(
      editingFood.id,
      sanitizedData
    );
  } else {
    await FoodRepositoryService.addFood(
      sanitizedData,
      effectiveOfficial,
      effectiveOfficial ? 'system_admin' : userId
    );
  }

  onReloadFoods();
};
  const handleDelete = async (food: FoodItem) => {
    if (window.confirm(`هل أنت تأكد من حذف "${food.nameAr}" من قاعدة البيانات؟`)) {
      await FoodRepositoryService.deleteFood(food.id);
      onReloadFoods();
    }
  };

  const handleExportCSV = () => {
    const csvContent = FoodRepositoryService.exportToCSV(filteredFoods);
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `powermeah_food_database_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 pb-24 text-right">
      {/* Header Banner & Admin Toolbar */}
      <div className="bg-[#0B132B] text-white p-5 rounded-3xl border border-[#84CC16]/30 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#84CC16]/20 border border-[#84CC16]/40 flex items-center justify-center">
              <Database className="w-6 h-6 text-[#84CC16]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black tracking-wide">قاعدة الأطعمة المركزية</h2>
                {isAdmin ? (
                  <span className="text-[10px] bg-[#84CC16] text-[#0B132B] px-2 py-0.5 rounded-full font-black border border-[#84CC16]/40 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    <span>مسؤول المادة (Admin)</span>
                  </span>
                ) : (
                  <span className="text-[10px] bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded-full font-bold border border-slate-700">
                    قاعدة بيانات موحدة
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300 mt-1">
                قائمة الأطعمة المعتمدة مع القيم الغذائية بدقة للجرام للرياضيين
              </p>
            </div>
          </div>
        </div>

    {/* Action Buttons Toolbar */}
<div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">

  {/* متاح لكل المستخدمين */}
  <button
    onClick={() => {
      setEditingFood(null);
      setIsAddEditModalOpen(true);
    }}
    className="bg-[#84CC16] hover:bg-[#84CC16]/90 text-[#0B132B] font-extrabold text-xs px-3.5 py-2 rounded-xl transition-all shadow-md flex items-center gap-1.5 active:scale-95"
  >
    <Plus className="w-4 h-4 stroke-[3]" />
    <span>إضافة طعام خاص بي</span>
  </button>

  {/* أدوات الأدمن فقط */}
  {isAdmin && (
    <>
      <button
        onClick={() => setIsCsvModalOpen(true)}
        className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs px-3 py-2 rounded-xl border border-slate-700 transition-all flex items-center gap-1.5"
      >
        <Upload className="w-3.5 h-3.5 text-[#84CC16]" />
        <span>استيراد CSV</span>
      </button>

      <button
        onClick={handleExportCSV}
        className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs px-3 py-2 rounded-xl border border-slate-700 transition-all flex items-center gap-1.5 mr-auto"
      >
        <Download className="w-3.5 h-3.5 text-[#22D3EE]" />
        <span>تصدير البيانات</span>
      </button>
    </>
  )}

</div>

</div>

{/* Main Filter Tabs (الكل، المعتمدة، أطعمتي، المفضلة) */}
      <div className="grid grid-cols-4 gap-1.5 bg-slate-200/80 p-1.5 rounded-2xl text-xs font-bold text-center">
        <button
          onClick={() => setTypeFilter('all')}
          className={`py-2 rounded-xl transition-all ${
            typeFilter === 'all'
              ? 'bg-[#0B132B] text-white shadow-sm'
              : 'text-slate-700 hover:text-slate-900'
          }`}
        >
          الكل ({foodsList.length})
        </button>

        <button
          onClick={() => setTypeFilter('official')}
          className={`py-2 rounded-xl transition-all ${
            typeFilter === 'official'
              ? 'bg-[#0B132B] text-[#84CC16] shadow-sm'
              : 'text-slate-700 hover:text-slate-900'
          }`}
        >
          المعتمدة ⭐
        </button>

        <button
          onClick={() => setTypeFilter('custom')}
          className={`py-2 rounded-xl transition-all ${
            typeFilter === 'custom'
              ? 'bg-[#0B132B] text-[#22D3EE] shadow-sm'
              : 'text-slate-700 hover:text-slate-900'
          }`}
        >
          أطعمتي الخاصة 👤
        </button>

        <button
          onClick={() => setTypeFilter('favorites')}
          className={`py-2 rounded-xl transition-all ${
            typeFilter === 'favorites'
              ? 'bg-[#0B132B] text-amber-400 shadow-sm'
              : 'text-slate-700 hover:text-slate-900'
          }`}
        >
          المفضلة ❤️
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="ابحث عن الطعام باللغة العربية (مثلاً: دجاج، أرز)..."
          className="w-full bg-white border border-slate-200 rounded-2xl pr-10 pl-4 py-3 text-sm font-medium text-slate-800 shadow-sm focus:outline-none focus:border-[#84CC16]"
        />
        <Search className="w-5 h-5 text-slate-400 absolute right-3.5 top-3.5" />
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
            selectedCategory === 'all'
              ? 'bg-[#16A085] text-white border-[#16A085] shadow-sm'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          }`}
        >
          كل التصنيفات
        </button>

        {OFFICIAL_CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border flex items-center gap-1 ${
                isActive
                  ? 'bg-[#16A085] text-white border-[#16A085] shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.nameAr}</span>
            </button>
          );
        })}
      </div>

      {/* Admin Status Filter (Active / Disabled) */}
      {isAdmin && (
        <div className="flex items-center gap-2 bg-slate-100 p-2 rounded-2xl text-xs font-bold text-slate-700">
          <span className="text-slate-500 font-normal">عرض للأدمن:</span>
          <button
            onClick={() => setStatusFilter('active')}
            className={`px-3 py-1 rounded-xl transition-all ${
              statusFilter === 'active' ? 'bg-emerald-600 text-white' : 'hover:bg-slate-200'
            }`}
          >
            الأطعمة النشطة فقط
          </button>
          <button
            onClick={() => setStatusFilter('disabled')}
            className={`px-3 py-1 rounded-xl transition-all ${
              statusFilter === 'disabled' ? 'bg-rose-600 text-white' : 'hover:bg-slate-200'
            }`}
          >
            الأطعمة المعطلة فقط
          </button>
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1 rounded-xl transition-all ${
              statusFilter === 'all' ? 'bg-slate-800 text-white' : 'hover:bg-slate-200'
            }`}
          >
            عرض كافة الحالات
          </button>
        </div>
      )}

      {/* Food Items List / Grid */}
      {filteredFoods.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-3xl border border-slate-100 p-6 space-y-2">
          <Database className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-700">لم يتم العثور على أطعمة مطابقة</h3>
          <p className="text-xs text-slate-400 max-w-xs mx-auto">
            جرب استخدام كلمات بحث أخرى أو تغيير الفلتر، أو أضف طعاماً جديداً لقاعدة البيانات.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {filteredFoods.map((food) => {
            const ref = food.referenceAmountGrams || 100;
            const cal100 = Math.round((food.caloriesPerGram || 0) * ref);
            const p100 = Math.round((food.proteinPerGram || 0) * ref * 10) / 10;
            const c100 = Math.round((food.carbPerGram || 0) * ref * 10) / 10;
            const f100 = Math.round((food.fatPerGram || 0) * ref * 10) / 10;

            const fiber100 = food.fiberPerGram ? Math.round(food.fiberPerGram * ref * 10) / 10 : undefined;
            const sodium100 = food.sodiumPerGram ? Math.round(food.sodiumPerGram * ref * 10) / 10 : undefined;

            return (
              <div
                key={food.id}
                className={`bg-white p-4 rounded-3xl border shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-3 relative ${
                  food.isActive === false ? 'border-rose-300 opacity-60 bg-rose-50/20' : 'border-slate-100'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="text-sm font-bold text-slate-900">{food.nameAr}</h3>
                      {food.isOfficial ? (
                        <span className="text-[9px] bg-[#84CC16]/20 text-[#16A085] px-1.5 py-0.5 rounded-full font-bold">
                          معتمد ⭐
                        </span>
                      ) : (
                        <span className="text-[9px] bg-sky-100 text-sky-700 px-1.5 py-0.5 rounded-full font-bold">
                          خاص 👤
                        </span>
                      )}

                      {isAdmin && food.isActive === false && (
                        <span className="text-[9px] bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded-full font-bold">
                          معطل
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                      <span>لكل {ref} {food.servingUnit || 'جرام'}</span>
                    </div>
                  </div>

                  {/* Favorite Toggle Button */}
                  <button
                    onClick={() => onToggleFavorite(food.id)}
                    className={`p-1.5 rounded-xl transition-colors ${
                      food.isFavorite
                        ? 'text-amber-500 bg-amber-50'
                        : 'text-slate-300 hover:text-amber-500'
                    }`}
                    title="إضافة للمفضلة"
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </button>
                </div>

                {/* Macros Badge Table */}
                <div className="bg-slate-50 p-2.5 rounded-2xl grid grid-cols-4 gap-1 text-center text-xs">
                  <div>
                    <div className="text-slate-400 text-[10px]">سعرات</div>
                    <div className="font-extrabold text-[#F5B942]">{cal100}</div>
                  </div>
                  <div>
                    <div className="text-[#16A085] text-[10px] font-bold">بروتين</div>
                    <div className="font-bold text-slate-800">{p100}g</div>
                  </div>
                  <div>
                    <div className="text-[#22D3EE] text-[10px] font-bold">كارـب</div>
                    <div className="font-bold text-slate-800">{c100}g</div>
                  </div>
                  <div>
                    <div className="text-[#F5B942] text-[10px] font-bold">دهون</div>
                    <div className="font-bold text-slate-800">{f100}g</div>
                  </div>
                </div>

                {/* Micro Nutrients Summary if available */}
                {(fiber100 !== undefined || sodium100 !== undefined) && (
                  <div className="flex items-center justify-around text-[10px] text-slate-500 bg-slate-100/60 p-1.5 rounded-xl">
                    {fiber100 !== undefined && <span>ألياف: {fiber100}g</span>}
                    {sodium100 !== undefined && <span>صوديوم: {sodium100}mg</span>}
                  </div>
                )}

                {/* Admin Management Toolbar */}
               {(isAdmin || (!food.isOfficial && food.createdBy === userId)) && (
  <div className="pt-1 flex items-center justify-between gap-1 border-t border-slate-100 text-xs">
                    <button
                      onClick={() => {
                        setEditingFood(food);
                        setIsAddEditModalOpen(true);
                      }}
                      className="text-slate-600 hover:text-[#16A085] flex items-center gap-1 py-1 px-2 rounded-lg hover:bg-slate-100 font-bold"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>تعديل</span>
                    </button>

                    <button
                      onClick={() => handleToggleActive(food)}
                      className={`flex items-center gap-1 py-1 px-2 rounded-lg font-bold ${
                        food.isActive === false
                          ? 'text-emerald-600 hover:bg-emerald-50'
                          : 'text-amber-600 hover:bg-amber-50'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      <span>{food.isActive === false ? 'تفعيل' : 'تعطيل'}</span>
                    </button>

                    <button
                      onClick={() => handleDelete(food)}
                      className="text-rose-500 hover:text-rose-700 flex items-center gap-1 py-1 px-2 rounded-lg hover:bg-rose-50 font-bold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف</span>
                    </button>
                  </div>
                )}

                {/* Main Action Button: Add to meal */}
               {food.isActive === false ? (
  <button
    type="button"
    disabled
    className="w-full bg-slate-100 text-slate-400 font-extrabold text-xs py-2.5 rounded-xl cursor-not-allowed flex items-center justify-center gap-1.5"
  >
    <Lock className="w-4 h-4" />
    <span>الطعام معطّل</span>
  </button>
) : (
  <button
    type="button"
    onClick={() => onSelectFoodToAdd(food)}
    className="w-full bg-[#84CC16]/15 hover:bg-[#84CC16] hover:text-[#0B132B] text-[#16A085] font-extrabold text-xs py-2.5 rounded-xl transition-all active:scale-98 flex items-center justify-center gap-1.5"
  >
    <Plus className="w-4 h-4 stroke-[3]" />
    <span>إضافة للوجبة الآن</span>
  </button>
)}
              </div>
            );
          })}
        </div>
      )}

      {/* Admin Login Modal */}
      <AdminLoginModal
        isOpen={isAdminModalOpen}
        onClose={() => setInternalAdminModalOpen(false)}
        onSuccess={() => setIsAdmin(true)}
      />

      {/* Add / Edit Food Modal */}
      <AddEditFoodModal
        isOpen={isAddEditModalOpen}
        onClose={() => setIsAddEditModalOpen(false)}
        onSave={handleSaveFood}
        editingFood={editingFood}
        isAdmin={isAdmin}
        allFoods={foodsList}
      />

      {/* CSV Import Modal */}
      <CsvImportModal
        isOpen={isCsvModalOpen}
        onClose={() => setIsCsvModalOpen(false)}
        onImportComplete={() => {
          onReloadFoods();
        }}
        isAdmin={isAdmin}
      />
    </div>
  );
};
