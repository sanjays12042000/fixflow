
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity, ArrowRight, BadgeCheck, CalendarDays, Check,
  ChevronDown, ChevronRight, ClipboardList, Clock3, Cpu, LayoutDashboard,
  LogOut, Menu, Search, ShieldCheck, Sparkles, Users,
  Wrench, X,
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import toast, { Toaster } from "react-hot-toast";
import API from "./services/api";
import "./App.css";

const adminPages = [
  { name: "Dashboard", icon: LayoutDashboard, description: "A clear view of your operations" },
  { name: "Customers", icon: Users, description: "Manage your customer directory" },
  { name: "Complaints", icon: ClipboardList, description: "Review and resolve customer issues" },
  { name: "Technicians", icon: Wrench, description: "Manage your service team" },
  { name: "Warranties", icon: ShieldCheck, description: "Keep coverage up to date" },
  { name: "History", icon: Activity, description: "Follow every repair update" },
];

function App() {
  const [auth, setAuth] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem("fixflow_auth") || "null");
    } catch {
      sessionStorage.removeItem("fixflow_auth");
      sessionStorage.removeItem("fixflow_token");
      return null;
    }
  });

  const [page, setPage] = useState(() => {
    const savedPage = sessionStorage.getItem("fixflow_admin_page");
    return adminPages.some(({ name }) => name === savedPage)
      ? savedPage
      : "Dashboard";
  });

  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const saveAuth = (value) => {
    setAuth(value);
    sessionStorage.setItem("fixflow_auth", JSON.stringify(value));
  };

  const logout = () => {
    sessionStorage.removeItem("fixflow_token");
    sessionStorage.removeItem("fixflow_auth");
    sessionStorage.removeItem("fixflow_admin_page");
    setAuth(null);
  };

  if (!auth) {
    return <><Toaster position="top-right" /><Login onLogin={saveAuth} /></>;
  }

  if (auth.role === "CUSTOMER") {
    return <><Toaster position="top-right" /><CustomerPortal auth={auth} onLogout={logout} /></>;
  }

  if (auth.role === "TECHNICIAN") {
    return <><Toaster position="top-right" /><TechnicianPortal auth={auth} onLogout={logout} /></>;
  }

  if (auth.role !== "ADMIN") {
    sessionStorage.removeItem("fixflow_token");
    sessionStorage.removeItem("fixflow_auth");
    return <><Toaster position="top-right" /><Login onLogin={saveAuth} /></>;
  }

  const activePage = adminPages.find((item) => item.name === page) || adminPages[0];

  const pageContent = {
    Dashboard: <Dashboard />,
    Customers: <Customers />,
    Complaints: <Repairs />,
    Technicians: <Technicians />,
    Warranties: <Warranties />,
    History: <History />,
  }[page];

  return (
    <div className="app-layout">
      <Toaster position="top-right" />

      <motion.aside
        className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}
        initial={{ x: -18, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <div className="brand">
          <span className="brand-icon"><Wrench size={20} strokeWidth={2.5} /></span>
          <div><h2>FixFlow</h2><small>Service workspace</small></div>
          <button className="mobile-close" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <p className="menu-label">WORKSPACE</p>

        <nav className="menu-list">
          {adminPages.map(({ name, icon: Icon }) => (
            <motion.button
              key={name}
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.98 }}
              className={`menu-item ${page === name ? "active" : ""}`}
              onClick={() => {
                setPage(name);
                sessionStorage.setItem("fixflow_admin_page", name);
                setMobileNavOpen(false);
              }}
            >
              <Icon size={18} strokeWidth={1.9} />
              <span>{name}</span>
              {name === "Complaints" && <span className="nav-indicator" />}
            </motion.button>
          ))}
        </nav>

        <div className="sidebar-help">
          <div className="help-icon"><Sparkles size={16} /></div>
          <strong>Everything in sync</strong>
          <span>Your service desk is ready for today.</span>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-user-avatar">{auth.username?.[0]?.toUpperCase()}</div>
          <div className="sidebar-user-copy">
            <strong>{auth.username}</strong>
            <small>Administrator</small>
          </div>
          <button className="logout-btn" onClick={logout} aria-label="Log out" title="Log out">
            <LogOut size={17} />
          </button>
        </div>
      </motion.aside>

      {mobileNavOpen && (
        <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />
      )}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-title">
            <button className="mobile-menu" aria-label="Open navigation" onClick={() => setMobileNavOpen(true)}>
              <Menu size={20} />
            </button>
            <div>
              <div className="eyebrow">FIXFLOW / {page.toUpperCase()}</div>
              <h1>{page === "Dashboard" ? "Good morning" : page}</h1>
              <p>
                {page === "Dashboard"
                  ? "Here’s what’s happening with your service desk."
                  : activePage.description}
              </p>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="today-pill">
              <CalendarDays size={15} />
              <span>
                {new Intl.DateTimeFormat("en", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                }).format(new Date())}
              </span>
            </div>
            <div className="admin-profile">
              <div className="avatar">{auth.username?.[0]?.toUpperCase()}</div>
              <div><strong>{auth.username}</strong><small>Administrator</small></div>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            className="page-content"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            {pageContent}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function Login({ onLogin }) {
  const [loginType, setLoginType] = useState("customer");
  const [register, setRegister] = useState(false);
  const [form, setForm] = useState({ username: "", email: "", password: "", phone: "" });
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const path = register
        ? "/auth/register"
        : loginType === "admin"
          ? "/auth/admin/login"
          : loginType === "technician"
            ? "/auth/technician/login"
            : "/auth/login";

      const body = register
        ? {
            username: form.username,
            email: form.email,
            password: form.password,
            phone: form.phone,
          }
        : { email: form.email, password: form.password };

      const response = await API.post(path, body);

      const expectedRole =
        loginType === "admin"
          ? "ADMIN"
          : loginType === "technician"
            ? "TECHNICIAN"
            : "CUSTOMER";

      if (response.data.role !== expectedRole) {
        throw new Error(`Use the ${response.data.role?.toLowerCase() || "correct"} login`);
      }

      sessionStorage.setItem("fixflow_token", response.data.token);

      toast.success(register ? "Your FixFlow account is ready" : "Welcome back");

      onLogin({
        username: response.data.username,
        email: response.data.email,
        role: response.data.role,
      });
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Authentication failed");
    }
  };

  return (
    <div className="login-page">
      <motion.div
        className="login-showcase"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        <a className="brand login-brand" href="#" onClick={(event) => event.preventDefault()}>
          <span className="brand-icon"><Wrench size={20} /></span>
          <div><h2>FixFlow</h2><small>Product care, simplified</small></div>
        </a>

        <div className="showcase-copy">
          <span className="showcase-kicker">
            <span className="pulse-dot" /> SERVICE OPERATIONS, REIMAGINED
          </span>
          <h1>Every repair.<br /><span>Under control.</span></h1>
          <p>One calm, connected workspace to keep customers informed and service moving.</p>

          <div className="showcase-points">
            <div>
              <span className="point-icon"><ClipboardList size={17} /></span>
              <span><strong>One clear queue</strong><small>From first report to resolution</small></span>
            </div>
            <div>
              <span className="point-icon"><BadgeCheck size={17} /></span>
              <span><strong>Confident follow-up</strong><small>Every update, right where it belongs</small></span>
            </div>
          </div>
        </div>

        <motion.div
          className="showcase-orbit orbit-one"
          animate={{ rotate: 360 }}
          transition={{ duration: 46, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="showcase-orbit orbit-two"
          animate={{ rotate: -360 }}
          transition={{ duration: 64, repeat: Infinity, ease: "linear" }}
        />
        <div className="showcase-footer">
          <span>© {new Date().getFullYear()} FixFlow</span>
          <span>Care that keeps things moving <ArrowRight size={14} /></span>
        </div>
      </motion.div>
      <motion.div
        className="login-panel"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.12 }}
      >
        <div className="login-card">
          <div className="login-role-select" role="group" aria-label="Choose account type">
            <button
              type="button"
              className={`login-role-option ${loginType === "customer" ? "active" : ""}`}
              aria-pressed={loginType === "customer"}
              onClick={() => { setLoginType("customer"); setRegister(false); setError(""); }}
            >
              <Users size={15} /><span>Customer</span>
            </button>
            <button
              type="button"
              className={`login-role-option ${loginType === "admin" ? "active" : ""}`}
              aria-pressed={loginType === "admin"}
              onClick={() => { setLoginType("admin"); setRegister(false); setError(""); }}
            >
              <ShieldCheck size={15} /><span>Admin</span>
            </button>
            <button
              type="button"
              className={`login-role-option ${loginType === "technician" ? "active" : ""}`}
              aria-pressed={loginType === "technician"}
              onClick={() => { setLoginType("technician"); setRegister(false); setError(""); }}
            >
              <Wrench size={15} /><span>Technician</span>
            </button>
          </div>
          <div className="login-card-heading">
            <span className="login-icon"><ShieldCheck size={19} /></span>
            <span className="login-mode">
              {loginType === "admin" ? "TEAM ACCESS" : loginType === "technician" ? "TECHNICIAN WORKSPACE" : "CUSTOMER PORTAL"}
            </span>
          </div>
          <h2>{register ? "Create your account" : loginType === "customer" ? "Good to see you" : "Welcome back"}</h2>
          <p className="login-subtitle">
            {register
              ? "Join FixFlow to raise and track your service requests."
              : loginType === "admin"
                ? "Sign in to manage your service operations."
                : loginType === "technician"
                  ? "Sign in to see the complaints assigned to you."
                  : "Sign in to raise a complaint or check its progress."}
          </p>
          <form onSubmit={submit}>
            {register && (
              <label>
                Your name
                <input autoComplete="name" placeholder="e.g. Alex Morgan" value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })} required />
              </label>
            )}
            {register && (
              <label>
                Phone <span className="optional">(optional)</span>
                <input autoComplete="tel" placeholder="Your contact number" value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </label>
            )}
            <label>
              Email address
              <input autoComplete="email" type="email" placeholder="you@example.com" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </label>
            <label>
              Password
              <input autoComplete={register ? "new-password" : "current-password"} type="password"
                minLength="8" placeholder="At least 8 characters" value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            </label>
            {error && <p className="error-message" role="alert">{error}</p>}
            <motion.button className="primary-btn login-submit" type="submit" whileHover={{ y: -1 }} whileTap={{ scale: 0.99 }}>
              {register ? "Create customer account" : "Sign in"} <ChevronRight size={17} />
            </motion.button>
          </form>


          <div className="login-switches">
            {loginType === "customer" && <button className="link-btn" type="button" onClick={() => { setRegister(!register); setError(""); }}>{register ? "Already have an account? Sign in" : "New to FixFlow? Create account"}</button>}
          </div>
          <div className="login-trust"><ShieldCheck size={14} /><span>Your account and service details are protected.</span></div>
        </div>
      </motion.div>
    </div>
  );
}

