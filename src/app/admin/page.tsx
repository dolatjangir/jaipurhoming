"use client"
import React, { useState, useEffect, useMemo } from 'react';
import { loginAdmin, checkAdminAuth } from "@/services/api";
import { useRouter } from "next/navigation";
import Head from 'next/head';
import { 
  LayoutDashboard, 
  Building2, 
  Users, 
  Settings, 
  LogOut, 
  Search, 
  Plus, 
  MoreHorizontal, 
  Edit2, 
  Trash2, 
  X,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Filter,
  Home,
  MapPin,
  Bed,
  Bath,
  DollarSign,
  Image as ImageIcon,
  Menu
} from 'lucide-react';
type LoginResponse = {
  token?: string;
  message?: string;
};
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion, AnimatePresence } from 'framer-motion';
import { Router } from 'next/router';
import { data } from 'framer-motion/client';
import { createProperty  } from "@/services/api";
// --- Utility ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
type PropertyStatus = 'Available' | 'Sold' | 'Pending';

interface Property {
  id: string;
  title: string;
  price: number;
  location: string;
  type: 'Flat' | 'House' | 'Plot' | 'Villa';
  beds: number;
  baths: number;
  sqft: number;
  status: PropertyStatus;
  image: string;
  description: string;
  listedDate: string;
}

// --- Mock Data ---
const INITIAL_PROPERTIES: Property[] = [
  {
    id: '1',
    title: 'Modern Downtown Loft',
    price: 450000,
    location: 'New York, NY',
    type: 'Flat',
    beds: 2,
    baths: 2,
    sqft: 1200,
    status: 'Available',
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=800',
    description: 'A beautiful modern loft in the heart of the city.',
    listedDate: '2023-10-15',
  },
  {
    id: '2',
    title: 'Luxury Beachfront Villa',
    price: 1200000,
    location: 'Malibu, CA',
    type: 'Villa',
    beds: 5,
    baths: 4,
    sqft: 4500,
    status: 'Pending',
    image: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&q=80&w=800',
    description: 'Stunning ocean views with private beach access.',
    listedDate: '2023-11-02',
  },
  {
    id: '3',
    title: 'Cozy Suburban Home',
    price: 320000,
    location: 'Austin, TX',
    type: 'House',
    beds: 3,
    baths: 2,
    sqft: 1800,
    status: 'Sold',
    image: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&q=80&w=800',
    description: 'Perfect for families looking for a quiet neighborhood.',
    listedDate: '2023-09-20',
  },
  {
    id: '4',
    title: 'Skyline Penthouse',
    price: 2500000,
    location: 'Chicago, IL',
    type: 'Flat',
    beds: 3,
    baths: 3,
    sqft: 2800,
    status: 'Available',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800',
    description: 'Top floor penthouse with 360 city views.',
    listedDate: '2023-12-10',
  },
];

// --- Components ---

