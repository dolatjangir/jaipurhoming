"use client"
import  { useState, useEffect } from 'react';
import Head from 'next/head';
import { 
  Search, 
  MapPin, 
  Bed, 
  Bath, 
  Maximize, 
  Menu, 
  X, 
  Phone, 
  Mail, 
  ArrowRight, 
  CheckCircle2,
  Building2,
  Home,
  Castle,
  Warehouse
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { getAllProperties } from "@/services/api";

export interface Property { 
  id: number;
   title: string;
    price: number;
     location: string;
      type: string;
       description: string;
        image: string;
         createdAt: string; // Date comes as string from API 
         }
// Utility for cleaner tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Mock Data ---

const PROPERTIES = [
  {
    id: 1,
    title: "Modern Downtown Loft",
    location: "123 Commerce St, New York, NY",
    price: 4500,
    beds: 2,
    baths: 2,
    sqft: 1200,
    type: "Apartment",
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=800",
    tag: "Featured"
  },
  {
    id: 2,
    title: "Luxury Beachfront Villa",
    location: "456 Ocean Drive, Malibu, CA",
    price: 8500,
    beds: 4,
    baths: 3.5,
    sqft: 3200,
    type: "Villa",
    image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&q=80&w=800",
    tag: "New"
  },
  {
    id: 3,
    title: "Cozy Suburban Home",
    location: "789 Maple Ave, Austin, TX",
    price: 3200,
    beds: 3,
    baths: 2,
    sqft: 1800,
    type: "House",
    image: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&q=80&w=800",
    tag: null
  },
  {
    id: 4,
    title: "Skyline Penthouse Suite",
    location: "101 High Tower, Chicago, IL",
    price: 12000,
    beds: 3,
    baths: 3,
    sqft: 2500,
    type: "Penthouse",
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800",
    tag: "Exclusive"
  },
  {
    id: 5,
    title: "Minimalist Studio",
    location: "222 Arts District, LA, CA",
    price: 2100,
    beds: 1,
    baths: 1,
    sqft: 650,
    type: "Apartment",
    image: "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&q=80&w=800",
    tag: null
  },
  {
    id: 6,
    title: "Historic Brownstone",
    location: "333 Heritage Row, Boston, MA",
    price: 5600,
    beds: 4,
    baths: 2.5,
    sqft: 2800,
    type: "Townhouse",
    image: "https://images.unsplash.com/photo-1600596542815-27bfefd0237f?auto=format&fit=crop&q=80&w=800",
    tag: null
  }
];

const TESTIMONIALS = [
  {
    id: 1,
    name: "Sarah Jenkins",
    role: "First-time Buyer",
    text: "The team made finding our first home so easy. The interface is beautiful and the agents were incredibly responsive.",
    avatar: "https://i.pravatar.cc/150?u=a042581f4e29026024d"
  },
  {
    id: 2,
    name: "Michael Chen",
    role: "Property Investor",
    text: "I've used many platforms, but this one stands out for its clean design and accurate listings. Highly recommended.",
    avatar: "https://i.pravatar.cc/150?u=a042581f4e29026704d"
  },
  {
    id: 3,
    name: "Emily Davis",
    role: "Renter",
    text: "Found my dream apartment in just two days. The filtering options are exactly what I needed.",
    avatar: "https://i.pravatar.cc/150?u=a04258114e29026302d"
  }
];

// --- Components ---

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Buy', href: '#' },
    { name: 'Rent', href: '#' },
    { name: 'Sell', href: '#' },
    { name: 'Agents', href: '#' },
  ];

  return (
    <nav 
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-in-out",
        isScrolled ? "bg-white/90 backdrop-blur-md shadow-sm py-4" : "bg-transparent py-6"
      )}
    >
      <div className="container mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <span className={cn(
            "text-xl font-bold tracking-tight",
            isScrolled ? "text-slate-900" : "text-white"
          )}>
            Estate<span className="text-indigo-500">Flow</span>
          </span>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a 
              key={link.name} 
              href={link.href} 
              className={cn(
                "text-sm font-medium hover:text-indigo-500 transition-colors",
                isScrolled ? "text-slate-600" : "text-white/90"
              )}
            >
              {link.name}
            </a>
          ))}
        </div>

        {/* CTA Buttons */}
        <div className="hidden md:flex items-center gap-4">
          <button className={cn(
            "text-sm font-medium transition-colors",
            isScrolled ? "text-slate-600 hover:text-slate-900" : "text-white/90 hover:text-white"
          )}>
            Log In
          </button>
          <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-full text-sm font-medium transition-all shadow-lg hover:shadow-indigo-500/25">
            Get Started
          </button>
        </div>

        {/* Mobile Toggle */}
        <button 
          className="md:hidden p-2 text-slate-600"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X className={isScrolled ? "text-slate-900" : "text-white"} /> : <Menu className={isScrolled ? "text-slate-900" : "text-white"} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="absolute top-full left-0 right-0 bg-white border-b border-slate-100 shadow-xl p-6 md:hidden flex flex-col gap-4 animate-in slide-in-from-top-5">
          {navLinks.map((link) => (
            <a 
              key={link.name} 
              href={link.href} 
              className="text-slate-600 font-medium py-2 border-b border-slate-50"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              {link.name}
            </a>
          ))}
          <div className="flex flex-col gap-3 mt-2">
            <button className="w-full py-3 text-slate-600 font-medium border border-slate-200 rounded-lg">
              Log In
            </button>
            <button className="w-full py-3 bg-indigo-600 text-white font-medium rounded-lg">
              Get Started
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

