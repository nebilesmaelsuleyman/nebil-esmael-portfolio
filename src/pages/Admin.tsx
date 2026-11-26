import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FolderKanban,
  FileText,
  User,
  MessageSquare,
  Mic,
  Menu,
  X,
  AlertTriangle
} from 'lucide-react';
import { AdminProjects } from '@/components/admin/AdminProjects';
import { AdminProfile } from '@/components/admin/AdminProfile';
import { AdminCV } from '@/components/admin/AdminCV';
import { AdminMessages } from '@/components/admin/AdminMessages';
import { AdminVoice } from '@/components/admin/AdminVoice';

// ⚠️  DEV ONLY — auth bypassed for local testing
const DEV_USER_ID = import.meta.env.VITE_ADMIN_USER_ID ?? 'dev-user';

type AdminTab = 'projects' | 'profile' | 'cv' | 'voice' | 'messages';

const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
  { id: 'projects', label: 'Projects', icon: <FolderKanban size={20} /> },
  { id: 'profile', label: 'Profile', icon: <User size={20} /> },
  { id: 'cv', label: 'CV', icon: <FileText size={20} /> },
  { id: 'voice', label: 'Voice Studio', icon: <Mic size={20} /> },
  { id: 'messages', label: 'Messages', icon: <MessageSquare size={20} /> },
];

const Admin = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Auth bypassed — using hardcoded dev userId
  const userId = DEV_USER_ID;

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile sidebar overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-card border-r border-border flex flex-col transition-transform duration-300 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="h-20 flex items-center justify-between px-6 border-b border-border">
          <a href="/" className="text-xl font-display font-semibold text-foreground">
            <span className="text-primary">{'<'}</span>
            Admin
            <span className="text-primary">{'/>'}</span>
          </a>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden text-muted-foreground hover:text-foreground"
          >
            <X size={24} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === item.id
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        {/* User section */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-yellow-500" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">Dev Mode</p>
              <p className="text-xs text-yellow-500">Auth bypassed</p>
            </div>
          </div>
          <a
            href="/auth"
            className="w-full flex items-center gap-3 px-4 py-3 mt-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
          >
            <User size={20} />
            Go to Login
          </a>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Header */}
        <header className="h-20 border-b border-white/10 bg-[#0D1419]/80 backdrop-blur-md flex items-center justify-between px-6 gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden text-muted-foreground hover:text-foreground"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-xl font-display font-bold text-foreground uppercase tracking-wider">
              {activeTab}
            </h1>
          </div>
          <span className="hidden sm:inline-flex items-center gap-2 px-3 py-1 bg-[#2ecc71]/10 border border-[#2ecc71]/30 font-mono text-[11px] text-[#2ecc71] uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2ecc71] animate-pulse" />
            Cloudinary Media Storage
          </span>
        </header>

        {/* Content */}
        <main className="flex-1 p-6 lg:p-8 overflow-auto">
          {activeTab === 'projects' && <AdminProjects userId={userId} />}
          {activeTab === 'profile' && <AdminProfile userId={userId} />}
          {activeTab === 'cv' && <AdminCV userId={userId} />}
          {activeTab === 'voice' && <AdminVoice userId={userId} />}
          {activeTab === 'messages' && <AdminMessages />}
        </main>
      </div>
    </div>
  );
};

export default Admin;
