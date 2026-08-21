import React from 'react';
import { Home, Utensils, Database, BarChart3, User, Plus } from 'lucide-react';

export type NavTab = 'dashboard' | 'meals' | 'foods' | 'progress' | 'profile';

interface BottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onFloatingAddClick: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabChange,
  onFloatingAddClick,
}) => {
  const tabs = [
    { id: 'dashboard' as NavTab, label: 'الرئيسية', icon: Home },
    { id: 'meals' as NavTab, label: 'الوجبات', icon: Utensils },
    { id: 'progress' as NavTab, label: 'التقدم', icon: BarChart3 },
    { id: 'profile' as NavTab, label: 'حسابي', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-lg px-2 py-2">
      <div className="max-w-md mx-auto relative flex items-center justify-around">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const IconComponent = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all duration-200 active:scale-95 ${
                isActive ? 'text-[#16A085] font-bold' : 'text-[#64748B] hover:text-slate-800 font-medium'
              }`}
            >
              <div
                className={`p-1.5 rounded-xl transition-all ${
                  isActive ? 'bg-[#16A085]/10' : 'bg-transparent'
                }`}
              >
                <IconComponent className="w-5 h-5" />
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight">{tab.label}</span>
            </button>
          );
        })}

        {/* Floating Action Button (+ إضافة طعام / وجبة) */}
        <button
          onClick={onFloatingAddClick}
          className={`absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full text-white flex items-center justify-center transition-all active:scale-90 border-2 border-white ${
            activeTab === 'foods'
              ? 'bg-[#16A085] ring-4 ring-[#16A085]/30 shadow-xl shadow-[#16A085]/40 scale-105'
              : 'bg-[#16A085] hover:bg-[#16A085]/90 shadow-lg shadow-[#16A085]/30'
          }`}
          title="إضافة طعام سريع"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>
      </div>
    </nav>
  );
};