function CustomerPortal({ auth, onLogout }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ productName: "", issueDescription: "" });
  const [message, setMessage] = useState("");
  const [history, setHistory] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const response = await API.get("/customer/complaints");
      setItems(response.data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not load your complaints");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    try {
      await API.post("/customer/complaints", form);
      setForm({ productName: "", issueDescription: "" });
      setMessage("Complaint submitted");
      toast.success("Complaint submitted");
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not submit complaint");
    }
  };

  const showHistory = async (id) => {
    setSelectedId(id);
    setHistory([]);
    try {
      const response = await API.get(`/customer/complaints/${id}/history`);
      setHistory(response.data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not load complaint updates");
    }
  };

  return (
    <div className="app-layout">
      <motion.aside className="sidebar customer-sidebar" initial={{ x: -18, opacity: 0 }} animate={{ x: 0 }}>
        <div className="brand"><span className="brand-icon"><Wrench size={20} /></span><div><h2>FixFlow</h2><small>Customer portal</small></div></div>
        <p className="menu-label">CUSTOMER PORTAL</p>
        <div className="menu-item active"><ClipboardList size={18} /><span>My Complaints</span></div>
        <div className="sidebar-help"><div className="help-icon"><Sparkles size={16} /></div><strong>We’re here to help</strong><span>Submit an issue and keep an eye on progress.</span></div>
        <div className="sidebar-bottom"><div className="sidebar-user-avatar">{auth.username?.[0]?.toUpperCase()}</div><div className="sidebar-user-copy"><strong>{auth.username}</strong><small>Customer</small></div><button className="logout-btn" onClick={onLogout} aria-label="Log out"><LogOut size={17} /></button></div>
      </motion.aside>
      <main className="main-content customer-main">
        <header className="topbar">
          <div className="topbar-title"><div><div className="eyebrow">CUSTOMER PORTAL / SERVICE</div><h1>Your service requests</h1><p>Raise an issue and follow every update.</p></div></div>
          <div className="topbar-actions"><div className="secure-pill"><ShieldCheck size={15} /> Private account</div></div>
        </header>
        <div className="customer-summary">
          <div className="customer-welcome"><div className="welcome-icon"><ClipboardList size={20} /></div><div><strong>Need a hand with a product?</strong><span>Tell us what happened. Our service team will take it from here.</span></div></div>
          <div className="customer-count"><span>Open requests</span><strong>{items.filter((item) => !["COMPLETED", "CANCELLED"].includes(item.status)).length}</strong></div>
        </div>
        <section className="customer-grid">
          <motion.div className="panel form-panel" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
            <div className="section-heading"><span className="section-icon"><ClipboardList size={17} /></span><div><h3>Raise a complaint</h3><p>Share a few details to get started.</p></div></div>
            <form onSubmit={submit}>
              <label>Product name<input value={form.productName} onChange={(event) => setForm({ ...form, productName: event.target.value })} required maxLength="160" placeholder="e.g. Wireless headphones" /></label>
              <label>What’s going wrong?<textarea value={form.issueDescription} onChange={(event) => setForm({ ...form, issueDescription: event.target.value })} required maxLength="2000" placeholder="Describe the issue and when it started..." /></label>
              <button className="primary-btn" type="submit">Submit request <ChevronRight size={17} /></button>
            </form>
            {message && <p className="message" role="status">{message}</p>}
            <p className="form-footnote"><Clock3 size={14} /> Our team will review your request shortly.</p>
          </motion.div>
          <motion.div className="panel table-panel" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }}>
            <div className="section-heading requests-heading"><span className="section-icon"><Activity size={17} /></span><div><h3>Request activity</h3><p>Your service history, all in one place.</p></div><span className="count-chip">{items.length} total</span></div>
            {loading ? <div className="loading-state"><span className="loading-spinner" /> Loading your requests...</div> : items.length === 0 ? <div className="empty-state"><span className="empty-icon"><ClipboardList size={22} /></span><strong>No requests yet</strong><span>Your submitted complaints will appear here.</span></div> : (
              <div className="table-wrapper"><table><thead><tr><th>Request</th><th>Product & issue</th><th>Submitted</th><th>Status</th><th></th></tr></thead>
                <tbody>{items.map((item, index) => <motion.tr key={item.id} initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.04 }}>
                  <td><span className="ticket-id">#{item.id}</span></td>
                  <td><strong className="table-primary">{item.productName}</strong><span className="table-secondary issue-cell">{item.issueDescription}</span></td>
                  <td>{item.requestDate?.slice(0, 10)}</td>
                  <td><span className={`status-badge status-${item.status?.toLowerCase()}`}><span />{item.status?.replace("_", " ")}</span></td>
                  <td><button className={`track-btn ${selectedId === item.id ? "track-active" : ""}`} onClick={() => showHistory(item.id)}>{selectedId === item.id ? "Viewing" : "Track"} <ChevronRight size={14} /></button></td>
                </motion.tr>)}</tbody></table></div>
            )}
          </motion.div>
        </section>
        <AnimatePresence>
        {selectedId && <motion.section className="panel history-panel" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
          <div className="section-heading"><span className="section-icon"><Activity size={17} /></span><div><h3>Updates for request #{selectedId}</h3><p>Every status change recorded by the service team.</p></div><button className="icon-btn close-history" onClick={() => setSelectedId(null)} aria-label="Close history"><X size={17} /></button></div>
          {history.length === 0 ? <div className="empty-state compact-empty"><span>No updates have been recorded yet.</span></div> : (
            <div className="timeline">{history.map((entry, index) => <motion.div className="timeline-item" key={entry.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.06 }}><span className="timeline-dot"><Check size={12} /></span><div><strong>{entry.status?.replace("_", " ")}</strong><p>{entry.notes || "Status updated"}</p><small>{entry.updatedAt?.replace("T", " ")}</small></div></motion.div>)}</div>
          )}
        </motion.section>}
        </AnimatePresence>
      </main>
    </div>
  );
}

