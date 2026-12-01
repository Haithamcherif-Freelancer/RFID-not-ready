import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Mail, Lock, Shield, Camera, Save, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from '../../components/common/PageHeader';
import { containerStagger, itemFadeIn } from '../../animations/variants';

// ─── Validation schemas ───────────────────────────────────────────────────────
const profileSchema = z.object({
  name:  z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  zone:  z.string().optional(),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword:     z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: "Passwords don't match",
  path:    ['confirmPassword'],
});

// ─── Input component ──────────────────────────────────────────────────────────
function FormField({ label, error, icon: Icon, ...props }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[#8E8E98] uppercase tracking-wider">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8E8E98]" />
        )}
        <input
          {...props}
          className={`w-full ${Icon ? 'pl-10' : 'pl-4'} pr-4 py-2.5 rounded-xl text-sm
            bg-[#18181D] border ${error ? 'border-[#EF4444]' : 'border-white/[0.08] focus:border-[#D2F822]/60'}
            text-[#F4F4F6] placeholder-[#8E8E98]/50
            focus:outline-none focus:ring-1 ${error ? 'focus:ring-[#EF4444]/30' : 'focus:ring-[#D2F822]/30'}
            transition-all duration-200`}
        />
      </div>
      {error && <p className="text-xs text-[#EF4444] mt-1">{error}</p>}
    </div>
  );
}

// ─── Save success toast ───────────────────────────────────────────────────────
function SavedBadge({ show }) {
  if (!show) return null;
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D2F822] bg-[#D2F822]/10 px-3 py-1 rounded-full border border-[#D2F822]/30"
    >
      <CheckCircle className="w-3.5 h-3.5" />
      Saved
    </motion.span>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ProfileSettingsPage() {
  const { user } = useAuth();
  const [profileSaved, setProfileSaved] = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name:  user?.name  || 'Admin AH',
      email: user?.email || 'admin@ah.tn',
      zone:  user?.zone  || 'Zone Sortie A - Usine Nord',
    },
  });

  const passwordForm = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const onProfileSubmit = (data) => {
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const onPasswordSubmit = (data) => {
    passwordForm.reset();
    setPasswordSaved(true);
    setTimeout(() => setPasswordSaved(false), 3000);
  };

  return (
    <motion.div
      variants={containerStagger}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      <PageHeader
        title="Profile Settings"
        description="Manage your warehouse authentication credentials, NFC token, and notifications."
        breadcrumbs={[{ label: 'Profile' }]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* ── Avatar card ── */}
        <motion.div variants={itemFadeIn} className="xl:col-span-1">
          <div className="bg-[#1B1B20] rounded-2xl border border-white/[0.07] p-6 flex flex-col items-center gap-4">
            {/* Avatar */}
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
                alt="Aria"
                className="w-24 h-24 rounded-2xl object-cover ring-4 ring-[#D2F822]/30"
              />
              <button className="absolute -bottom-2 -right-2 p-2 rounded-xl bg-[#D2F822] text-[#121215] shadow-lg transition-colors hover:bg-[#bce018]">
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Name + role */}
            <div className="text-center">
              <h3 className="text-[#F4F4F6] font-bold text-lg">{user?.name || 'Aria'}</h3>
              <p className="text-[#8E8E98] text-sm">{user?.email || 'admin@ah.tn'}</p>
              <span className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-xs font-semibold text-[#D2F822] bg-[#D2F822]/10 border border-[#D2F822]/30">
                <Shield className="w-3 h-3" />
                {user?.role || 'Frontline Staff / Admin'}
              </span>
            </div>

            {/* Stats */}
            <div className="w-full pt-4 border-t border-white/[0.06] grid grid-cols-2 gap-3 text-center">
              {[
                { label: 'Orders Staged', value: '248' },
                { label: 'Picks Verified', value: '1,842' },
                { label: 'Accuracy', value: '100%' },
                { label: 'Active Days', value: '312' },
              ].map((s) => (
                <div key={s.label} className="bg-[#24242B] rounded-xl p-3 border border-white/[0.05]">
                  <p className="text-[#D2F822] font-bold text-base font-mono">{s.value}</p>
                  <p className="text-[#8E8E98] text-xs mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* ── Forms ── */}
        <div className="xl:col-span-2 space-y-6">
          {/* Profile form */}
          <motion.div variants={itemFadeIn} className="bg-[#1B1B20] rounded-2xl border border-white/[0.07] p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-[#F4F4F6] font-bold text-lg">Personal Information</h2>
                <p className="text-[#8E8E98] text-sm mt-0.5">Update your identity, email, and plant zone</p>
              </div>
              <SavedBadge show={profileSaved} />
            </div>

            <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
              <FormField
                label="Full Name"
                icon={User}
                type="text"
                placeholder="Your full name"
                error={profileForm.formState.errors.name?.message}
                {...profileForm.register('name')}
              />
              <FormField
                label="Email Address"
                icon={Mail}
                type="email"
                placeholder="your@email.com"
                error={profileForm.formState.errors.email?.message}
                {...profileForm.register('email')}
              />
              <FormField
                label="Assigned Zone"
                type="text"
                placeholder="e.g. Zone Sortie A - Usine Nord"
                error={profileForm.formState.errors.zone?.message}
                {...profileForm.register('zone')}
              />

              <div className="pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#D2F822] hover:bg-[#bce018] text-[#121215] font-bold text-sm transition-all shadow-[0_0_20px_rgba(210,248,34,0.2)]"
                >
                  <Save className="w-4 h-4" />
                  Save Changes
                </button>
              </div>
            </form>
          </motion.div>

          {/* Password form */}
          <motion.div variants={itemFadeIn} className="bg-[#1B1B20] rounded-2xl border border-white/[0.07] p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-[#F4F4F6] font-bold text-lg">Security & Authentication</h2>
                <p className="text-[#8E8E98] text-sm mt-0.5">Keep your account secure with an encrypted PIN / password</p>
              </div>
              <SavedBadge show={passwordSaved} />
            </div>

            <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
              <FormField
                label="Current Password"
                icon={Lock}
                type="password"
                placeholder="••••••••"
                error={passwordForm.formState.errors.currentPassword?.message}
                {...passwordForm.register('currentPassword')}
              />
              <FormField
                label="New Password"
                icon={Lock}
                type="password"
                placeholder="Min 8 characters"
                error={passwordForm.formState.errors.newPassword?.message}
                {...passwordForm.register('newPassword')}
              />
              <FormField
                label="Confirm New Password"
                icon={Lock}
                type="password"
                placeholder="Repeat new password"
                error={passwordForm.formState.errors.confirmPassword?.message}
                {...passwordForm.register('confirmPassword')}
              />

              <div className="pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#24242B] hover:bg-[#2C2C34] border border-white/[0.08] text-[#D2F822] font-semibold text-sm transition-all"
                >
                  <Shield className="w-4 h-4" />
                  Update Password
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