const Button = ({ 
  className, 
  variant = 'primary', 
  size = 'md', 
  children, 
  ...props 
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger', size?: 'sm' | 'md' | 'lg' }) => {
  const variants = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm',
    secondary: 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 shadow-sm',
    outline: 'bg-transparent border border-slate-300 text-slate-700 hover:bg-slate-50',
    ghost: 'bg-transparent text-slate-600 hover:bg-slate-100',
    danger: 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-100',
  };
  
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button 
      className={cn(
        'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

const Badge = ({ status }: { status: PropertyStatus }) => {
  const styles = {
    Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Sold: 'bg-blue-50 text-blue-700 border-blue-200',
    Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  };

  return (
    <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-medium border', styles[status])}>
      {status}
    </span>
  );
};

// --- Main Application ---

export default function AdminPanel() {
   const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [properties, setProperties] = useState<Property[]>(INITIAL_PROPERTIES);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  
  // Toast State
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

  // Login Form State
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loading,setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

    // Table State
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  useEffect(() => {
  const verify = async () => {
    try {
      await checkAdminAuth();
      setIsAuthenticated(true);
    } catch (err) {
      setIsAuthenticated(false);
     
      // router.push("/");
    }
  };

  verify();
}, []);


  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];

  if (file) {
    setPreview(URL.createObjectURL(file));
  }
};



  // --- Handlers ---

  const handleLogin = async(e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
  
   setLoading(true);

   try{
     const res = await loginAdmin(loginData);
 
    if (!res?.token) {
      throw new Error("Token not received");
    }
    localStorage.setItem("adminToken",res.token);
    
      setIsAuthenticated(true);
      showToast('Welcome back, Admin!', 'success');
    }catch(error:any){
      setIsAuthenticated(false);
      
      setLoginError(error.message || "login failed");
    }finally{
      setLoading(false)
    }
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this property?')) {
      setProperties(prev => prev.filter(p => p.id !== id));
      showToast('Property deleted successfully', 'success');
    }
  };

  const handleSaveProperty = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formDataFrom = new FormData(e.currentTarget);
    const formData = new FormData();
    // const newProperty = {
    //   id: editingProperty ? editingProperty.id : Math.random().toString(36).substr(2, 9),
    //   title: formData.get('title') as string,
    //   price: Number(formData.get('price')),
    //   location: formData.get('location') as string,
    //   type: formData.get('type') as any,
    //   beds: Number(formData.get('beds')),
    //   baths: Number(formData.get('baths')),
    //   sqft: Number(formData.get('sqft')),
    //   status: formData.get('status') as PropertyStatus,
    //   description: formData.get('description') as string,
    //   image: editingProperty ? editingProperty.image : `https://source.unsplash.com/random/800x600?house&sig=${Math.random()}`, // Fallback for demo
    //   listedDate: new Date().toISOString().split('T')[0],
    // };
      formData.append("title", formDataFrom.get("title") as string);
  formData.append("price", String(formDataFrom.get("price")));
  formData.append("location", formDataFrom.get("location") as string);
  formData.append("type", formDataFrom.get("type") as string);
  formData.append("description", formDataFrom.get("description") as string);

const imageFile = formDataFrom.get("image") as File;

if (imageFile && imageFile.size > 0) {
  formData.append("image", imageFile);
}

    try{
    if (editingProperty) {
      // setProperties(prev => prev.map(p => p.id === editingProperty.id ? newProperty : p));
      showToast('Property updated successfully', 'success');
    } else {
      const createdProperty = await createProperty(formData);
      setProperties(prev => [createdProperty, ...prev]);
      showToast('New property added successfully', 'success');
    }
    
    setIsModalOpen(false);
    setEditingProperty(null);
  }catch(error:any){
     console.error(error);
    showToast(error.message || "Something went wrong", "error");
  }
  };

  // --- Derived State ---

  const filteredProperties = useMemo(() => {
    return properties.filter(p => 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.location.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [properties, searchQuery]);

  const paginatedProperties = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProperties.slice(start, start + itemsPerPage);
  }, [filteredProperties, currentPage]);

  const totalPages = Math.ceil(filteredProperties.length / itemsPerPage);

  // --- Render Helpers ---

  if (isAuthenticated === false) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <Head><title>Admin Login | EstateFlow</title></Head>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white w-full max-w-md p-8 rounded-2xl shadow-xl border border-slate-100"
        >
          <div className="text-center mb-8">
            <div className="bg-indigo-600 w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Building2 className="text-white w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Admin Portal</h1>
            <p className="text-slate-500 text-sm mt-2">Enter your credentials to access the dashboard</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
              <input 
                type="email" 
                required
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
                placeholder="admin@estate.com"
                value={loginData.email}
                onChange={e => setLoginData({...loginData, email: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input 
                type="text" 
                required
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
                placeholder="••••••••"
                value={loginData.password}
                onChange={e => setLoginData({...loginData, password: e.target.value})}
              />
            </div>
            
            {loginError && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg flex items-center gap-2">
                <AlertCircle className="w-4 h-4" /> {loginError}
              </div>
            )}

            <Button type="submit" className="w-full">{loading ? "signing in.." : "sign in"}</Button>
          </form>
          
          <div className="mt-6 text-center text-xs text-slate-400">
            Demo Credentials: admin@estate.com / password
          </div>
        </motion.div>
      </div>
    );
  }