function TechnicianPortal({ auth, onLogout }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [completionId, setCompletionId] = useState(null);
  const [completionNote, setCompletionNote] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const response = await API.get("/technician/complaints");
      setComplaints(response.data);
      setMessage("");
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not load assigned complaints.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const startWork = async (id) => {
    try {
      await API.put(`/technician/complaints/${id}/start`);
      await load();
      toast.success("Work started");
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not start this complaint.");
    }
  };

  const submitCompletion = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await API.put(`/technician/complaints/${completionId}/complete`, { message: completionNote });
      setCompletionId(null);
      setCompletionNote("");
      await load();
      toast.success("Work marked complete. Waiting for admin review.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not submit the work completion.");
    } finally {
      setSaving(false);
    }
  };

  const activeCount = complaints.filter((item) => ["ASSIGNED", "IN_PROGRESS"].includes(item.status)).length;

  return (
    <div className="app-layout">
      <motion.aside className="sidebar customer-sidebar" initial={{ x: -18, opacity: 0 }} animate={{ x: 0 }}>
        <div className="brand"><span className="brand-icon"><Wrench size={20} /></span><div><h2>FixFlow</h2><small>Technician workspace</small></div></div>
        <p className="menu-label">MY WORK</p>
        <div className="menu-item active"><ClipboardList size={18} /><span>Assigned complaints</span></div>
        <div className="sidebar-help"><div className="help-icon"><Sparkles size={16} /></div><strong>Keep work updated</strong><span>Start assigned jobs and report when work is finished.</span></div>
        <div className="sidebar-bottom"><div className="sidebar-user-avatar">{auth.username?.[0]?.toUpperCase()}</div><div className="sidebar-user-copy"><strong>{auth.username}</strong><small>Technician</small></div><button className="logout-btn" onClick={onLogout} aria-label="Log out"><LogOut size={17} /></button></div>
      </motion.aside>
      <main className="main-content customer-main">
        <header className="topbar">
          <div className="topbar-title"><div><div className="eyebrow">TECHNICIAN / MY WORK</div><h1>Assigned complaints</h1><p>Update each job as you work through it.</p></div></div>
          <div className="topbar-actions"><div className="secure-pill"><ShieldCheck size={15} /> Technician account</div></div>
        </header>
        <div className="customer-summary">
          <div className="customer-welcome"><div className="welcome-icon"><Wrench size={20} /></div><div><strong>Your service queue</strong><span>When you finish a job, leave a short report for the admin to review.</span></div></div>
          <div className="customer-count"><span>Active jobs</span><strong>{activeCount}</strong></div>
        </div>
        {message && <div className="inline-alert"><Activity size={16} />{message}</div>}
        <motion.section className="panel technician-work-panel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="section-heading requests-heading"><span className="section-icon"><ClipboardList size={17} /></span><div><h3>My assigned complaints</h3><p>Only complaints assigned to your technician account are shown.</p></div><span className="count-chip">{complaints.length} total</span></div>
          {loading ? <div className="loading-state"><span className="loading-spinner" /> Loading assigned work...</div> : complaints.length === 0 ? <div className="empty-state"><span className="empty-icon"><ClipboardList size={22} /></span><strong>No assigned complaints</strong><span>Your admin will assign work to you here.</span></div> : (
            <div className="table-wrapper"><table><thead><tr><th>Ticket</th><th>Customer issue</th><th>Received</th><th>Status</th><th>Next step</th></tr></thead><tbody>
              {complaints.map((item) => <tr key={item.id}>
                <td><span className="ticket-id">#{item.id}</span></td>
                <td><strong className="table-primary">{item.productName}</strong><span className="table-secondary issue-cell">{item.issueDescription}</span></td>
                <td>{item.requestDate?.slice(0, 10)}</td>
                <td><span className={`status-badge status-${item.status?.toLowerCase()}`}><span />{item.status?.replaceAll("_", " ")}</span></td>
                <td>
                  {item.status === "ASSIGNED" && <button className="primary-btn work-action" onClick={() => startWork(item.id)}>Start work <ChevronRight size={15} /></button>}
                  {item.status === "IN_PROGRESS" && <button className="primary-btn work-action" onClick={() => { setCompletionId(item.id); setCompletionNote(""); }}>Mark work finished <Check size={15} /></button>}
                  {item.status === "WORK_COMPLETED" && <span className="waiting-review">Waiting for admin</span>}
                  {item.status === "COMPLETED" && <span className="waiting-review">Customer notified</span>}
                  {item.status === "CANCELLED" && <span className="waiting-review">Cancelled</span>}
                </td>
              </tr>)}
            </tbody></table></div>
          )}
        </motion.section>
        <AnimatePresence>


          {completionId && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="completion-modal panel" role="dialog" aria-modal="true" aria-labelledby="technician-completion-title" initial={{ opacity: 0, y: 12, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }}>
              <button className="icon-btn modal-close" type="button" aria-label="Close" onClick={() => setCompletionId(null)}><X size={17} /></button>
              <span className="section-icon"><Check size={17} /></span><h3 id="technician-completion-title">Report finished work</h3>
              <p>Summarize what you fixed. The admin will review it and send the final update to the customer.</p>
              <form onSubmit={submitCompletion}>
                <label>Work summary<textarea value={completionNote} onChange={(event) => setCompletionNote(event.target.value)} required maxLength={2000} placeholder="Describe the work completed..." /></label>
                <div className="modal-actions"><button className="secondary-btn" type="button" onClick={() => setCompletionId(null)}>Cancel</button><button className="primary-btn" type="submit" disabled={saving}>{saving ? "Submitting..." : "Submit for review"}</button></div>
              </form>
            </motion.div>
          </motion.div>}
        </AnimatePresence>
      </main>
    </div>
  );
}

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");
  const [recentError, setRecentError] = useState("");
  const [recentLoading, setRecentLoading] = useState(true);

  useEffect(() => {
    API.get("/dashboard/stats")
      .then((response) => setStats(response.data))
      .catch(() => setError("Dashboard stats are unavailable. Check the backend connection."));
    API.get("/repairs")
      .then((response) => setRecent(response.data.slice(0, 5)))
      .catch(() => setRecentError("Recent complaints could not be loaded."))
      .finally(() => setRecentLoading(false));
  }, []);

  const cards = [
    { label: "Total customers", value: stats?.totalCustomers, detail: "Registered customers", icon: Users, tone: "blue" },
    { label: "All complaints", value: stats?.totalRepairs, detail: "Service requests received", icon: ClipboardList, tone: "violet" },
    { label: "Awaiting review", value: stats?.pendingRepairs, detail: "Ready for assignment", icon: Clock3, tone: "amber" },
    { label: "In progress", value: stats?.inProgressRepairs, detail: "Being handled by the team", icon: Wrench, tone: "green" },
    { label: "Resolved", value: stats?.completedRepairs, detail: "Successfully completed", icon: BadgeCheck, tone: "teal" },
    { label: "Active warranties", value: stats?.activeWarranties, detail: "Currently under coverage", icon: ShieldCheck, tone: "indigo" },
  ];
  const chartData = [
    { name: "Pending", total: stats?.pendingRepairs || 0 },
    { name: "Assigned", total: Math.max((stats?.totalRepairs || 0) - (stats?.pendingRepairs || 0) - (stats?.inProgressRepairs || 0) - (stats?.completedRepairs || 0), 0) },
    { name: "In progress", total: stats?.inProgressRepairs || 0 },
    { name: "Resolved", total: stats?.completedRepairs || 0 },
  ];

  return (
    <div className="dashboard-page">
      {error && <div className="inline-alert"><Activity size={17} />{error}</div>}
      <motion.section className="welcome-banner" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <div className="welcome-banner-copy"><span className="banner-eyebrow"><span className="pulse-dot" /> LIVE SERVICE OVERVIEW</span><h2>Your service desk,<br />at a glance.</h2><p>Stay ahead of every customer request with a clear picture of today’s operations.</p></div>
        <div className="banner-art" aria-hidden="true"><div className="banner-glow" /><div className="banner-ring ring-a" /><div className="banner-ring ring-b" /><div className="banner-center"><Wrench size={29} /></div><div className="banner-float float-a"><ClipboardList size={17} /><span>{stats?.totalRepairs ?? "—"}<small>requests</small></span></div><div className="banner-float float-b"><Check size={17} /><span>{stats?.completedRepairs ?? "—"}<small>resolved</small></span></div></div>
        <div className="banner-foot"><span><span className={error ? "offline-dot" : "online-dot"} />{error ? "Backend connection issue" : stats ? "Backend data connected" : "Connecting to backend..."}</span><span>{stats ? <>Updated just now <ArrowRight size={14} /></> : "Waiting for live data"}</span></div>
      </motion.section>
      <motion.section className="stats dashboard-stats" variants={{ show: { transition: { staggerChildren: 0.055 } } }} initial="hidden" animate="show">
        {cards.map(({ label, value, detail, icon: Icon, tone }) => (
          <motion.article className="stat-card" key={label} variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }} transition={{ duration: 0.3 }}>
            <div className="stat-card-top"><span className={`stat-icon ${tone}`}><Icon size={17} /></span><span className="stat-more"><ArrowRight size={14} /></span></div>
            <span className="stat-label">{label}</span><strong className="stat-value">{value ?? <span className="skeleton-number">—</span>}</strong><span className="stat-detail">{detail}</span>
          </motion.article>
        ))}
      </motion.section>
      <section className="dashboard-lower">
        <motion.div className="panel chart-panel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <div className="section-heading chart-heading"><div><span className="section-icon"><Activity size={17} /></span><div><h3>Complaint overview</h3><p>Current volume by service status</p></div></div><span className="period-chip">All requests <ChevronDown size={14} /></span></div>
          <div className="chart-area">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 12, right: 12, left: -18, bottom: 0 }}>
                <defs><linearGradient id="complaintFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4f72f5" stopOpacity={0.24} /><stop offset="95%" stopColor="#4f72f5" stopOpacity={0.01} /></linearGradient></defs>
                <CartesianGrid stroke="#eef1f6" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#8791a5", fontSize: 12 }} dy={12} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#8791a5", fontSize: 12 }} />
                <Tooltip contentStyle={{ border: "1px solid #e8ebf2", borderRadius: 12, boxShadow: "0 8px 26px #17203312" }} />
                <Area type="monotone" dataKey="total" name="Complaints" stroke="#4f72f5" strokeWidth={3} fill="url(#complaintFill)" activeDot={{ r: 5, strokeWidth: 3, stroke: "#fff" }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
        <motion.div className="panel recent-panel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }}>
          <div className="section-heading"><span className="section-icon"><ClipboardList size={17} /></span><div><h3>Recent complaints</h3><p>The latest customer requests</p></div></div>
          {recentLoading ? <div className="loading-state"><span className="loading-spinner" /> Loading complaints...</div> : recentError ? <div className="inline-alert recent-error"><Activity size={15} />{recentError}</div> : recent.length === 0 ? <div className="empty-state compact-empty"><span>No complaints to show yet.</span></div> : <div className="recent-list">{recent.map((item) => <div className="recent-item" key={item.id}><span className="recent-avatar"><Cpu size={16} /></span><div className="recent-copy"><strong>{item.productName}</strong><small>{item.customer?.name || "Customer"} · #{item.id}</small></div><span className={`status-badge status-${item.status?.toLowerCase()}`}><span />{item.status?.replace("_", " ")}</span></div>)}</div>}
          <div className="recent-foot"><span><Clock3 size={14} /> Latest activity</span><span>{recentError ? "Unavailable" : recentLoading ? "Loading" : `${recent.length} shown`}</span></div>
        </motion.div>
      </section>
    </div>
  );
}

function Customers() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const load = async (query = search) => {
    try {
      const response = await API.get("/customers", { params: query ? { search: query } : {} });
      setItems(response.data);
      setError("");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load customers.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);
  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    try {
      if (editing) await API.put(`/customers/${editing}`, form);
      else await API.post("/customers", form);
      setForm({ name: "", email: "", phone: "" });
      setEditing(null);
      setMessage(editing ? "Customer updated." : "Customer added.");
      await load(search);
    } catch (requestError) {
      setMessage(requestError.response?.data?.message || "Could not save customer.");
    }
  };
  const remove = async (id) => {
    if (!window.confirm("Delete this customer?")) return;
    setMessage("");
    try {
      await API.delete(`/customers/${id}`);
      setMessage("Customer deleted.");
      if (editing === id) {
        setEditing(null);
        setForm({ name: "", email: "", phone: "" });
      }
      await load(search);
    } catch (requestError) {
      setMessage(requestError.response?.data?.message || "Could not delete customer.");
    }
  };
  return (
    <section className="content-grid">
      <div className="panel form-panel">
        <div className="section-heading"><span className="section-icon"><Users size={17} /></span><div><h3>{editing ? "Edit customer" : "Add customer"}</h3><p>Keep customer contact details up to date.</p></div></div>
        <form onSubmit={submit}>
          <label>Full name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required maxLength={120} /></label>
          <label>Email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required maxLength={160} /></label>
          <label>Phone<input type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required maxLength={30} /></label>
          <button className="primary-btn" type="submit">{editing ? "Save changes" : "Add customer"} <ChevronRight size={16} /></button>
          {editing && <button className="secondary-btn" type="button" onClick={() => { setEditing(null); setForm({ name: "", email: "", phone: "" }); }}>Cancel edit</button>}
        </form>
        {message && <p className="message" role="status">{message}</p>}
      </div>
      <DataPanel title="Customers" items={items} search={search} setSearch={(value) => { setSearch(value); load(value); }} showSearch loading={loading} error={error}>
        <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Actions</th></tr></thead>
        <tbody>{items.map((customer) => <tr key={customer.id}>
          <td>#{customer.id}</td><td>{customer.name}</td><td>{customer.email}</td><td>{customer.phone}</td>
          <td><button className="edit-btn" onClick={() => { setEditing(customer.id); setForm({ name: customer.name, email: customer.email, phone: customer.phone }); }}>Edit</button><button className="delete-btn" onClick={() => remove(customer.id)}>Delete</button></td>
        </tr>)}</tbody>
      </DataPanel>
    </section>
  );
}

function DataPanel({ title, items, search = "", setSearch, showSearch = false, loading = false, error = "", children }) {
  return (
    <motion.div className="panel table-panel data-panel" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <div className="table-heading">
        <div><h3>{title}</h3><p className="panel-description">{items.length} records</p></div>
        {showSearch && <label className="search-wrap"><Search size={15} /><input className="search-input" placeholder="Search records..." value={search} onChange={(event) => setSearch(event.target.value)} /></label>}
      </div>
      {error ? <div className="inline-alert"><Activity size={16} />{error}</div> : loading ? <div className="loading-state"><span className="loading-spinner" /> Loading {title.toLowerCase()}...</div> : (
        <div className="table-wrapper">
          <table>{children}</table>
          {items.length === 0 && <p className="empty-state">No records found.</p>}
        </div>
      )}
    </motion.div>
  );
}

function Repairs() {
  const [items, setItems] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [form, setForm] = useState({ customerId: "", productName: "", issueDescription: "" });
  const [message, setMessage] = useState("");
  const [completionId, setCompletionId] = useState(null);
  const [completionMessage, setCompletionMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [repairs, customerList, technicianList] = await Promise.all([
        API.get("/repairs"), API.get("/customers"), API.get("/technicians"),
      ]);
      setItems(repairs.data);
      setCustomers(customerList.data);
      setTechnicians(technicianList.data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to load repair data.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const submit = async (event) => {
    event.preventDefault();
    try {
      await API.post("/repairs", {
        customerId: Number(form.customerId),
        productName: form.productName,
        issueDescription: form.issueDescription,
      });
      setForm({ customerId: "", productName: "", issueDescription: "" });
      setMessage("Complaint created.");
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not create complaint.");
    }
  };

  const setStatus = async (id, status) => {
    try {
      await API.put(`/repairs/${id}/status`, null, { params: { status } });
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not update complaint status.");
    }
  };

  const assign = async (id, technicianId) => {
    if (!technicianId) return;
    try {
      await API.put(`/repairs/${id}/assign`, null, { params: { technicianId } });
      await load();
      toast.success("Complaint assigned to technician");
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not assign technician.");
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete complaint?")) return;
    try {
      await API.delete(`/repairs/${id}`);
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not delete complaint.");
    }
  };

  const sendCompletion = async (event) => {
    event.preventDefault();
    try {
      await API.put(`/admin/complaints/${completionId}/complete`, { message: completionMessage });
      setCompletionId(null);
      setCompletionMessage("");
      setMessage("Completion message sent to customer.");
      await load();
      toast.success("Customer notified");
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not send completion message.");
    }
  };

  return (
    <>
      {message && <div className="inline-alert complaint-feedback"><Activity size={16} />{message}</div>}
      <section className="content-grid">
        <div className="panel form-panel">
          <div className="section-heading"><span className="section-icon"><ClipboardList size={17} /></span><div><h3>New complaint</h3><p>Create a request for a customer.</p></div></div>
          <form onSubmit={submit}>
            <label>Customer<select value={form.customerId} onChange={(event) => setForm({ ...form, customerId: event.target.value })} required><option value="">Select customer</option>{customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}</select></label>
            <label>Product<input value={form.productName} onChange={(event) => setForm({ ...form, productName: event.target.value })} required /></label>
            <label>Issue<textarea value={form.issueDescription} onChange={(event) => setForm({ ...form, issueDescription: event.target.value })} required /></label>
            <button className="primary-btn" type="submit">Create complaint <ChevronRight size={16} /></button>
          </form>
        </div>
        <DataPanel title="Customer complaints" items={items} search="" setSearch={() => {}} loading={loading}>
          <thead><tr><th>ID</th><th>Customer / issue</th><th>Submitted</th><th>Status</th><th>Assign technician</th><th>Action</th></tr></thead>
          <tbody>{items.map((item) => <tr key={item.id}>
            <td>#{item.id}</td>
            <td><strong className="table-primary">{item.customer?.name || "Customer"} · {item.productName}</strong><span className="table-secondary issue-cell">{item.issueDescription}</span></td>
            <td>{item.requestDate?.slice(0, 10)}</td>
            <td>
              {["WORK_COMPLETED", "COMPLETED"].includes(item.status)
                ? <span className={`status-badge status-${item.status.toLowerCase()}`}><span />{item.status.replaceAll("_", " ")}</span>
                : <select className={`status-badge status-${item.status?.toLowerCase()}`} value={item.status} onChange={(event) => setStatus(item.id, event.target.value)}><option>PENDING</option><option>ASSIGNED</option><option>IN_PROGRESS</option><option>CANCELLED</option></select>}
            </td>
            <td><select value={item.technician?.id || ""} onChange={(event) => assign(item.id, event.target.value)}><option value="">Assign...</option>{technicians.map((technician) => <option key={technician.id} value={technician.id}>{technician.name} · {technician.department}</option>)}</select></td>
            <td className="complaint-actions">
              {item.status === "WORK_COMPLETED" && <button className="edit-btn" onClick={() => { setCompletionId(item.id); setCompletionMessage(""); }}>Send customer update</button>}
              <button className="delete-btn" onClick={() => remove(item.id)}>Delete</button>
            </td>
          </tr>)}</tbody>
        </DataPanel>
      </section>
      <AnimatePresence>
        {completionId && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div className="completion-modal panel" role="dialog" aria-modal="true" aria-labelledby="admin-completion-title" initial={{ opacity: 0, y: 12, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }}>
            <button className="icon-btn modal-close" type="button" aria-label="Close" onClick={() => setCompletionId(null)}><X size={17} /></button>
            <span className="section-icon"><BadgeCheck size={17} /></span><h3 id="admin-completion-title">Send completion update</h3>
            <p>This message will appear in the customer’s complaint tracking history.</p>
            <form onSubmit={sendCompletion}>
              <label>Message to customer<textarea value={completionMessage} onChange={(event) => setCompletionMessage(event.target.value)} required maxLength={2000} placeholder="Describe the repair and confirm the work is complete..." /></label>
              <div className="modal-actions"><button className="secondary-btn" type="button" onClick={() => setCompletionId(null)}>Cancel</button><button className="primary-btn" type="submit">Mark complete & notify</button></div>
            </form>
          </motion.div>
        </motion.div>}
      </AnimatePresence>
    </>
  );
}

function Technicians() {
  const emptyForm = { name: "", email: "", phone: "", department: "", password: "" };
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const response = await API.get("/technicians");
      setItems(response.data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not load technicians.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    try {
      const payload = { ...form, password: form.password.trim() || null };
      if (editing) await API.put(`/technicians/${editing}`, payload);
      else await API.post("/technicians", payload);
      setForm(emptyForm);
      setEditing(null);
      setMessage(editing ? "Technician details updated." : "Technician account created.");
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not save technician.");
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Remove technician and disable their login? Assigned complaints will be unassigned.")) return;
    try {
      await API.delete(`/technicians/${id}`);
      setMessage("Technician removed.");
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not remove technician.");
    }
  };

  return (
    <>
      {message && <div className="inline-alert complaint-feedback"><Activity size={16} />{message}</div>}
      <section className="content-grid">
        <div className="panel form-panel">
          <div className="section-heading"><span className="section-icon"><Wrench size={17} /></span><div><h3>{editing ? "Edit technician" : "Add technician"}</h3><p>Create a login and add team details.</p></div></div>
          <form onSubmit={submit}>
            <label>Technician name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required maxLength={120} /></label>
            <label>Login email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required maxLength={160} /></label>
            <label>Department<input value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })} required maxLength={120} placeholder="e.g. Electrical repairs" /></label>
            <label>Phone number<input type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} maxLength={30} /></label>
            <label>{editing ? "New login password (optional)" : "Temporary login password"}<input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} minLength={editing && !form.password ? undefined : 8} maxLength={120} required={!editing} autoComplete="new-password" placeholder={editing ? "Leave blank to keep current password" : "At least 8 characters"} /></label>
            <button className="primary-btn" type="submit">{editing ? "Save changes" : "Create technician login"} <ChevronRight size={16} /></button>
            {editing && <button className="secondary-btn" type="button" onClick={() => { setEditing(null); setForm(emptyForm); }}>Cancel edit</button>}
          </form>
        </div>
        <DataPanel title="Technician team" items={items} search="" setSearch={() => {}} loading={loading}>
          <thead><tr><th>Name</th><th>Department</th><th>Phone</th><th>Login email</th><th>Actions</th></tr></thead>
          <tbody>{items.map((technician) => <tr key={technician.id}>
            <td><strong className="table-primary">{technician.name}</strong></td><td>{technician.department || technician.specialization || "—"}</td><td>{technician.phone || "—"}</td><td>{technician.email}</td>
            <td><button className="edit-btn" onClick={() => { setEditing(technician.id); setForm({ name: technician.name, email: technician.email, phone: technician.phone || "", department: technician.department || technician.specialization || "", password: "" }); }}>Edit</button><button className="delete-btn" onClick={() => remove(technician.id)}>Remove</button></td>
          </tr>)}</tbody>
        </DataPanel>
      </section>
    </>
  );
}


