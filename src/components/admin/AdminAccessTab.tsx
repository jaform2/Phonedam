import React, { useState } from 'react';
import { Shield, Trash2, UserPlus } from 'lucide-react';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatNumber } from '../../i18n/translations';
import { AdminUserRecord, ImportAuditLogRecord } from '../../types/phone';

interface AdminAccessTabProps {
  admins: AdminUserRecord[];
  importLogs: ImportAuditLogRecord[];
  isBootstrappedSuperAdmin: boolean;
  currentUid: string;
  onAddAdmin: (input: {
    uid: string;
    email: string;
    displayName: string;
    role: 'super_admin' | 'editor';
  }) => Promise<void>;
  onRemoveAdmin: (uid: string) => Promise<void>;
}

export const AdminAccessTab: React.FC<AdminAccessTabProps> = ({
  admins,
  importLogs,
  isBootstrappedSuperAdmin,
  currentUid,
  onAddAdmin,
  onRemoveAdmin,
}) => {
  const { lang, t } = useLanguage();
  const [uid, setUid] = useState('');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<'super_admin' | 'editor'>('editor');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!uid.trim() || !email.trim() || !displayName.trim()) return;
    setSubmitting(true);
    try {
      await onAddAdmin({
        uid: uid.trim(),
        email: email.trim(),
        displayName: displayName.trim(),
        role,
      });
      setUid('');
      setEmail('');
      setDisplayName('');
      setRole('editor');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save admin');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <h2 className="font-display text-xl font-bold text-[#0B1F44]">
          {t.admin.access.title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          {t.admin.access.subtitle}
        </p>

        <div className="mt-5 p-4 rounded-xl bg-blue-50/70 border border-blue-200 flex items-center gap-3">
          <Shield className="w-5 h-5 text-blue-700 shrink-0" aria-hidden="true" />
          <div className="text-xs sm:text-sm">
            <p className="font-bold text-[#0B1F44]">{t.admin.access.bootstrappedBadge}</p>
            <p className="text-slate-600 font-mono">{BOOTSTRAPPED_ADMIN_EMAIL}</p>
          </div>
        </div>

        {/* Add Admin Form (Super Admin only) */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          <h3 className="font-display text-base font-bold text-[#0B1F44] mb-3">
            {t.admin.access.addAdminTitle}
          </h3>
          {isBootstrappedSuperAdmin ? (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={uid}
                onChange={(e) => setUid(e.target.value)}
                placeholder={t.admin.access.uidLabel}
                className="h-11 px-3 rounded-lg border border-slate-300 text-xs sm:text-sm font-mono focus:border-blue-700 focus:outline-none"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.admin.access.emailLabel}
                className="h-11 px-3 rounded-lg border border-slate-300 text-xs sm:text-sm focus:border-blue-700 focus:outline-none"
              />
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={t.admin.access.displayNameLabel}
                className="h-11 px-3 rounded-lg border border-slate-300 text-xs sm:text-sm focus:border-blue-700 focus:outline-none"
              />
              <div className="flex gap-2">
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'super_admin' | 'editor')}
                  aria-label={t.admin.access.roleLabel}
                  className="h-11 px-3 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-medium cursor-pointer"
                >
                  <option value="editor">{t.admin.roleEditor}</option>
                  <option value="super_admin">{t.admin.roleSuperAdmin}</option>
                </select>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-1.5 px-4 h-11 rounded-lg bg-[#0B1F44] hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  <UserPlus className="w-4 h-4 text-amber-300" aria-hidden="true" />
                  <span>{t.admin.access.addBtn}</span>
                </button>
              </div>
              {errorMsg && (
                <p className="sm:col-span-2 lg:col-span-4 text-xs text-red-600 font-medium">
                  {errorMsg}
                </p>
              )}
            </form>
          ) : (
            <p className="text-xs text-slate-500">{t.admin.access.onlySuperAdminNote}</p>
          )}
        </div>

        {/* Admin Roster */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          <h3 className="font-display text-base font-bold text-[#0B1F44] mb-3">
            {t.admin.access.rosterTitle}
          </h3>
          {admins.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {admins.map((adm) => (
                <div
                  key={adm.uid}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-bold text-[#0B1F44]">
                      {adm.displayName} ·{' '}
                      <span className="text-xs font-semibold text-blue-700">
                        {adm.role === 'super_admin'
                          ? t.admin.roleSuperAdmin
                          : t.admin.roleEditor}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 font-mono">
                      {adm.email} · UID: {adm.uid}
                    </p>
                  </div>
                  {isBootstrappedSuperAdmin && adm.uid !== currentUid && (
                    <button
                      type="button"
                      onClick={() => void onRemoveAdmin(adm.uid)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 self-start sm:self-auto cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.admin.access.removeBtn}</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              {BOOTSTRAPPED_ADMIN_EMAIL} ({t.admin.roleSuperAdmin})
            </p>
          )}
        </div>
      </div>

      {/* Audit Logs */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <h3 className="font-display text-lg font-bold text-[#0B1F44] mb-3">
          {t.admin.access.importLogsTitle}
        </h3>
        {importLogs.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {importLogs.map((log) => (
              <div
                key={log.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono-num"
              >
                <div>
                  <span className="font-bold text-[#0B1F44] uppercase">
                    {log.sourceType}
                  </span>{' '}
                  · {formatNumber(log.importedModelsCount, lang)} models (
                  {formatNumber(log.importedVariantsCount, lang)} variants) ·{' '}
                  {formatNumber(log.skippedDuplicatesCount, lang)} skipped ·{' '}
                  {formatNumber(log.errorCount, lang)} errors
                </div>
                <span className="text-slate-500">
                  {log.createdAtMs ? new Date(log.createdAtMs).toLocaleString() : '—'}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500">{t.admin.overview.noImportsYet}</p>
        )}
      </div>
    </div>
  );
};