if (!isAuthenticated) {
  return null; // already redirected
}

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      <Head><title>Dashboard | EstateFlow Admin</title></Head>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: -50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -50, x: '-50%' }}
            className={cn(
              "fixed top-6 left-1/2 z-50 px-6 py-3 rounded-full shadow-lg flex items-center gap-2 text-sm font-medium",
              toast.type === 'success' ? "bg-slate-900 text-white" : "bg-red-500 text-white"
            )}
          >
            {toast.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-auto",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-full flex flex-col">
          <div className="p-6 flex items-center gap-3 border-b border-slate-100">
            <div className="bg-indigo-600 w-8 h-8 rounded-lg flex items-center justify-center">
              <Building2 className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">Estate<span className="text-indigo-600">Flow</span></span>
          </div>

          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {[ 
              { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
              { id: 'properties', icon: Home, label: 'Properties' },
              { id: 'agents', icon: Users, label: 'Agents' },
              { id: 'settings', icon: Settings, label: 'Settings' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                  activeTab === item.id 
                    ? "bg-indigo-50 text-indigo-700" 
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <item.icon className={cn("w-5 h-5", activeTab === item.id ? "text-indigo-600" : "text-slate-400")} />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-100">
            <button 
              onClick={() => setIsAuthenticated(false)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Log Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 lg:px-8">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div className="flex items-center gap-4 ml-auto">
            <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-slate-900">Admin User</p>
                <p className="text-xs text-slate-500">Super Admin</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                AD
              </div>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8">
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
                <p className="text-slate-500">Welcome back! Here's what's happening with your properties.</p>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[ 
                  { label: 'Total Properties', value: properties.length, icon: Building2, color: 'text-blue-600', bg: 'bg-blue-50' },
                  { label: 'Active Listings', value: properties.filter(p => p.status === 'Available').length, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                  { label: 'Pending Sale', value: properties.filter(p => p.status === 'Pending').length, icon: AlertCircle, color: 'text-amber-600', bg: 'bg-amber-50' },
                  { label: 'Total Value', value: `$${(properties.reduce((acc, curr) => acc + curr.price, 0) / 1000000).toFixed(1)}M`, icon: DollarSign, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                ].map((stat, i) => (
                  <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <div className={cn("p-3 rounded-lg", stat.bg)}>
                        <stat.icon className={cn("w-6 h-6", stat.color)} />
                      </div>
                      <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">+12%</span>
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900">{stat.value}</h3>
                    <p className="text-sm text-slate-500">{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Recent Activity Placeholder */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                  <h3 className="font-bold text-slate-900">Recent Activity</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {[1, 2, 3].map((_, i) => (
                      <div key={i} className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex-shrink-0" />
                        <div className="flex-1">
                          <div className="h-4 bg-slate-100 rounded w-1/3 mb-2" />
                          <div className="h-3 bg-slate-50 rounded w-1/4" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'properties' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">Properties</h1>
                  <p className="text-slate-500">Manage your property listings and inventory.</p>
                </div>
                <Button onClick={() => { setEditingProperty(null); setIsModalOpen(true); }}>
                  <Plus className="w-4 h-4 mr-2" /> Add Property
                </Button>
              </div>

              {/* Filters */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input 
                    type="text" 
                    placeholder="Search properties..."
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Button variant="secondary" className="gap-2">
                  <Filter className="w-4 h-4" /> Filter
                </Button>
              </div>

              {/* Table */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-4 font-semibold text-slate-700">Property</th>
                        <th className="px-6 py-4 font-semibold text-slate-700">Type</th>
                        <th className="px-6 py-4 font-semibold text-slate-700">Price</th>
                        <th className="px-6 py-4 font-semibold text-slate-700">Status</th>
                        <th className="px-6 py-4 font-semibold text-slate-700 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {paginatedProperties.length > 0 ? (
                        paginatedProperties.map((property) => (
                          <tr key={property.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-4">
                                <img src={property.image} alt="" className="w-12 h-12 rounded-lg object-cover" />
                                <div>
                                  <div className="font-medium text-slate-900">{property.title}</div>
                                  <div className="text-slate-500 flex items-center gap-1 text-xs mt-0.5">
                                    <MapPin className="w-3 h-3" /> {property.location}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-slate-600">{property.type}</td>
                            <td className="px-6 py-4 font-medium text-slate-900">${property.price.toLocaleString()}</td>
                            <td className="px-6 py-4">
                              <Badge status={property.status} />
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button 
                                  onClick={() => { setEditingProperty(property); setIsModalOpen(true); }}
                                  className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => handleDelete(property.id)}
                                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                            No properties found matching your search.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                
                {/* Pagination */}
                <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredProperties.length)} of {filteredProperties.length} results
                  </span>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-sm font-medium text-slate-700">Page {currentPage} of {totalPages}</span>
                    <button 
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'agents' && (
            <div className="flex flex-col items-center justify-center h-[60vh] text-slate-400">
              <Users className="w-16 h-16 mb-4 opacity-20" />
              <p>Agent management module coming soon.</p>
            </div>
          )}
          
          {activeTab === 'settings' && (
            <div className="flex flex-col items-center justify-center h-[60vh] text-slate-400">
              <Settings className="w-16 h-16 mb-4 opacity-20" />
              <p>Settings module coming soon.</p>
            </div>
          )}
        </div>
      </main>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <h2 className="text-xl font-bold text-slate-900">
                  {editingProperty ? 'Edit Property' : 'Add New Property'}
                </h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>
              
              <form onSubmit={handleSaveProperty} className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Property Title</label>
                    <input 
                      name="title" 
                      required
                      defaultValue={editingProperty?.title}
                      className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
                      placeholder="e.g. Modern Downtown Loft"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Location</label>
                    <input 
                      name="location" 
                      required
                      defaultValue={editingProperty?.location}
                      className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
                      placeholder="e.g. New York, NY"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Price ($)</label>
                    <input 
                      name="price" 
                      type="number" 
                      required
                      defaultValue={editingProperty?.price}
                      className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
                      placeholder="e.g. 450000"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Property Type</label>
                    <select 
                      name="type" 
                      defaultValue={editingProperty?.type || 'Flat'}
                      className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none bg-white"
                    >
                      <option value="Flat">Flat</option>
                      <option value="House">House</option>
                      <option value="Plot">Plot</option>
                      <option value="Villa">Villa</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Beds</label>
                      <input 
                        name="beds" 
                        type="number" 
                        defaultValue={editingProperty?.beds || 0}
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Baths</label>
                      <input 
                        name="baths" 
                        type="number" 
                        defaultValue={editingProperty?.baths || 0}
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Sqft</label>
                      <input 
                        name="sqft" 
                        type="number" 
                        defaultValue={editingProperty?.sqft || 0}
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Status</label>
                    <select 
                      name="status" 
                      defaultValue={editingProperty?.status || 'Available'}
                      className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none bg-white"
                    >
                      <option value="Available">Available</option>
                      <option value="Sold">Sold</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Description</label>
                  <textarea 
                    name="description" 
                    rows={4}
                    defaultValue={editingProperty?.description}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none resize-none"
                    placeholder="Describe the property features..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Property Image</label>
                    <input
    type="file"
    name="image"
    accept="image/*"
    id="propertyImage"
    className="hidden"
    onChange={handleImageChange}
  />
                  <label htmlFor="propertyImage" className="border-2 border-dashed border-slate-300 rounded-lg p-8 flex flex-col items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors cursor-pointer">
                    <ImageIcon className="w-8 h-8 mb-2" />
                    <span className="text-sm">Click to upload or drag and drop</span>
                    <span className="text-xs text-slate-400 mt-1">SVG, PNG, JPG or GIF (max. 800x400px)</span>
                  </label>
                    {preview && (
    <img
      src={preview}
      alt="Preview"
      className="mt-3 w-full h-40 object-cover rounded-lg"
    />
  )}

                </div>
                

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                  <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                  <Button type="submit">
                    {editingProperty ? 'Save Changes' : 'Create Property'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );

}