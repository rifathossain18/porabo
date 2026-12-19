import { Activity, Database, Lock, RefreshCw, Shield } from "lucide-react";
import { cfD1, CLOUDFLARE_D1_SCHEMA, D1DiagnosticLog } from "../../lib/cloudflareD1";

interface AdminSystemSectionProps {
  isCloudflareActive: boolean;
  isSettingsActive: boolean;
  diagnosticLogs: D1DiagnosticLog[];
  onLockSession: () => void;
}

export function AdminSystemSection({
  isCloudflareActive,
  isSettingsActive,
  diagnosticLogs,
  onLockSession,
}: AdminSystemSectionProps) {
  return (
    <>
      {isCloudflareActive && (
        <div className="space-y-4">
          <div className="bg-white border border-blue-200 rounded-3xl p-5">
            <h3 className="text-sm font-bold text-white mb-2">SQL Schema</h3>
            <pre className="bg-slate-50 p-3 rounded-xl text-[10px] font-mono text-slate-600 overflow-auto max-h-96">
              {CLOUDFLARE_D1_SCHEMA}
            </pre>
          </div>
          <div className="bg-white border border-blue-200 rounded-3xl p-5">
            <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-700" /> Query Log (
              {diagnosticLogs.length})
            </h3>
            <div className="overflow-auto max-h-72 rounded-xl border border-slate-200">
              <table className="w-full text-[11px] font-mono">
                <thead className="bg-white text-slate-500 sticky top-0">
                  <tr>
                    <th className="p-2 text-left">Time</th>
                    <th className="p-2 text-left">Operation</th>
                    <th className="p-2 text-left">Latency</th>
                    <th className="p-2 text-left">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {diagnosticLogs.slice(0, 30).map((log) => (
                    <tr key={log.id}>
                      <td className="p-2 text-slate-500">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="p-2 text-blue-700 truncate max-w-xs">
                        {log.operation}
                      </td>
                      <td className="p-2 text-emerald-700">
                        {log.executionTimeMs}ms
                      </td>
                      <td className="p-2">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] ${log.status === "SUCCESS" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}
                        >
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {isSettingsActive && (
        <div className="max-w-lg mx-auto space-y-4">
          <div className="bg-white border border-blue-200 rounded-3xl p-5 space-y-4 text-center">
            <div className="w-16 h-16 rounded-full bg-blue-500/20 text-blue-700 mx-auto flex items-center justify-center border border-blue-500/30">
              <Shield className="w-8 h-8" />
            </div>
            <h2 className="text-base font-bold text-white">
              Admin Password Security
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
              Your master password is securely hashed and stored in Cloudflare
              D1.
            </p>
            <button
              onClick={onLockSession}
              className="w-full py-2.5 bg-rose-50 hover:bg-rose-50 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" /> Lock Session Now
            </button>
          </div>

          <div className="bg-white border border-amber-700/50 rounded-3xl p-5 space-y-3">
            <h4 className="text-sm font-semibold text-white flex items-center gap-1.5">
              <Database className="w-4 h-4 text-amber-700" />
              Flatten Legacy User Data
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              If admin panel shows blank teacher fields, run this once. It
              converts nested <code>teacherDetails</code> into flat top-level
              fields for all users.
            </p>
            <button
              type="button"
              onClick={migrateUsers}
              className="w-full py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Run Data Migration
            </button>
          </div>
          <div className="bg-white border border-blue-200 rounded-3xl p-5 space-y-3">
            <h4 className="text-sm font-semibold text-white flex items-center gap-1.5">
              <Database className="w-4 h-4 text-blue-700" />
              Move legacy images to R2
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Move existing profile photos and verification images out of D1.
              Account details and image references remain in D1; image files
              are stored privately in the configured R2 bucket.
            </p>
            <button
              type="button"
              onClick={migrateVerificationFiles}
              className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Migrate old images to R2
            </button>
          </div>
        </div>
      )}
    </>
  );
}

async function migrateVerificationFiles() {
  if (
    !confirm(
      "Copy existing profile and verification images from D1 to the private R2 bucket? This can take multiple batches.",
    )
  ) {
    return;
  }

  let migrated = 0;
  let failed = 0;
  let remaining = 0;
  try {
    for (let batch = 0; batch < 100; batch++) {
      const result = await cfD1.migrateVerificationFiles();
      migrated += result.migrated;
      failed += result.failed;
      remaining = result.remaining;
      if (remaining === 0 || result.migrated === 0) break;
    }
    alert(
      `R2 migration finished.\nMoved: ${migrated} accounts.\nNeeds attention: ${failed}.\nRemaining: ${remaining}.`,
    );
    if (migrated > 0) window.location.reload();
  } catch (error) {
    alert(
      `R2 migration failed: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

async function migrateUsers() {
  if (
    !confirm(
      "Migrate all users to flat structure? This is safe and idempotent.",
    )
  ) {
    return;
  }

  const result = await cfD1.migrateUsers();
  if (result.success) {
    alert(
      `✅ Migration complete.\nMigrated: ${result.migrated || 0}/${result.total || 0} users.\n\nRefreshing page to see updated data.`,
    );
    window.location.reload();
  } else {
    alert(`❌ Migration failed: ${result.error || "Unknown error"}`);
  }
}
