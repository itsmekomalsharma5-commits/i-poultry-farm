import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Phone, Mail, MapPin, MessageCircle, Clock } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { buildWhatsAppUrl } from '../../utils/whatsapp';

export const Footer: React.FC = () => {
  const { settings } = useSettings();

  return (
    <footer className="bg-stone-900 text-stone-300 border-t border-stone-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-800 flex items-center justify-center text-amber-300">
                <Sprout className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-white">{settings.farmName}</h3>
                <p className="text-xs text-emerald-400">{settings.tagline}</p>
              </div>
            </div>
            <p className="text-sm text-stone-400 leading-relaxed">
              Biosecure, farm-direct chicks, healthy broilers & desi birds, daily fresh eggs, and
              scientifically balanced poultry feed for farmers and households.
            </p>
            <a
              href={buildWhatsAppUrl(
                settings.whatsappNumber,
                `Hello ${settings.farmName}, I would like to enquire about your poultry products.`
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-sm font-medium transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp
            </a>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-display font-semibold text-white mb-4">Product Categories</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/chicks" className="hover:text-amber-300 transition-colors">Day-Old & Heritage Chicks</Link></li>
              <li><Link to="/chicken" className="hover:text-amber-300 transition-colors">Live & Country Chickens</Link></li>
              <li><Link to="/eggs" className="hover:text-amber-300 transition-colors">Farm Fresh & Brown Eggs</Link></li>
              <li><Link to="/poultry-feed" className="hover:text-amber-300 transition-colors">Starter, Grower & Layer Feed</Link></li>
              <li><Link to="/advance-booking" className="hover:text-amber-300 transition-colors">Advance Batch Booking</Link></li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-semibold text-white mb-4">Customer & Farm</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/shop" className="hover:text-amber-300 transition-colors">Browse & Compare Products</Link></li>
              <li><Link to="/dashboard" className="hover:text-amber-300 transition-colors">Customer Account</Link></li>
              <li><Link to="/my-orders" className="hover:text-amber-300 transition-colors">Track My Orders</Link></li>
              <li><Link to="/my-bookings" className="hover:text-amber-300 transition-colors">Track Advance Bookings</Link></li>
              <li><Link to="/about" className="hover:text-amber-300 transition-colors">About Our Farm & Quality</Link></li>
              <li><Link to="/contact" className="hover:text-amber-300 transition-colors">Contact & Farm Location</Link></li>
              <li><Link to="/admin/login" className="text-amber-300/90 hover:text-amber-200 transition-colors">Admin Dashboard Login</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3 text-sm">
            <h4 className="font-display font-semibold text-white mb-4">Farm Contact</h4>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span className="text-stone-400">{settings.address}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{settings.phone}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{settings.email}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-stone-400">{settings.businessHours}</span>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} {settings.farmName}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            {settings.socialLinks?.facebook && (
              <a href={settings.socialLinks.facebook} target="_blank" rel="noreferrer" className="hover:text-white">
                Facebook
              </a>
            )}
            {settings.socialLinks?.instagram && (
              <a href={settings.socialLinks.instagram} target="_blank" rel="noreferrer" className="hover:text-white">
                Instagram
              </a>
            )}
            {settings.socialLinks?.youtube && (
              <a href={settings.socialLinks.youtube} target="_blank" rel="noreferrer" className="hover:text-white">
                YouTube
              </a>
            )}
            <span>Farm-Direct Quality Guarantee</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

