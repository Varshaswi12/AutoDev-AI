import { useState, useEffect } from 'react';
import { Terminal, Sparkles, FolderCode, LogOut, Play, CheckCircle2, Clock } from 'lucide-react';
import api from './api';

interface User {
  id: number;
  email: string;
  full_name: string;
}

interface Project {
  id: number;
  name: string;
  prompt: string;
  status: string;
  created_at: string;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [projects, setProjects] = useState<Project[]>([]);
  const [projectName, setProjectName] = useState('');
  const [prompt, setPrompt] = useState('');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('autodev_token');
    if (token) {
      fetchCurrentUser();
    }
  }, []);

  const fetchCurrentUser = async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data);
      fetchProjects();
    } catch {
      localStorage.removeItem('autodev_token');
    }
  };

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects/');
      setProjects(res.data);
      if (res.data.length > 0 && !selectedProject) {
        setSelectedProject(res.data[0]);
      }
    } catch (err) {
      console.error('Failed to fetch projects', err);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const payload = isLogin ? { email, password } : { email, full_name: fullName, password };
      const res = await api.post(endpoint, payload);
      localStorage.setItem('autodev_token', res.data.access_token);
      setUser(res.data.user);
      fetchProjects();
    } catch (err: any) {
      setAuthError(err.response?.data?.detail || 'Authentication failed');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('autodev_token');
    setUser(null);
    setProjects([]);
    setSelectedProject(null);
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim() || !prompt.trim()) return;
    setLoading(true);
    try {
      const res = await api.post('/projects/', { name: projectName, prompt });
      setProjects([res.data, ...projects]);
      setSelectedProject(res.data);
      setProjectName('');
      setPrompt('');
    } catch (err) {
      console.error('Error creating project', err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-xl">
          <div className="flex items-center gap-2 mb-6">
            <Terminal className="w-7 h-7 text-emerald-400" />
            <h1 className="text-2xl font-bold tracking-tight">AutoDev AI</h1>
          </div>
          <p className="text-zinc-400 text-sm mb-6">
            {isLogin ? 'Sign in to build applications autonomously.' : 'Create an account to start building.'}
          </p>

          {authError && (
            <div className="bg-red-950/60 border border-red-800 text-red-300 text-sm px-4 py-2.5 rounded-lg mb-4">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                  placeholder="Ada Lovelace"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold py-2.5 rounded-lg transition cursor-pointer"
            >
              {isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <button
            onClick={() => setIsLogin(!isLogin)}
            className="w-full text-center text-xs text-zinc-400 hover:text-zinc-200 mt-5 cursor-pointer"
          >
            {isLogin ? "Don't have an account? Register" : 'Already have an account? Sign In'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Top Navbar */}
      <header className="h-14 border-b border-zinc-800 bg-zinc-900/70 px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Terminal className="w-5 h-5 text-emerald-400" />
          <span className="font-bold tracking-tight">AutoDev AI</span>
          <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full">
            v0.1 Studio
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-zinc-400">{user.full_name}</span>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-red-400 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex-1 grid grid-cols-12">
        {/* Left Sidebar: Project History */}
        <aside className="col-span-3 border-r border-zinc-800 bg-zinc-900/40 p-4 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Your Projects</h2>
            <span className="text-xs text-zinc-500">{projects.length}</span>
          </div>
          <div className="space-y-2 overflow-y-auto flex-1">
            {projects.length === 0 ? (
              <p className="text-xs text-zinc-500 py-8 text-center">No projects yet. Describe an app to start!</p>
            ) : (
              projects.map((proj) => (
                <button
                  key={proj.id}
                  onClick={() => setSelectedProject(proj)}
                  className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                    selectedProject?.id === proj.id
                      ? 'bg-zinc-800/90 border-emerald-500/50'
                      : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm truncate">{proj.name}</span>
                    <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300">
                      {proj.status}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 line-clamp-2">{proj.prompt}</p>
                </button>
              ))
            )}
          </div>
        </aside>

        {/* Center/Right: Prompt Builder & Selected Project Console */}
        <main className="col-span-9 p-6 flex flex-col gap-6">
          {/* Prompt Input Card */}
          <form onSubmit={handleCreateProject} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-semibold">Create a New Application</h2>
            </div>
            <div className="grid grid-cols-1 gap-3">
              <input
                type="text"
                required
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="Project Name (e.g., Smart Task Manager)"
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:border-emerald-500"
              />
              <textarea
                rows={3}
                required
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe what you want AutoDev AI to build (e.g., Build a to-do application with login, task creation, deadlines, priority levels and a dashboard)..."
                className="bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500 resize-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-semibold text-sm px-5 py-2 rounded-lg transition cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  {loading ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </div>
          </form>

          {/* Active Project Details */}
          {selectedProject && (
            <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-4">
                <div className="flex items-center gap-3">
                  <FolderCode className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h3 className="font-semibold">{selectedProject.name}</h3>
                    <p className="text-xs text-zinc-400">{selectedProject.prompt}</p>
                  </div>
                </div>
                <span className="flex items-center gap-1.5 text-xs bg-zinc-800 text-emerald-400 px-3 py-1 rounded-full">
                  {selectedProject.status === 'ready' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                  Status: {selectedProject.status}
                </span>
              </div>

              <div className="flex-1 bg-zinc-950 border border-zinc-800/80 rounded-xl p-4 font-mono text-xs text-zinc-400">
                <p className="text-emerald-400 mb-2">$ autodev-agent --project-id {selectedProject.id}</p>
                <p>Project initialized in PostgreSQL. Ready for Phase 2 AI Agent execution pipeline...</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