function Warranties() {
  const emptyForm = { customerId: "", productName: "", serialNumber: "", purchaseDate: "", warrantyExpiryDate: "" };
  const [items, setItems] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [warranties, customerList] = await Promise.all([API.get("/warranties"), API.get("/customers")]);
      setItems(warranties.data);
      setCustomers(customerList.data);
      setMessage("");
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not load warranty data.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    try {
      await API.post("/warranties", {
        customerId: Number(form.customerId),
        productName: form.productName,
        serialNumber: form.serialNumber,
        purchaseDate: form.purchaseDate,
        warrantyExpiryDate: form.warrantyExpiryDate,
      });
      setForm(emptyForm);
      toast.success("Warranty registered");
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not register warranty.");
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this warranty?")) return;
    setMessage("");
    try {
      await API.delete(`/warranties/${id}`);
      toast.success("Warranty deleted");
      await load();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not delete warranty.");
    }
  };

  return (
    <>
      {message && <div className="inline-alert complaint-feedback"><Activity size={16} />{message}</div>}
      <section className="content-grid">
        <div className="panel form-panel">
          <div className="section-heading"><span className="section-icon"><ShieldCheck size={17} /></span><div><h3>Register warranty</h3><p>Connect product coverage to a customer.</p></div></div>
          <form onSubmit={submit}>
            <label>Customer<select value={form.customerId} onChange={(event) => setForm({ ...form, customerId: event.target.value })} required><option value="">Select customer</option>{customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name}</option>)}</select></label>
            <label>Product<input value={form.productName} onChange={(event) => setForm({ ...form, productName: event.target.value })} required maxLength={160} /></label>
            <label>Serial number<input value={form.serialNumber} onChange={(event) => setForm({ ...form, serialNumber: event.target.value })} required maxLength={120} /></label>
            <label>Purchase date<input type="date" value={form.purchaseDate} onChange={(event) => setForm({ ...form, purchaseDate: event.target.value })} required /></label>
            <label>Expiry date<input type="date" min={form.purchaseDate || undefined} value={form.warrantyExpiryDate} onChange={(event) => setForm({ ...form, warrantyExpiryDate: event.target.value })} required /></label>
            <button className="primary-btn" type="submit">Register warranty <ChevronRight size={16} /></button>
          </form>
        </div>
        <DataPanel title="Warranties" items={items} search="" setSearch={() => {}} loading={loading} error={message}>
          <thead><tr><th>Product</th><th>Serial</th><th>Customer</th><th>Purchased</th><th>Expiry</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{items.map((warranty) => <tr key={warranty.id}>
            <td>{warranty.productName}</td><td>{warranty.serialNumber}</td><td>{warranty.customer?.name || "—"}</td>
            <td>{warranty.purchaseDate || "—"}</td><td>{warranty.warrantyExpiryDate || "—"}</td>
            <td><span className={`status-badge ${warranty.active ? "status-completed" : "status-cancelled"}`}><span />{warranty.active ? "Active" : "Expired"}</span></td>
            <td><button className="delete-btn" onClick={() => remove(warranty.id)}>Delete</button></td>
          </tr>)}</tbody>
        </DataPanel>
      </section>
    </>
  );
}

function History() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/repair-history")
      .then((response) => setItems(response.data))
      .catch((requestError) => setError(requestError.response?.data?.message || "Could not load repair history."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DataPanel title="Repair history" items={items} search="" setSearch={() => {}} loading={loading} error={error}>
      <thead><tr><th>Repair ID</th><th>Customer</th><th>Product</th><th>Status</th><th>Notes</th><th>Updated at</th></tr></thead>
      <tbody>{items.map((entry) => <tr key={entry.id}>
        <td>#{entry.repairRequest?.id || "—"}</td><td>{entry.repairRequest?.customer?.name || "—"}</td>
        <td>{entry.repairRequest?.productName || "—"}</td>
        <td><span className={`status-badge status-${entry.status?.toLowerCase()}`}><span />{entry.status?.replaceAll("_", " ") || "—"}</span></td>
        <td>{entry.notes || "—"}</td><td>{entry.updatedAt?.replace("T", " ") || "—"}</td>
      </tr>)}</tbody>
    </DataPanel>
  );
}

export default App;