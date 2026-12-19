import { RefreshCw, ShieldCheck, UserPlus } from "lucide-react";
import { DistrictSelect } from "../../../components/DistrictSelect";
import { useAppContext } from "../../AppContext";
import { cfStartGoogleLogin } from "../../../lib/cloudflareAuth";
import type { UserGender } from "../../../lib/types";
import type { RegistrationFormProps } from "./AuthTypes";
import { RegistrationMediaFields } from "./RegistrationMediaFields";
import { TeacherCredentialRegistration } from "./TeacherCredentialRegistration";

export function RegistrationForm({ onSwitchToLogin }: RegistrationFormProps) {
  const {
    authRoleChoice,
    registerName,
    setRegisterName,
    registerEmail,
    registerPhone,
    setRegisterPhone,
    registerGuardianName,
    setRegisterGuardianName,
    registerGuardianPhone,
    setRegisterGuardianPhone,
    registerGender,
    setRegisterGender,
    registerDistrict,
    setRegisterDistrict,
    registerArea,
    setRegisterArea,
    registerStudentInstitution,
    setRegisterStudentInstitution,
    googleRegistrationTicket,
    setAuthError,
    setAuthLoading,
    setRegTeacherDocStep,
    authLoading,
    handleRegisterSubmit,
  } = useAppContext();

  if (!googleRegistrationTicket) {
    return (
      <div className="space-y-4">
        <p className="text-center text-sm text-slate-600">
          Verify your Google account first. Then complete the registration details to create your Porabo account.
        </p>
        <button
          type="button"
          disabled={authLoading}
          onClick={() => {
            setAuthError(null);
            setAuthLoading(true);
            try {
              cfStartGoogleLogin("register", authRoleChoice);
            } catch (error) {
              setAuthLoading(false);
              setAuthError(
                error instanceof Error
                  ? error.message
                  : "Unable to start Google verification.",
              );
            }
          }}
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-50"
        >
          {authLoading ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <span aria-hidden="true" className="text-lg font-bold text-blue-600">G</span>
          )}
          {authLoading ? "Connecting to Google..." : "Verify with Google"}
        </button>
        <p className="text-center text-xs text-slate-500">
          Google verification is required before registration. Password sign-in is unavailable.
        </p>
        <div className="text-center pt-1">
          <p className="text-xs text-slate-500">
            Already registered?{" "}
            <button type="button" onClick={onSwitchToLogin} className="text-emerald-700 hover:underline font-medium">
              Sign In with Google
            </button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
      <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
        <ShieldCheck className="h-4 w-4 shrink-0" />
        Verified Google account: {registerEmail}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Full Name</label>
          <input type="text" value={registerName} onChange={(event) => setRegisterName(event.target.value)} placeholder="e.g. Farhana Khanom" required className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Gender</label>
          <select value={registerGender} onChange={(event) => setRegisterGender(event.target.value as UserGender)} className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none">
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Email</label>
          <input type="email" value={registerEmail} readOnly required className="min-h-11 w-full cursor-not-allowed rounded-xl border border-slate-300 bg-slate-100 px-3 py-2.5 text-sm text-slate-700 focus:outline-none" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Phone (+880)</label>
          <input type="tel" value={registerPhone} onChange={(event) => setRegisterPhone(event.target.value)} placeholder="+880 1712-XXXXXX" required className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Guardian's Name
          </label>
          <input
            type="text"
            value={registerGuardianName}
            onChange={(event) => setRegisterGuardianName(event.target.value)}
            placeholder="Full name"
            maxLength={120}
            autoComplete="name"
            required
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Guardian's Mobile Number
          </label>
          <input
            type="tel"
            value={registerGuardianPhone}
            onChange={(event) => setRegisterGuardianPhone(event.target.value)}
            placeholder="+880 17XX-XXXXXX"
            autoComplete="tel"
            required
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">District (64 Real)</label>
          <DistrictSelect value={registerDistrict} onChange={setRegisterDistrict} placeholder="Select District" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Neighborhood Area</label>
          <input type="text" value={registerArea} onChange={(event) => setRegisterArea(event.target.value)} placeholder="e.g. Dhanmondi 27" required className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none" />
        </div>
      </div>

      {authRoleChoice === "STUDENT" && (
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">
            School, College, or University
          </label>
          <input
            type="text"
            value={registerStudentInstitution}
            onChange={(event) =>
              setRegisterStudentInstitution(event.target.value)
            }
            placeholder="Enter your current institution"
            maxLength={200}
            required
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>
      )}

      <RegistrationMediaFields />

      {authRoleChoice === "TUTOR" && (
        <TeacherCredentialRegistration
          onNextStep={(step: 1 | 2 | 3 | 4) => setRegTeacherDocStep(step)}
        />
      )}

      <button type="submit" disabled={authLoading} className="w-full py-3 px-4 bg-gradient-to-r from-emerald-700 to-emerald-600 hover:from-emerald-100 hover:to-emerald-700 text-white font-semibold rounded-xl text-sm transition-all shadow-lg shadow-emerald-700/20 flex items-center justify-center gap-2 disabled:opacity-50 mt-1">
        {authLoading ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Registering Account...</span>
          </>
        ) : (
          <>
            <UserPlus className="w-4 h-4" />
            <span>
              Register as {authRoleChoice === "STUDENT" ? "Student" : "Teacher"}
            </span>
          </>
        )}
      </button>

      <div className="text-center pt-1">
        <p className="text-xs text-slate-500">
          Already registered?{" "}
          <button type="button" onClick={onSwitchToLogin} className="text-emerald-700 hover:underline font-medium">
            Sign In here
          </button>
        </p>
      </div>
    </form>
  );
}
