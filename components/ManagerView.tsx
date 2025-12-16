
import React, { useState, useEffect } from 'react';
import { Order, FabricItem, StyleOption, SystemSettings, Tailor, Customer, Showroom, Factory, Employee } from '../types';
import { useLanguage } from '../utils/LanguageContext';

// Import Sub-components
import { DashboardTab } from './manager/DashboardTab';
import { AnalyticsTab } from './manager/AnalyticsTab';
import { StaffTab } from './manager/StaffTab';
import { ShowroomsTab } from './manager/ShowroomsTab';
import { FactoriesTab } from './manager/FactoriesTab';
import { InventoryTab } from './manager/InventoryTab';
import { StylesTab } from './manager/StylesTab';
import { ReportsTab } from './manager/ReportsTab';
import { SettingsTab } from './manager/SettingsTab';
import { SupportWidget } from './manager/SupportWidget';

export type ManagerTabType = 'dashboard' | 'analytics' | 'management' | 'factories' | 'staff' | 'inventory' | 'styles' | 'settings' | 'reports_fin' | 'reports_ops';

interface ManagerViewProps {
  activeTab: ManagerTabType;
  orders: Order[];
  customers: Customer[];
  inventory: FabricItem[];
  setInventory: React.Dispatch<React.SetStateAction<FabricItem[]>>;
  styleOptions: StyleOption[];
  setStyleOptions: React.Dispatch<React.SetStateAction<StyleOption[]>>;
  tailors: Tailor[];
  setTailors: React.Dispatch<React.SetStateAction<Tailor[]>>;
  showrooms: Showroom[];
  setShowrooms: React.Dispatch<React.SetStateAction<Showroom[]>>;
  factories: Factory[];
  setFactories: React.Dispatch<React.SetStateAction<Factory[]>>;
  settings: SystemSettings;
  setSettings: React.Dispatch<React.SetStateAction<SystemSettings>>;
  onUpdateOrder: (order: Order) => void;
  employees: Employee[];
  setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
  api: any; // Injected API dependency
}

export const ManagerView: React.FC<ManagerViewProps> = (props) => {
  const { t } = useLanguage();
  const [planType, setPlanType] = useState<string>('STANDARD');

  // Fetch Company Info to get Plan Type
  useEffect(() => {
      props.api.auth.getCompanyInfo()
        .then((info: any) => {
            if (info && info.PlanType) {
                setPlanType(info.PlanType);
            }
        })
        .catch((err: any) => console.error("Plan check failed", err));
  }, []);

  // Determine if we should show the default header
  const showHeader = !['dashboard', 'analytics', 'settings'].includes(props.activeTab);

  return (
    <div className="space-y-6 relative h-full">
      {/* Title Header based on Tab (Only if needed) */}
      {showHeader && (
        <div className="mb-6 pb-2 border-b border-gray-200">
           <h1 className="text-2xl font-bold text-navy-900 animate-in fade-in slide-in-from-left-2">
              {props.activeTab === 'management' && t('showrooms')}
              {props.activeTab === 'factories' && t('factories')}
              {props.activeTab === 'staff' && t('staff')}
              {props.activeTab === 'inventory' && t('inventory')}
              {props.activeTab === 'styles' && t('styles')}
              {props.activeTab === 'reports_fin' && t('finance')}
              {props.activeTab === 'reports_ops' && t('workflow')}
           </h1>
        </div>
      )}

      <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
        {props.activeTab === 'dashboard' && <DashboardTab {...props} />}
        
        {props.activeTab === 'analytics' && <AnalyticsTab orders={props.orders} inventory={props.inventory} tailors={props.tailors} showrooms={props.showrooms} />}

        {props.activeTab === 'staff' && (
            <StaffTab 
                employees={props.employees} 
                setEmployees={props.setEmployees} 
                showrooms={props.showrooms} 
                factories={props.factories} 
                api={props.api}
                planType={planType}
            />
        )}
        
        {props.activeTab === 'management' && (
            <ShowroomsTab 
                showrooms={props.showrooms} 
                setShowrooms={props.setShowrooms} 
                factories={props.factories} 
                setFactories={props.setFactories} 
                api={props.api} 
                planType={planType}
            />
        )}
        
        {props.activeTab === 'factories' && (
            <FactoriesTab 
                factories={props.factories} 
                setFactories={props.setFactories} 
                api={props.api}
                planType={planType}
            />
        )}
        
        {props.activeTab === 'inventory' && (
            <InventoryTab 
                inventory={props.inventory} 
                setInventory={props.setInventory} 
            />
        )}
        
        {props.activeTab === 'styles' && (
            <StylesTab 
                styleOptions={props.styleOptions} 
                setStyleOptions={props.setStyleOptions} 
            />
        )}
        
        {props.activeTab === 'reports_fin' && (
            <ReportsTab 
                orders={props.orders} 
                showrooms={props.showrooms} 
                settings={props.settings} 
                type="financial" 
                factories={props.factories} 
                tailors={props.tailors} 
                onUpdateOrder={props.onUpdateOrder} 
            />
        )}
        
        {props.activeTab === 'reports_ops' && (
            <ReportsTab 
                orders={props.orders} 
                showrooms={props.showrooms} 
                settings={props.settings} 
                type="operational" 
                factories={props.factories} 
                tailors={props.tailors} 
                onUpdateOrder={props.onUpdateOrder} 
            />
        )}
        
        {props.activeTab === 'settings' && (
            <SettingsTab 
                settings={props.settings} 
                setSettings={props.setSettings} 
                api={props.api}
            />
        )}
      </div>

      {/* Tech Support Chat Widget */}
      <SupportWidget api={props.api} />
    </div>
  );
};
