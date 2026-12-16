import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  FileSpreadsheet,
  LayoutDashboard,
  ListChecks,
  Lock,
  LogIn,
  LogOut,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  addAdminInFirestore,
  listAdminsFromFirestore,
  listImportLogsFromFirestore,
  removeAdminInFirestore,
} from '../../services/firestoreCatalog';
import { AdminUserRecord, ImportAuditLogRecord, Phone } from '../../types/phone';
import { AdminAccessTab } from './AdminAccessTab';
import { AdminBulkImportTab } from './AdminBulkImportTab';
import { AdminManagePhonesTab } from './AdminManagePhonesTab';
import { AdminOverviewTab } from './AdminOverviewTab';
import { AdminPhoneFormTab } from './AdminPhoneFormTab';

type AdminTab = 'overview' | 'manage' | 'form' | 'bulkImport' | 'access';

interface AdminDashboardViewProps {
  phones: Phone[];
  deletedDemoPhones: Phone[];
  firestoreIds: ReadonlySet<string>;
  onSavePhone: (phone: Phone) => Promise<void>;
  onDeletePhone: (phone: Phone) => Promise<void>;
  onRestoreDemoPhone: (phoneId: string) => Promise<void>;
  onBulkCommitToFirestore: (
    phones: Phone[],
    meta: {
      sourceType: 'csv' | 'json';
      skippedDuplicatesCount: number;
      errorCount: number;
    }
  ) => Promise<void>;
  onExitAdmin: () => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  phones,
  deletedDemoPhones,
  firestoreIds,
  onSavePhone,
  onDeletePhone,
  onRestoreDemoPhone,
  onBulkCommitToFirestore,
  onExitAdmin,
}) => {
  const { t } = useLanguage();
  const {
    user,
    authReady,
    checkingAdmin,
    isAdmin,
    isBootstrappedSuperAdmin,
    adminRole,
    authError,
    signInWithGoogle,
    signOutUser,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [editingPhone, setEditingPhone] = useState<Phone | null>(null);
  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);
  const [importLogs, setImportLogs] = useState<ImportAuditLogRecord[]>([]);

  const loadAdminMetadata = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [admList, logs] = await Promise.all([
        listAdminsFromFirestore(),
        listImportLogsFromFirestore(),
      ]);
      setAdmins(admList);
      setImportLogs(logs);
    } catch (err) {
      console.error('Admin metadata load error:', err);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      void loadAdminMetadata();
    } else {
      setAdmins([]);
      setImportLogs([]);
    }
  }, [isAdmin, loadAdminMetadata]);

  // 1. Auth Loading Gate
  if (!authReady || checkingAdmin) {
    return (
      <section className="py-16 px-4">
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <div className="w-10 h-10 border-4 border-blue-700 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium text-slate-600">
            {t.admin.verifyingAccess}
          </p>
        </div>
      </section>
    );
  }

  // 2. Unauthenticated Gate (No admin data or controls exposed)
  if (!user) {
    return (
      <section className="py-12 sm:py-16 px-4">
        <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-[#0B1F44] text-amber-300 flex items-center justify-center">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0B1F44]">
              {t.admin.authGateTitle}
            </h1>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              {t.admin.authGateDesc}
            </p>
          </div>
          <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3">
            {t.admin.authPrivacyNote}
          </p>
          {authError && (
            <p className="text-xs text-red-600 font-medium">{authError}</p>
          )}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-xl bg-[#0B1F44] hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
            >
              <LogIn className="w-4 h-4 text-amber-300" aria-hidden="true" />
              <span>{t.admin.signInWithGoogle}</span>
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[46px] rounded-xl border border-slate-300 text-slate-700 hover:border-blue-600 text-sm font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t.admin.backToSite}</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // 3. Authenticated Non-Admin Authorization Gate
  if (!isAdmin) {
    return (
      <section className="py-12 sm:py-16 px-4">
        <div className="max-w-lg mx-auto bg-white border border-red-200 rounded-2xl p-6 sm:p-8 space-y-5 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0B1F44]">
              {t.admin.accessDeniedTitle}
            </h1>
            <p className="text-sm text-slate-600 mt-1.5">{t.admin.accessDeniedDesc}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#0B1F44] hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>{t.admin.signOut}</span>
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-xl border border-slate-300 text-slate-700 hover:border-blue-600 text-sm font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{t.admin.backToSite}</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  const tabs: { key: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'overview', label: t.admin.tabs.overview, icon: LayoutDashboard },
    { key: 'manage', label: t.admin.tabs.manage, icon: ListChecks },
    { key: 'form', label: t.admin.tabs.form, icon: PlusCircle },
    { key: 'bulkImport', label: t.admin.tabs.bulkImport, icon: FileSpreadsheet },
    { key: 'access', label: t.admin.tabs.access, icon: ShieldCheck },
  ];

  const handleOpenEdit = (phone: Phone) => {
    setEditingPhone(phone);
    setActiveTab('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCreate = () => {
    setEditingPhone(null);
    setActiveTab('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCommitBulk = async (
    batchPhones: Phone[],
    meta: {
      sourceType: 'csv' | 'json';
      skippedDuplicatesCount: number;
      errorCount: number;
    }
  ) => {
    await onBulkCommitToFirestore(batchPhones, meta);
    await loadAdminMetadata();
  };

  return (
    <section className="py-6 sm:py-10 bg-slate-50 min-h-[75vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Admin Header */}
        <div className="bg-[#0B1F44] text-white rounded-2xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-amber-300 uppercase tracking-wider mb-1">
              {adminRole === 'super_admin'
                ? t.admin.roleSuperAdmin
                : t.admin.roleEditor}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              {t.admin.portalTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              {t.admin.portalSubtitle}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="text-xs text-slate-300">
              <span>{t.admin.signedInAs}: </span>
              <span className="font-semibold text-white">{user.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onExitAdmin}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-blue-900 hover:bg-blue-800 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.admin.backToSite}</span>
              </button>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-amber-400 hover:bg-amber-300 text-xs font-semibold text-[#0B1F44] whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.admin.signOut}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Android-Friendly Scrollable / Wrapping Tab Strip */}
        <div
          role="tablist"
          aria-label="Admin sections"
          className="flex flex-wrap gap-2 bg-white border border-slate-200 rounded-xl p-2"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => {
                  if (tab.key === 'form' && activeTab !== 'form') {
                    setEditingPhone(null);
                  }
                  setActiveTab(tab.key);
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[42px] rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#0B1F44] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${isActive ? 'text-amber-300' : 'text-blue-700'}`}
                  aria-hidden="true"
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Tab Content */}
        {activeTab === 'overview' && (
          <AdminOverviewTab
            phones={phones}
            firestoreIds={firestoreIds}
            importLogs={importLogs}
            onEditPhone={handleOpenEdit}
            onAddNewPhone={handleOpenCreate}
            onOpenManage={() => setActiveTab('manage')}
          />
        )}

        {activeTab === 'manage' && (
          <AdminManagePhonesTab
            phones={phones}
            deletedDemoPhones={deletedDemoPhones}
            firestoreIds={firestoreIds}
            onAddNewPhone={handleOpenCreate}
            onEditPhone={handleOpenEdit}
            onDeletePhone={onDeletePhone}
            onRestoreDemoPhone={onRestoreDemoPhone}
          />
        )}

        {activeTab === 'form' && (
          <AdminPhoneFormTab
            initialPhone={editingPhone}
            onSavePhone={onSavePhone}
            onResetToNew={() => setEditingPhone(null)}
          />
        )}

        {activeTab === 'bulkImport' && (
          <AdminBulkImportTab
            allPhones={phones}
            onCommitImportToFirestore={handleCommitBulk}
          />
        )}

        {activeTab === 'access' && (
          <AdminAccessTab
            admins={admins}
            importLogs={importLogs}
            isBootstrappedSuperAdmin={isBootstrappedSuperAdmin}
            currentUid={user.uid}
            onAddAdmin={async (input) => {
              await addAdminInFirestore({
                ...input,
                addedByUid: user.uid,
              });
              await loadAdminMetadata();
            }}
            onRemoveAdmin={async (uid) => {
              await removeAdminInFirestore(uid);
              await loadAdminMetadata();
            }}
          />
        )}
      </div>
    </section>
  );
};
