import React from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Calendar, ShieldCheck, LogOut } from 'lucide-react';

const Profile = () => {
  const { user, logout } = useAuth();

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Profile Details</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Review your Briefly account settings and profile parameters</p>
      </div>

      <div className="bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm space-y-8 relative overflow-hidden">
        
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/5 rounded-full blur-2xl"></div>

        {/* Hero User Details */}
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-primary-500 to-indigo-650 flex items-center justify-center font-bold text-white shadow-lg overflow-hidden text-2xl">
            {user?.profile_image ? (
              <img src={user.profile_image} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              user?.name ? user.name[0].toUpperCase() : 'U'
            )}
          </div>
          <div className="text-center sm:text-left space-y-1">
            <h3 className="text-xl font-bold text-slate-850 dark:text-white">{user?.name}</h3>
            <span className="inline-flex items-center gap-1 bg-primary-500/15 border border-primary-500/20 text-primary-600 dark:text-primary-400 px-3 py-1 rounded-full text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Standard User
            </span>
          </div>
        </div>

        {/* Data list rows */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-6 space-y-4">
          
          {/* Row 1: Email */}
          <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-slate-400" />
              <div>
                <p className="text-xs text-slate-400">Email Address</p>
                <p className="text-sm font-bold text-slate-700 dark:text-white mt-0.5">{user?.email}</p>
              </div>
            </div>
          </div>

          {/* Row 2: Date Joined */}
          <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-slate-400" />
              <div>
                <p className="text-xs text-slate-400">Member Since</p>
                <p className="text-sm font-bold text-slate-700 dark:text-white mt-0.5">
                  {user?.created_at ? new Date(user.created_at).toLocaleDateString() : new Date().toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action button */}
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 py-3 border border-red-200 dark:border-red-500/20 hover:bg-red-500/10 hover:text-red-400 text-slate-600 font-semibold rounded-xl transition-all duration-200 text-sm"
        >
          <LogOut className="w-4 h-4 flex-shrink-0 text-red-500" />
          Log Out from Account
        </button>

      </div>
    </div>
  );
};

export default Profile;