const Hero = () => {
  return (
    <div className="relative min-h-[85vh] flex items-center justify-center pt-20 pb-10 overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=2000" 
          alt="Luxury Home" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 via-slate-900/40 to-slate-50" />
      </div>

      <div className="container mx-auto px-6 relative z-10 text-center">
        <div className="max-w-3xl mx-auto space-y-8">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white tracking-tight leading-tight">
            Find Your <span className="text-indigo-400">Dream Home</span> Today
          </h1>
          <p className="text-lg md:text-xl text-slate-200 max-w-2xl mx-auto">
            Discover the perfect property from over 1 million listings. 
            We make the journey to your new home simple, fast, and enjoyable.
          </p>

          {/* Search Box */}
          <div className="bg-white p-2 rounded-2xl shadow-2xl max-w-4xl mx-auto flex flex-col md:flex-row gap-2">
            <div className="flex-1 flex items-center px-4 h-14 border-b md:border-b-0 md:border-r border-slate-100">
              <Search className="w-5 h-5 text-slate-400 mr-3" />
              <input 
                type="text" 
                placeholder="City, Neighborhood, or Address"
                className="w-full bg-transparent outline-none text-slate-700 placeholder:text-slate-400"
              />
            </div>
            <div className="flex-1 flex items-center px-4 h-14 border-b md:border-b-0 md:border-r border-slate-100">
              <Home className="w-5 h-5 text-slate-400 mr-3" />
              <select className="w-full bg-transparent outline-none text-slate-700 appearance-none cursor-pointer">
                <option>Property Type</option>
                <option>House</option>
                <option>Apartment</option>
                <option>Villa</option>
              </select>
            </div>
            <div className="flex-1 flex items-center px-4 h-14">
              <Maximize className="w-5 h-5 text-slate-400 mr-3" />
              <select className="w-full bg-transparent outline-none text-slate-700 appearance-none cursor-pointer">
                <option>Price Range</option>
                <option>$0 - $100k</option>
                <option>$100k - $500k</option>
                <option>$500k+</option>
              </select>
            </div>
            <button className="bg-indigo-600 hover:bg-indigo-700 text-white h-14 px-8 rounded-xl font-medium transition-colors flex items-center justify-center gap-2">
              Search
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const PropertyCard = ({ property }: { property: typeof PROPERTIES[0] }) => {
  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full">
      <div className="relative h-64 overflow-hidden">
        <img 
          src={property.image} 
          alt={property.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {property.tag && (
          <div className="absolute top-4 left-4 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            {property.tag}
          </div>
        )}
        <button className="absolute top-4 right-4 p-2 bg-white/90 backdrop-blur-sm rounded-full text-slate-400 hover:text-red-500 transition-colors">
          {/* Heart Icon Placeholder */}
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
        </button>
      </div>
      
      <div className="p-6 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="text-xl font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">{property.title}</h3>
            <div className="flex items-center text-slate-500 text-sm">
              <MapPin className="w-4 h-4 mr-1" />
              {property.location}
            </div>
          </div>
        </div>
        
        <div className="mt-4 flex items-center gap-4 text-sm text-slate-600 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-1.5">
            <Bed className="w-4 h-4 text-indigo-500" />
            <span>{property.beds} Beds</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bath className="w-4 h-4 text-indigo-500" />
            <span>{property.baths} Baths</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Maximize className="w-4 h-4 text-indigo-500" />
            <span>{property.sqft} sqft</span>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-slate-400 text-xs block">Price</span>
            <span className="text-xl font-bold text-slate-900">${property.price.toLocaleString()}</span>
            <span className="text-slate-500 text-sm">/mo</span>
          </div>
          <button className="text-indigo-600 font-medium text-sm hover:underline flex items-center">
            Details <ArrowRight className="w-4 h-4 ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
};

const Features = () => {
  const features = [
    {
      icon: <CheckCircle2 className="w-6 h-6 text-indigo-600" />,
      title: "Verified Listings",
      desc: "Every property is thoroughly vetted to ensure accuracy and availability."
    },
    {
      icon: <Phone className="w-6 h-6 text-indigo-600" />,
      title: "Expert Agents",
      desc: "Connect with top-rated local agents who know the market inside out."
    },
    {
      icon: <Search className="w-6 h-6 text-indigo-600" />,
      title: "Smart Search",
      desc: "AI-powered recommendations based on your preferences and behavior."
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-12">
          {features.map((feature, idx) => (
            <div key={idx} className="flex flex-col items-center text-center p-6 rounded-2xl hover:bg-slate-50 transition-colors">
              <div className="bg-indigo-50 p-4 rounded-full mb-6">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
              <p className="text-slate-600 leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Categories = () => {
  const categories = [
    { name: "Apartments", icon: <Building2 className="w-8 h-8" />, count: "1,240" },
    { name: "Houses", icon: <Home className="w-8 h-8" />, count: "850" },
    { name: "Villas", icon: <Castle className="w-8 h-8" />, count: "320" },
    { name: "Commercial", icon: <Warehouse className="w-8 h-8" />, count: "150" },
  ];

  return (
    <section className="py-20 bg-slate-50">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Browse by Category</h2>
          <p className="text-slate-600 max-w-2xl mx-auto">Explore properties tailored to your specific needs and lifestyle preferences.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {categories.map((cat, idx) => (
            <div key={idx} className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer group text-center">
              <div className="mx-auto bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mb-6 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors text-slate-600">
                {cat.icon}
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-1">{cat.name}</h3>
              <p className="text-slate-500 text-sm">{cat.count} Listings</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Testimonials = () => {
  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">What Our Clients Say</h2>
          <p className="text-slate-600">Real stories from real people who found their perfect home.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((t) => (
            <div key={t.id} className="bg-slate-50 p-8 rounded-2xl relative">
              <div className="text-indigo-200 absolute top-6 right-8">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="currentColor"><path d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017C19.5693 16 20.017 15.5523 20.017 15V9C20.017 8.44772 19.5693 8 19.017 8H15.017C14.4647 8 14.017 8.44772 14.017 9V11C14.017 11.5523 13.5693 12 13.017 12H12.017V5H22.017V15C22.017 18.3137 19.3307 21 16.017 21H14.017ZM5.0166 21L5.0166 18C5.0166 16.8954 5.91203 16 7.0166 16H10.0166C10.5689 16 11.0166 15.5523 11.0166 15V9C11.0166 8.44772 10.5689 8 10.0166 8H6.0166C5.46432 8 5.0166 8.44772 5.0166 9V11C5.0166 11.5523 4.56889 12 4.0166 12H3.0166V5H13.0166V15C13.0166 18.3137 10.3303 21 7.0166 21H5.0166Z" /></svg>
              </div>
              <p className="text-slate-700 mb-6 relative z-10 italic">"{t.text}"</p>
              <div className="flex items-center gap-4">
                <img src={t.avatar} alt={t.name} className="w-12 h-12 rounded-full object-cover" />
                <div>
                  <h4 className="font-bold text-slate-900">{t.name}</h4>
                  <span className="text-xs text-slate-500 uppercase tracking-wide">{t.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const ContactSection = () => {
  return (
    <section className="py-20 bg-slate-900 text-white">
      <div className="container mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to find your new home?</h2>
            <p className="text-slate-300 text-lg mb-8 leading-relaxed">
              Whether you're looking to buy, sell, or rent, our team of experts is here to guide you every step of the way. Get in touch today for a free consultation.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="bg-indigo-600/20 p-3 rounded-lg">
                  <Phone className="w-6 h-6 text-indigo-400" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Call us anytime</p>
                  <p className="font-medium text-lg">+1 (555) 123-4567</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="bg-indigo-600/20 p-3 rounded-lg">
                  <Mail className="w-6 h-6 text-indigo-400" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Send us an email</p>
                  <p className="font-medium text-lg">hello@estateflow.com</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-2xl text-slate-900">
            <h3 className="text-2xl font-bold mb-6">Request a Callback</h3>
            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">First Name</label>
                  <input type="text" className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all" placeholder="John" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Last Name</label>
                  <input type="text" className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all" placeholder="Doe" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Email Address</label>
                <input type="email" className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all" placeholder="john@example.com" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Phone Number</label>
                <input type="tel" className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all" placeholder="+1 (555) 000-0000" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Message</label>
                <textarea rows={4} className="w-full px-4 py-3 rounded-lg bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all" placeholder="I'm interested in..." />
              </div>
              <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-lg transition-colors shadow-lg">
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="bg-slate-50 pt-20 pb-10 border-t border-slate-200">
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 mb-6">
              <div className="bg-indigo-600 p-1.5 rounded-lg">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-slate-900">
                Estate<span className="text-indigo-500">Flow</span>
              </span>
            </div>
            <p className="text-slate-500 text-sm leading-relaxed mb-6">
              Your trusted partner in finding the perfect property. We combine technology with personalized service to make real estate simple.
            </p>
            <div className="flex gap-4">
              {/* Social Placeholders */}
              <div className="w-8 h-8 bg-slate-200 rounded-full hover:bg-indigo-600 hover:text-white transition-colors cursor-pointer flex items-center justify-center text-slate-500">
                <span className="sr-only">Twitter</span>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/></svg>
              </div>
              <div className="w-8 h-8 bg-slate-200 rounded-full hover:bg-indigo-600 hover:text-white transition-colors cursor-pointer flex items-center justify-center text-slate-500">
                <span className="sr-only">Facebook</span>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/></svg>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="font-bold text-slate-900 mb-6">Company</h4>
            <ul className="space-y-3 text-sm text-slate-600">
              <li><a href="#" className="hover:text-indigo-600">About Us</a></li>
              <li><a href="#" className="hover:text-indigo-600">Careers</a></li>
              <li><a href="#" className="hover:text-indigo-600">Press</a></li>
              <li><a href="#" className="hover:text-indigo-600">Contact</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 mb-6">Properties</h4>
            <ul className="space-y-3 text-sm text-slate-600">
              <li><a href="#" className="hover:text-indigo-600">Buy</a></li>
              <li><a href="#" className="hover:text-indigo-600">Rent</a></li>
              <li><a href="#" className="hover:text-indigo-600">Sell</a></li>
              <li><a href="#" className="hover:text-indigo-600">Agent Finder</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 mb-6">Resources</h4>
            <ul className="space-y-3 text-sm text-slate-600">
              <li><a href="#" className="hover:text-indigo-600">Blog</a></li>
              <li><a href="#" className="hover:text-indigo-600">Guides</a></li>
              <li><a href="#" className="hover:text-indigo-600">Help Center</a></li>
              <li><a href="#" className="hover:text-indigo-600">Privacy Policy</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-slate-200 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-500 text-sm">© 2024 EstateFlow Inc. All rights reserved.</p>
          <div className="flex gap-6 text-sm text-slate-500">
            <a href="#" className="hover:text-slate-900">Terms</a>
            <a href="#" className="hover:text-slate-900">Privacy</a>
            <a href="#" className="hover:text-slate-900">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default function HomePage() {
  
  const [properties, setProperties] = useState<Property[]>([]);
   useEffect(() => {
    const fetchProperties = async () => {
      try {
        const data = await getAllProperties();
        setProperties(data);
        console.log("property",data);
      } catch (error:any) {
        console.error(error.message);
      }
      
    };
     fetchProperties();
  }, []);
  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900">
      <Head>
        <title>EstateFlow | Find Your Dream Home</title>
        <meta name="description" content="Find your dream home with EstateFlow. Browse thousands of listings." />
      </Head>

      <Navbar />
      
      <main>
        <Hero />
        
        <Features />
        
        <section className="py-20 bg-white">
          <div className="container mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
              <div className="max-w-2xl">
                <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Featured Properties</h2>
                <p className="text-slate-600 text-lg">Hand-picked listings curated just for you. Updated daily with the best deals on the market.</p>
              </div>
              <button className="hidden md:flex items-center gap-2 text-indigo-600 font-medium hover:text-indigo-700 transition-colors">
                View All Properties <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {PROPERTIES.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
              <div>
      {/* <h1>All Properties</h1>

      {properties.map((property) => (
        <div key={property.id}>
          <h2>{property.title}</h2>
          <p>{property.price}</p>
        </div>
      ))} */}
      {/* api data calling */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
     {properties.map((property) => (
       <div key={property.id} className="group bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full">
     
      <div className="relative h-64 overflow-hidden">
        <img 
          src={`http://localhost:5000/uploads/${property.image}`}
          alt={property.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {/* {property.tag && (
          <div className="absolute top-4 left-4 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            {property.tag}
          </div>
        )} */}
        <button className="absolute top-4 right-4 p-2 bg-white/90 backdrop-blur-sm rounded-full text-slate-400 hover:text-red-500 transition-colors">
          {/* Heart Icon Placeholder */}
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
        </button>
      </div>
      
      <div className="p-6 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="text-xl font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">{property.title}</h3>
            <div className="flex items-center text-slate-500 text-sm">
              <MapPin className="w-4 h-4 mr-1" />
              {property.location}
            </div>
          </div>
        </div>
        
        <div className="mt-4 flex items-center gap-4 text-sm text-slate-600 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-1.5">
            <Bed className="w-4 h-4 text-indigo-500" />
            {/* <span>{property.beds} Beds</span> */}
          </div>
          <div className="flex items-center gap-1.5">
            <Bath className="w-4 h-4 text-indigo-500" />
            {/* <span>{property.baths} Baths</span> */}
          </div>
          <div className="flex items-center gap-1.5">
            <Maximize className="w-4 h-4 text-indigo-500" />
            {/* <span>{property.sqft} sqft</span> */}
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-slate-400 text-xs block">Price</span>
            <span className="text-xl font-bold text-slate-900">${property.price.toLocaleString()}</span>
            <span className="text-slate-500 text-sm">/mo</span>
          </div>
          <button className="text-indigo-600 font-medium text-sm hover:underline flex items-center">
            Details <ArrowRight className="w-4 h-4 ml-1" />
          </button>
        </div>
      </div>
      
      </div>
      ))}
    </div>
      {/* end the data calling */}
    </div>
            <div className="mt-12 text-center md:hidden">
              <button className="inline-flex items-center gap-2 text-indigo-600 font-medium hover:text-indigo-700 transition-colors">
                View All Properties <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        <Categories />
        
        <Testimonials />
        
        <ContactSection />
      </main>

      <Footer />
    </div>
  );
};