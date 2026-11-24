import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { slugify } from '../../utils/validators';
import {
  X, LayoutDashboard, FolderGit2, Cpu, MessageSquare, Settings,
  LogOut, Plus, Trash2, Edit3, CheckCircle2, Shield, Eye, Star,
  Save, RefreshCw, AlertCircle
} from 'lucide-react';

export default function AdminDashboardModal({ isOpen, onClose, onDataChanged }) {
  const { logout, admin } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [messages, setMessages] = useState([]);
  const [settingsForm, setSettingsForm] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  // Project Editor state
  const [editingProject, setEditingProject] = useState(null);
  const [isCreatingProject, setIsCreatingProject] = useState(false);

  // Skill Editor state
  const [newSkill, setNewSkill] = useState({ name: '', category: 'Frontend Development', proficiency: 90, icon: 'Code' });
  const [editingSkillId, setEditingSkillId] = useState(null);
  const [editingSkillForm, setEditingSkillForm] = useState(null);

  useEffect(() => {
    if (isOpen) {
      loadDashboardData();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const loadDashboardData = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const [statsData, projectsData, skillsData, messagesData, settingsData] = await Promise.all([
        api.getAdminStats(),
        api.getProjects(),
        api.getSkills(),
        api.getContactMessages(),
        api.getSettings()
      ]);
      setStats(statsData);
      setProjects(Array.isArray(projectsData) ? projectsData : []);
      setSkills(Array.isArray(skillsData) ? skillsData : []);
      setMessages(Array.isArray(messagesData) ? messagesData : []);
      setSettingsForm(settingsData);
    } catch (err) {
      console.error('Failed to load admin data:', err);
      setErrorMessage(err.message || 'Failed to load admin console data. Please verify your session.');
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (msg) => {
    setErrorMessage(null);
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  const showError = (msg) => {
    setNotification(null);
    setErrorMessage(msg || 'An unexpected error occurred.');
    setTimeout(() => setErrorMessage(null), 5000);
  };

  // --- PROJECT CRUD ---
  const handleSaveProject = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { technologiesText, featuresText, ...projectFields } = editingProject;
      const parsedTechnologies = typeof technologiesText === 'string'
        ? technologiesText.split(',').map((s) => s.trim()).filter(Boolean)
        : Array.isArray(editingProject.technologies)
          ? editingProject.technologies.map((t) => String(t).trim()).filter(Boolean)
          : [];
      const parsedFeatures = typeof featuresText === 'string'
        ? featuresText.split('\n').map((s) => s.trim()).filter(Boolean)
        : Array.isArray(editingProject.features)
          ? editingProject.features.map((f) => String(f).trim()).filter(Boolean)
          : [];

      const payload = {
        ...projectFields,
        slug: projectFields.slug?.trim() ? slugify(projectFields.slug) : slugify(projectFields.title),
        technologies: parsedTechnologies,
        features: parsedFeatures
      };

      if (editingProject.id) {
        await api.updateProject(editingProject.id, payload);
        showNotification('Project updated successfully');
      } else {
        await api.createProject(payload);
        showNotification('New project created successfully');
      }
      setEditingProject(null);
      setIsCreatingProject(false);
      await loadDashboardData();
      onDataChanged?.();
    } catch (err) {
      showError(err.message || 'Error saving project');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      await api.deleteProject(id);
      showNotification('Project deleted');
      await loadDashboardData();
      onDataChanged?.();
    } catch (err) {
      showError(err.message);
    }
  };

  const toggleFeaturedProject = async (project) => {
    try {
      await api.updateProject(project.id, { featured: !project.featured });
      await loadDashboardData();
      onDataChanged?.();
    } catch (err) {
      showError(err.message);
    }
  };

  // --- SKILL CRUD ---
  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!newSkill.name.trim()) return;
    setSaving(true);
    try {
      await api.createSkill(newSkill);
      setNewSkill({ name: '', category: 'Frontend Development', proficiency: 90, icon: 'Code' });
      showNotification('Skill added successfully');
      await loadDashboardData();
      onDataChanged?.();
    } catch (err) {
      showError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateSkill = async (e) => {
    e.preventDefault();
    if (!editingSkillId || !editingSkillForm?.name?.trim()) return;
    setSaving(true);
    try {
      await api.updateSkill(editingSkillId, editingSkillForm);
      setEditingSkillId(null);
      setEditingSkillForm(null);
      showNotification('Skill updated successfully');
      await loadDashboardData();
      onDataChanged?.();
    } catch (err) {
      showError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSkill = async (id) => {
    try {
      await api.deleteSkill(id);
      showNotification('Skill removed');
      await loadDashboardData();
      onDataChanged?.();
    } catch (err) {
      showError(err.message);
    }
  };

  // --- MESSAGE CRUD ---
  const handleToggleMessageRead = async (msg) => {
    const nextStatus = msg.status === 'read' ? 'unread' : 'read';
    try {
      await api.updateMessageStatus(msg.id, nextStatus);
      await loadDashboardData();
    } catch (err) {
      showError(err.message);
    }
  };

  const handleDeleteMessage = async (id) => {
    try {
      await api.deleteContactMessage(id);
      showNotification('Message deleted');
      await loadDashboardData();
    } catch (err) {
      showError(err.message);
    }
  };

  // --- SETTINGS UPDATE ---
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateSettings(settingsForm);
      showNotification('Portfolio configuration updated successfully');
      onDataChanged?.();
    } catch (err) {
      showError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 lg:p-6 bg-black/90 backdrop-blur-md overflow-hidden"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#0B0F1A] border border-slate-700/80 rounded-2xl sm:rounded-3xl w-full max-w-6xl h-[95vh] sm:h-[92vh] flex flex-col shadow-2xl overflow-hidden"
      >

        {/* Header bar */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-800 flex items-center justify-between shrink-0 bg-[#070A13]">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-400 shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-white font-heading truncate">Nexus Control Console</h2>
              <p className="text-[10px] sm:text-[11px] font-mono text-slate-400 truncate">
                {admin?.email ? `Signed in as ${admin.email}` : 'Database-backed management'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={loadDashboardData}
              className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition-colors cursor-pointer"
              title="Refresh Data"
              aria-label="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => {
                logout();
                onClose();
              }}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-300 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Sign Out</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-white cursor-pointer"
              aria-label="Close Admin Modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Notification & Error Banners */}
        {notification && (
          <div className="bg-emerald-500/15 border-b border-emerald-500/30 px-4 sm:px-6 py-2 text-xs font-mono text-emerald-300 flex items-center gap-2 shrink-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{notification}</span>
          </div>
        )}
        {errorMessage && (
          <div className="bg-rose-500/15 border-b border-rose-500/30 px-4 sm:px-6 py-2 text-xs font-mono text-rose-300 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span className="truncate">{errorMessage}</span>
            </div>
            <button type="button" onClick={() => setErrorMessage(null)} className="text-rose-300 hover:text-white shrink-0 cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Dashboard Shell: Responsive Navigation + Content */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">

          {/* Navigation Bar (horizontal tabs on mobile, sidebar on desktop) */}
          <div className="w-full md:w-56 border-b md:border-b-0 md:border-r border-slate-800/80 p-2 sm:p-4 shrink-0 flex flex-row md:flex-col md:justify-between bg-[#070A13]/60 overflow-x-auto no-scrollbar">
            <nav className="flex flex-row md:flex-col gap-1 sm:gap-1.5 min-w-max md:w-full">
              {[
                { id: 'overview', label: 'Overview', icon: LayoutDashboard },
                { id: 'projects', label: 'Projects', icon: FolderGit2, badge: stats?.totalProjects },
                { id: 'skills', label: 'Skills', icon: Cpu, badge: stats?.totalSkills },
                { id: 'messages', label: 'Messages', icon: MessageSquare, badge: stats?.unreadMessages },
                { id: 'settings', label: 'Settings', icon: Settings }
              ].map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setEditingProject(null);
                      setIsCreatingProject(false);
                    }}
                    className={`whitespace-nowrap shrink-0 md:w-full flex items-center justify-between px-3 py-2 md:py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${isActive
                      ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30 font-semibold'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                      }`}
                  >
                    <div className="flex items-center gap-2 sm:gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="ml-2 px-1.5 py-0.5 rounded-md text-[10px] font-mono bg-purple-500/30 text-purple-200">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="hidden md:block p-3 rounded-2xl bg-slate-900/50 border border-slate-800 text-[11px] font-mono text-slate-400 mt-4">
              <span className="block text-slate-300 font-semibold">MongoDB Store</span>
              <span className="text-[10px] text-emerald-400">● Connected & Synced</span>
            </div>
          </div>

          {/* Main Pane */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#0B0F1A]">

            {/* 1. OVERVIEW TAB */}
            {activeTab === 'overview' && loading && !stats && (
              <div className="py-16 text-center text-slate-400 font-mono text-xs flex flex-col items-center gap-3">
                <RefreshCw className="w-6 h-6 text-purple-400 animate-spin" />
                <span>Synchronizing portfolio metrics...</span>
              </div>
            )}

            {activeTab === 'overview' && !loading && !stats && (
              <div className="py-16 text-center space-y-4">
                <p className="text-sm font-mono text-slate-400">
                  Unable to load portfolio metrics right now.
                </p>
                <button
                  type="button"
                  onClick={loadDashboardData}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-purple-600 hover:bg-purple-500 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry Connection</span>
                </button>
              </div>
            )}

            {activeTab === 'overview' && stats && (
              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-bold text-white font-heading mb-1">Portfolio Metrics</h3>
                  <p className="text-xs text-slate-400">Real-time status of all collections in the document store.</p>
                </div>

                <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                  <div className="p-4 sm:p-5 rounded-2xl bg-[#111C30] border border-slate-800">
                    <span className="text-xs font-mono text-slate-400 block mb-1">Total Projects</span>
                    <span className="text-2xl sm:text-3xl font-bold font-mono text-white tabular-nums">{stats.totalProjects}</span>
                    <span className="text-[11px] text-emerald-400 block mt-1">{stats.publishedProjects} Published</span>
                  </div>

                  <div className="p-4 sm:p-5 rounded-2xl bg-[#111C30] border border-slate-800">
                    <span className="text-xs font-mono text-slate-400 block mb-1">Featured Works</span>
                    <span className="text-2xl sm:text-3xl font-bold font-mono text-cyan-400 tabular-nums">{stats.featuredProjects}</span>
                    <span className="text-[11px] text-slate-400 block mt-1">Highlighted in Projects</span>
                  </div>

                  <div className="p-4 sm:p-5 rounded-2xl bg-[#111C30] border border-slate-800">
                    <span className="text-xs font-mono text-slate-400 block mb-1">Contact Inquiries</span>
                    <span className="text-2xl sm:text-3xl font-bold font-mono text-purple-400 tabular-nums">{stats.totalMessages}</span>
                    <span className="text-[11px] text-rose-400 block mt-1">{stats.unreadMessages} Unread messages</span>
                  </div>

                  <div className="p-4 sm:p-5 rounded-2xl bg-[#111C30] border border-slate-800">
                    <span className="text-xs font-mono text-slate-400 block mb-1">Active Skills</span>
                    <span className="text-2xl sm:text-3xl font-bold font-mono text-white tabular-nums">{stats.totalSkills}</span>
                    <span className="text-[11px] text-slate-400 block mt-1">{stats.totalServices} Services</span>
                  </div>
                </div>

                {/* Recent messages summary */}
                <div>
                  <h4 className="text-sm font-bold text-white font-heading mb-3">Recent Inbound Messages</h4>
                  <div className="space-y-2">
                    {messages.slice(0, 3).map((m) => (
                      <div key={m.id} className="p-3.5 sm:p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-white">{m.name} <span className="text-slate-400 font-normal">({m.email})</span></p>
                          <p className="text-xs text-cyan-400 font-mono mt-0.5">{m.subject}</p>
                        </div>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded self-start sm:self-auto ${m.status === 'unread' ? 'bg-purple-500/20 text-purple-300' : 'text-slate-500'}`}>
                          {m.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 2. PROJECTS TAB */}
            {activeTab === 'projects' && (
              <div>
                {!isCreatingProject && !editingProject ? (
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-bold text-white font-heading">Project Management</h3>
                        <p className="text-xs text-slate-400">Add, edit, reorder or publish projects.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProject({
                            title: '',
                            slug: '',
                            description: '',
                            category: 'Full-Stack Projects',
                            image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
                            technologies: ['React', 'Node.js', 'Tailwind CSS'],
                            technologiesText: 'React, Node.js, Tailwind CSS',
                            features: ['Responsive layout', 'Interactive UI'],
                            featuresText: 'Responsive layout\nInteractive UI',
                            githubUrl: 'https://github.com/MHasan786',
                            liveUrl: '',
                            featured: false,
                            published: true
                          });
                          setIsCreatingProject(true);
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-blue-600 shadow-md hover:opacity-95 self-start sm:self-auto cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Create Project</span>
                      </button>
                    </div>

                    <div className="space-y-3">
                      {projects.map((p) => (
                        <div
                          key={p.id}
                          className="p-3.5 sm:p-4 rounded-2xl bg-[#111C30] border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4"
                        >
                          <div className="flex items-center gap-3 sm:gap-4 w-full min-w-0 flex-1">
                            <img
                              src={p.image}
                              alt={p.title}
                              className="w-14 h-11 sm:w-16 sm:h-12 rounded-lg object-cover bg-slate-900 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <h4 className="text-sm font-bold text-white flex items-center gap-2 min-w-0">
                                <span className="truncate">{p.title}</span>
                                {p.featured && (
                                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 shrink-0">
                                    Featured
                                  </span>
                                )}
                              </h4>
                              <p className="text-xs font-mono text-cyan-400 truncate">{p.category}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                            <button
                              type="button"
                              onClick={() => toggleFeaturedProject(p)}
                              className={`p-2 rounded-lg border transition-colors cursor-pointer ${p.featured
                                ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                                }`}
                              title={p.featured ? 'Unmark featured' : 'Mark as featured'}
                            >
                              <Star className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProject({
                                  ...p,
                                  technologiesText: Array.isArray(p.technologies) ? p.technologies.join(', ') : '',
                                  featuresText: Array.isArray(p.features) ? p.features.join('\n') : ''
                                });
                                setIsCreatingProject(true);
                              }}
                              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                              title="Edit Project"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProject(p.id)}
                              className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors cursor-pointer"
                              title="Delete Project"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  // Project Edit Form
                  <form onSubmit={handleSaveProject} className="space-y-4 max-w-2xl">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-bold text-white font-heading">
                        {editingProject.id ? 'Edit Project' : 'New Project'}
                      </h4>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProject(null);
                          setIsCreatingProject(false);
                        }}
                        className="text-xs text-slate-400 hover:text-white cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div>
                        <label className="block text-xs font-mono text-slate-400 mb-1">Title *</label>
                        <input
                          type="text"
                          required
                          value={editingProject.title}
                          onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-800 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-slate-400 mb-1">Slug (auto-generated if blank)</label>
                        <input
                          type="text"
                          placeholder={editingProject.title ? slugify(editingProject.title) : 'my-awesome-project'}
                          value={editingProject.slug || ''}
                          onChange={(e) => setEditingProject({ ...editingProject, slug: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-800 text-white font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-slate-400 mb-1">Category *</label>
                      <select
                        value={editingProject.category}
                        onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-800 text-white"
                      >
                        <option value="Full-Stack Projects">Full-Stack Projects</option>
                        <option value="Frontend Projects">Frontend Projects</option>
                        <option value="React Projects">React Projects</option>
                        <option value="E-commerce Projects">E-commerce Projects</option>
                        <option value="CMS & Web Publishing">CMS & Web Publishing</option>
                        <option value="Web Applications">Web Applications</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-slate-400 mb-1">Description *</label>
                      <textarea
                        rows={3}
                        required
                        value={editingProject.description}
                        onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-800 text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-slate-400 mb-1">Cover Image URL *</label>
                      <input
                        type="text"
                        required
                        value={editingProject.image}
                        onChange={(e) => setEditingProject({ ...editingProject, image: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-800 text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-slate-400 mb-1">Technologies (comma separated) *</label>
                      <input
                        type="text"
                        required
                        value={editingProject.technologiesText ?? ''}
                        onChange={(e) => setEditingProject({
                          ...editingProject,
                          technologiesText: e.target.value
                        })}
                        placeholder="React, Node.js, Tailwind CSS"
                        className="w-full px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-800 text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-mono text-slate-400 mb-1">Key Features (one per line)</label>
                      <textarea
                        rows={3}
                        value={editingProject.featuresText ?? ''}
                        onChange={(e) => setEditingProject({
                          ...editingProject,
                          featuresText: e.target.value
                        })}
                        placeholder="Responsive mobile-first UI&#10;REST API integration"
                        className="w-full px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-800 text-white"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div>
                        <label className="block text-xs font-mono text-slate-400 mb-1">GitHub URL</label>
                        <input
                          type="url"
                          placeholder="https://github.com/MHasan786/..."
                          value={editingProject.githubUrl || ''}
                          onChange={(e) => setEditingProject({ ...editingProject, githubUrl: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-800 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-slate-400 mb-1">Live Demo URL</label>
                        <input
                          type="url"
                          placeholder="https://..."
                          value={editingProject.liveUrl || ''}
                          onChange={(e) => setEditingProject({ ...editingProject, liveUrl: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-800 text-white"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-2">
                      <label className="flex items-center gap-2 text-xs font-mono text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingProject.featured || false}
                          onChange={(e) => setEditingProject({ ...editingProject, featured: e.target.checked })}
                          className="rounded text-purple-600"
                        />
                        <span>Featured Project</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs font-mono text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingProject.published ?? true}
                          onChange={(e) => setEditingProject({ ...editingProject, published: e.target.checked })}
                          className="rounded text-purple-600"
                        />
                        <span>Published</span>
                      </label>
                    </div>

                    <div className="pt-4 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProject(null);
                          setIsCreatingProject(false);
                        }}
                        className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white bg-slate-800 sm:bg-transparent text-center cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-blue-600 text-center disabled:opacity-50 cursor-pointer"
                      >
                        {saving ? 'Saving Project...' : 'Save Project to Database'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* 3. SKILLS TAB */}
            {activeTab === 'skills' && (
              <div className="space-y-8">
                <div>
                  <h3 className="text-xl font-bold text-white font-heading mb-1">Technical Skills</h3>
                  <p className="text-xs text-slate-400">Manage stack competencies and proficiency bars.</p>
                </div>

                {/* Add new skill inline */}
                <form onSubmit={handleAddSkill} className="p-3.5 sm:p-4 rounded-2xl bg-[#111C30] border border-slate-800 flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5 sm:gap-3">
                  <input
                    type="text"
                    placeholder="Skill name (e.g. Next.js)"
                    value={newSkill.name}
                    onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                    className="flex-1 min-w-[120px] px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-700 text-white"
                  />
                  <select
                    value={newSkill.category}
                    onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                    className="px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-700 text-white"
                  >
                    <option value="Frontend Development">Frontend Development</option>
                    <option value="Backend Development">Backend Development</option>
                    <option value="Database">Database</option>
                    <option value="Programming Concepts">Programming Concepts</option>
                    <option value="CMS & Web Publishing">CMS & Web Publishing</option>
                    <option value="Tools & Platforms">Tools & Platforms</option>
                  </select>
                  <select
                    value={newSkill.icon}
                    onChange={(e) => setNewSkill({ ...newSkill, icon: e.target.value })}
                    className="px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-700 text-white"
                    aria-label="Skill icon"
                  >
                    <option value="Code">Icon: Code</option>
                    <option value="Globe">Icon: Globe</option>
                    <option value="Layers">Icon: Layers</option>
                    <option value="Cpu">Icon: Cpu</option>
                    <option value="Server">Icon: Server</option>
                    <option value="Database">Icon: Database</option>
                    <option value="Sparkles">Icon: Sparkles</option>
                  </select>
                  <div className="flex items-center justify-between lg:justify-start gap-2 px-1">
                    <span className="text-xs font-mono text-slate-400 w-9">{newSkill.proficiency}%</span>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={newSkill.proficiency}
                      onChange={(e) => setNewSkill({ ...newSkill, proficiency: Number(e.target.value) })}
                      className="flex-1 lg:w-24"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-cyan-500 shadow-md text-center disabled:opacity-50 cursor-pointer shrink-0"
                  >
                    Add Skill
                  </button>
                </form>

                {/* Skills list */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
                  {skills.map((skill) => (
                    <div
                      key={skill.id}
                      className="p-3 sm:p-3.5 rounded-xl bg-slate-900/60 border border-slate-800"
                    >
                      {editingSkillId === skill.id && editingSkillForm ? (
                        <form onSubmit={handleUpdateSkill} className="space-y-2">
                          <input
                            type="text"
                            required
                            value={editingSkillForm.name}
                            onChange={(e) => setEditingSkillForm({ ...editingSkillForm, name: e.target.value })}
                            className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-slate-950 border border-slate-700 text-white"
                          />
                          <select
                            value={editingSkillForm.category}
                            onChange={(e) => setEditingSkillForm({ ...editingSkillForm, category: e.target.value })}
                            className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-slate-950 border border-slate-700 text-white"
                          >
                            <option value="Frontend Development">Frontend Development</option>
                            <option value="Backend Development">Backend Development</option>
                            <option value="Database">Database</option>
                            <option value="Programming Concepts">Programming Concepts</option>
                            <option value="CMS & Web Publishing">CMS & Web Publishing</option>
                            <option value="Tools & Platforms">Tools & Platforms</option>
                          </select>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-mono text-slate-400 w-9">{editingSkillForm.proficiency}%</span>
                            <input
                              type="range"
                              min="10"
                              max="100"
                              value={editingSkillForm.proficiency}
                              onChange={(e) => setEditingSkillForm({ ...editingSkillForm, proficiency: Number(e.target.value) })}
                              className="flex-1"
                            />
                          </div>
                          <div className="flex items-center justify-end gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingSkillId(null);
                                setEditingSkillForm(null);
                              }}
                              className="px-2.5 py-1 rounded-lg text-[11px] text-slate-400 hover:text-white cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={saving}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-purple-600 text-white hover:bg-purple-500 cursor-pointer"
                            >
                              Save
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white truncate">{skill.name}</p>
                            <p className="text-[10px] text-slate-400 truncate">{skill.category} · {skill.proficiency}%</p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingSkillId(skill.id);
                                setEditingSkillForm({
                                  name: skill.name,
                                  category: skill.category,
                                  proficiency: skill.proficiency,
                                  icon: skill.icon || 'Code'
                                });
                              }}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-cyan-400 hover:bg-slate-800 cursor-pointer"
                              title="Edit skill"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSkill(skill.id)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 cursor-pointer"
                              title="Delete skill"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. MESSAGES TAB */}
            {activeTab === 'messages' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-white font-heading mb-1">Inbound Transmissions</h3>
                  <p className="text-xs text-slate-400">All submissions sent from the public portfolio contact form.</p>
                </div>

                <div className="space-y-3">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-4 sm:p-5 rounded-2xl border transition-all ${msg.status === 'unread'
                        ? 'bg-[#111C30] border-purple-500/40'
                        : 'bg-slate-900/40 border-slate-800'
                        }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 mb-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-sm font-bold text-white">{msg.name}</h4>
                            <span className="text-xs font-mono text-cyan-400 break-all">({msg.email})</span>
                            {msg.status === 'unread' && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-purple-500/30 text-purple-200">
                                Unread
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-semibold text-slate-300 mt-0.5">{msg.subject}</p>
                        </div>
                        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleMessageRead(msg)}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
                          >
                            Mark {msg.status === 'unread' ? 'Read' : 'Unread'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMessage(msg.id)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-slate-400 leading-relaxed pt-2 border-t border-slate-800/80">
                        {msg.message}
                      </p>

                      <div className="mt-2 text-[10px] font-mono text-slate-500">
                        Received: {msg.createdAt ? new Date(msg.createdAt).toLocaleString() : 'N/A'}
                      </div>
                    </div>
                  ))}

                  {messages.length === 0 && (
                    <div className="py-12 text-center text-slate-400 font-mono text-xs">
                      No contact messages received yet.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 5. SETTINGS TAB */}
            {activeTab === 'settings' && settingsForm && (
              <form onSubmit={handleSaveSettings} className="space-y-5 sm:space-y-6 max-w-2xl">
                <div>
                  <h3 className="text-xl font-bold text-white font-heading mb-1">Portfolio Identity & Configuration</h3>
                  <p className="text-xs text-slate-400">Edit your public developer name, title, bio, and social coordinates.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1">Full Name</label>
                    <input
                      type="text"
                      value={settingsForm.fullName || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, fullName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-800 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1">Professional Title</label>
                    <input
                      type="text"
                      value={settingsForm.professionalTitle || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, professionalTitle: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-800 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Biography</label>
                  <textarea
                    rows={4}
                    value={settingsForm.biography || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, biography: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-800 text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1">Location Base</label>
                    <input
                      type="text"
                      value={settingsForm.location || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, location: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-800 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1">Public Email</label>
                    <input
                      type="email"
                      value={settingsForm.email || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-800 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Availability Status</label>
                  <input
                    type="text"
                    value={settingsForm.availability || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, availability: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-800 text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1">GitHub URL</label>
                    <input
                      type="url"
                      value={settingsForm.socialLinks?.github || ''}
                      onChange={(e) => setSettingsForm({
                        ...settingsForm,
                        socialLinks: { ...settingsForm.socialLinks, github: e.target.value }
                      })}
                      className="w-full px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-800 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1">LinkedIn URL</label>
                    <input
                      type="url"
                      value={settingsForm.socialLinks?.linkedin || ''}
                      onChange={(e) => setSettingsForm({
                        ...settingsForm,
                        socialLinks: { ...settingsForm.socialLinks, linkedin: e.target.value }
                      })}
                      className="w-full px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-800 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1">WhatsApp / Primary Phone</label>
                    <input
                      type="text"
                      value={settingsForm.socialLinks?.whatsapp || ''}
                      onChange={(e) => setSettingsForm({
                        ...settingsForm,
                        socialLinks: { ...settingsForm.socialLinks, whatsapp: e.target.value }
                      })}
                      className="w-full px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-800 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1">Secondary Phone</label>
                    <input
                      type="text"
                      value={settingsForm.socialLinks?.phoneSecondary || ''}
                      onChange={(e) => setSettingsForm({
                        ...settingsForm,
                        socialLinks: { ...settingsForm.socialLinks, phoneSecondary: e.target.value }
                      })}
                      className="w-full px-3 py-2 rounded-xl text-base sm:text-xs bg-slate-900 border border-slate-800 text-white font-mono"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-500 shadow-lg hover:opacity-95 text-center disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Saving Changes...' : 'Save Changes to Database'}</span>
                  </button>
                </div>
              </form>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
