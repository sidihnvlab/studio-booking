import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Euro, User, Mail, Phone, Lock, LogOut, Edit2, Trash2, Plus } from 'lucide-react';

// ===== CONFIG =====
const SUPABASE_URL = 'https://yinpcjgunxmcwerlwcun.supabase.co';
const SUPABASE_KEY = 'sb_publishable_J2UoEO7hXL7iB17MAmx6EQ_SorC7ccs';
const PAYPAL_LINK = 'paypal.me/noctisvoxlab';
const DEFAULT_VIP_PASSWORD = 'Noctis2025';

// Simple Supabase client (lightweight)
class SupabaseClient {
  constructor(url, key) {
    this.url = url;
    this.key = key;
  }

  async fetch(endpoint, options = {}) {
    const response = await fetch(`${this.url}/rest/v1${endpoint}`, {
      ...options,
      headers: {
        'apikey': this.key,
        'Content-Type': 'application/json',
        ...options.headers
      }
    });
    return response.json();
  }

  async getBookings() {
    return this.fetch('/bookings?order=created_at.desc');
  }

  async createBooking(data) {
    return this.fetch('/bookings', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async updateBooking(id, data) {
    return this.fetch(`/bookings?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  }

  async deleteBooking(id) {
    return this.fetch(`/bookings?id=eq.${id}`, {
      method: 'DELETE'
    });
  }

  async getAdminSettings() {
    return this.fetch('/admin_settings?limit=1');
  }

  async updateAdminSettings(data) {
    // Get the first record and update it
    const settings = await this.getAdminSettings();
    if (settings && settings.length > 0) {
      return this.fetch(`/admin_settings?id=eq.${settings[0].id}`, {
        method: 'PATCH',
        body: JSON.stringify(data)
      });
    } else {
      return this.fetch('/admin_settings', {
        method: 'POST',
        body: JSON.stringify(data)
      });
    }
  }
}

const supabase = new SupabaseClient(SUPABASE_URL, SUPABASE_KEY);

// ===== MAIN APP =====
export default function StudioBookingApp() {
  const [isVipMode, setIsVipMode] = useState(false);
  const [vipPassword, setVipPassword] = useState('');
  const [page, setPage] = useState('booking'); // 'booking' or 'dashboard'
  const [vipPasswordFromDB, setVipPasswordFromDB] = useState(DEFAULT_VIP_PASSWORD);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVipPassword();
  }, []);

  const loadVipPassword = async () => {
    try {
      const settings = await supabase.getAdminSettings();
      if (settings && settings.length > 0 && settings[0].vip_password) {
        setVipPasswordFromDB(settings[0].vip_password);
      }
    } catch (error) {
      console.error('Error loading VIP password:', error);
    }
    setLoading(false);
  };

  const handleVipLogin = () => {
    if (vipPassword === vipPasswordFromDB) {
      setIsVipMode(true);
      setPage('dashboard');
      setVipPassword('');
    } else {
      alert('Mot de passe incorrect');
      setVipPassword('');
    }
  };

  const handleVipLogout = () => {
    setIsVipMode(false);
    setPage('booking');
    setVipPassword('');
  };

  return (
    <div style={{ backgroundColor: '#0a0805', minHeight: '100vh', color: '#d4a574' }}>
      {/* Header */}
      <div style={{ borderBottom: '1px solid #4a4038' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px 24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: 'bold', margin: '0', color: '#d4a574' }}>
                NOCTIS VOX LAB
              </h1>
              <p style={{ fontSize: '12px', margin: '8px 0 0 0', color: '#9b8b7e' }}>
                Studio d'enregistrement • Remouille (44)
              </p>
            </div>
            {isVipMode && (
              <button
                onClick={handleVipLogout}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 16px',
                  backgroundColor: '#1a1410',
                  border: '1px solid #4a4038',
                  color: '#d4a574',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500'
                }}
              >
                <LogOut size={16} />
                Déconnexion
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>
        {!isVipMode ? (
          <>
            {page === 'booking' ? (
              <BookingPage />
            ) : null}

            {/* VIP Access Button */}
            <div style={{ marginTop: '60px', textAlign: 'center' }}>
              <button
                onClick={() => setPage(page === 'booking' ? 'vip' : 'booking')}
                style={{
                  padding: '8px 16px',
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#9b8b7e',
                  cursor: 'pointer',
                  fontSize: '12px',
                  textDecoration: 'underline'
                }}
              >
                {page === 'vip' ? '← Retour' : 'Accès VIP'}
              </button>
            </div>

            {page === 'vip' && (
              <div style={{ maxWidth: '400px', margin: '40px auto' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '24px', color: '#d4a574' }}>
                  Connexion VIP
                </h2>
                <input
                  type="password"
                  value={vipPassword}
                  onChange={(e) => setVipPassword(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleVipLogin()}
                  placeholder="Mot de passe"
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#1a1410',
                    border: '1px solid #4a4038',
                    color: '#d4a574',
                    borderRadius: '6px',
                    marginBottom: '16px',
                    boxSizing: 'border-box'
                  }}
                />
                <button
                  onClick={handleVipLogin}
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#d4a574',
                    color: '#0a0805',
                    border: 'none',
                    borderRadius: '6px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Connexion
                </button>
              </div>
            )}
          </>
        ) : (
          <DashboardPage />
        )}
      </div>

      {/* Footer */}
      <div style={{ borderTop: '1px solid #4a4038', marginTop: '60px', padding: '24px', textAlign: 'center', fontSize: '12px', color: '#9b8b7e' }}>
        <p>Noctis Vox Lab • SASU • APE 59.20Z</p>
      </div>
    </div>
  );
}

// ===== BOOKING PAGE =====
function BookingPage() {
  const [selectedDate, setSelectedDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [duration, setDuration] = useState(2);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
    setStartTime('');
  };

  const getAvailableHours = () => {
    if (!selectedDate) return [];
    const date = new Date(selectedDate);
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    if (isWeekend) {
      return Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
    } else {
      return Array.from({ length: 5 }, (_, i) => String(20 + i).padStart(2, '0'));
    }
  };

  const getStudioHours = () => {
    if (!selectedDate) return '';
    const date = new Date(selectedDate);
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const days = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    
    const dayName = days[dayOfWeek];
    return isWeekend ? `${dayName} • 24h/24h` : `${dayName} • 20h-minuit`;
  };

  const calculatePrice = () => {
    const hourlyRate = 25;
    if (duration < 5) {
      return duration * hourlyRate;
    } else {
      return duration * hourlyRate - 15;
    }
  };

  const isNightSurcharge = () => {
    if (!selectedDate) return false;
    const date = new Date(selectedDate);
    const dayOfWeek = date.getDay();
    const hour = parseInt(startTime.split(':')[0]);
    
    if (dayOfWeek === 0) {
      return hour >= 21 || hour < 8;
    } else if (dayOfWeek === 6) {
      return hour >= 21 || hour < 8;
    } else if (dayOfWeek === 5) {
      return hour >= 21;
    }
    return false;
  };

  const getEndTime = () => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const endHours = (hours + duration) % 24;
    return `${String(endHours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  };

  const basePrice = calculatePrice();
  const surcharged = isNightSurcharge();
  const finalPrice = surcharged ? Math.round(basePrice * 1.2 * 100) / 100 : basePrice;
  const deposit = Math.round(finalPrice * 0.3 * 100) / 100;

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const booking = {
        client_name: clientName,
        client_email: clientEmail,
        client_phone: clientPhone,
        date: selectedDate,
        start_time: startTime,
        duration: duration,
        price: finalPrice,
        deposit: deposit,
        status: 'pending',
        created_at: new Date().toISOString()
      };

      const result = await supabase.createBooking(booking);
      
      if (result.error) {
        console.error('Booking error:', result.error);
        alert('Erreur lors de la réservation. Veuillez réessayer.');
      } else {
        setSuccess(true);
        // Reset form
        setTimeout(() => {
          setSelectedDate('');
          setStartTime('');
          setDuration(2);
          setClientName('');
          setClientEmail('');
          setClientPhone('');
          setStep(1);
          setSuccess(false);
        }, 3000);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Erreur de connexion. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
        <h2 style={{ fontSize: '28px', marginBottom: '24px', color: '#d4a574' }}>
          ✓ Réservation confirmée!
        </h2>
        <p style={{ color: '#9b8b7e', marginBottom: '24px' }}>
          Un email de confirmation a été envoyé à <strong>{clientEmail}</strong>
        </p>
        <p style={{ color: '#9b8b7e' }}>
          Acompte à payer: <strong style={{ color: '#d4a574', fontSize: '20px' }}>{deposit}€</strong>
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '32px', color: '#d4a574' }}>
        Réserver une session
      </h2>

      {step === 1 ? (
        <div style={{ display: 'grid', gap: '24px' }}>
          {/* Date */}
          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: '#d4a574', fontWeight: '600' }}>
              <Calendar size={20} />
              Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={handleDateChange}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#1a1410',
                border: '1px solid #4a4038',
                color: '#d4a574',
                borderRadius: '6px',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {/* Time */}
          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: '#d4a574', fontWeight: '600' }}>
              <Clock size={20} />
              Heure de début
            </label>
            {selectedDate && (
              <p style={{ fontSize: '12px', color: '#9b8b7e', marginBottom: '8px' }}>
                Créneaux disponibles • {getStudioHours()}
              </p>
            )}
            <select
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              disabled={!selectedDate}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#1a1410',
                border: '1px solid #4a4038',
                color: '#d4a574',
                borderRadius: '6px',
                opacity: selectedDate ? 1 : 0.5,
                boxSizing: 'border-box'
              }}
            >
              <option value="">Sélectionnez une heure</option>
              {getAvailableHours().map((hour) => (
                <option key={hour} value={`${hour}:00`}>
                  {hour}:00
                </option>
              ))}
            </select>
          </div>

          {/* Duration */}
          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: '#d4a574', fontWeight: '600' }}>
              <Clock size={20} />
              Durée (minimum 2h)
            </label>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {[2, 3, 4, 5, 6, 7, 8].map((h) => (
                <button
                  key={h}
                  onClick={() => setDuration(h)}
                  style={{
                    padding: '10px 16px',
                    backgroundColor: duration === h ? '#d4a574' : '#1a1410',
                    color: duration === h ? '#0a0805' : '#d4a574',
                    border: `1px solid ${duration === h ? '#d4a574' : '#4a4038'}`,
                    borderRadius: '6px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  {h}h
                </button>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div style={{ padding: '20px', backgroundColor: '#1a1410', border: '1px solid #4a4038', borderRadius: '6px' }}>
            <h3 style={{ margin: '0 0 16px 0', color: '#d4a574', fontWeight: '600' }}>
              Récapitulatif
            </h3>
            <div style={{ display: 'grid', gap: '12px', fontSize: '14px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#9b8b7e' }}>Horaire:</span>
                <span style={{ color: '#d4a574' }}>
                  {selectedDate ? new Date(selectedDate).toLocaleDateString('fr-FR') : '-'} • {startTime || '-'} - {startTime ? getEndTime() : '-'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#9b8b7e' }}>Durée:</span>
                <span style={{ color: '#d4a574' }}>{duration}h</span>
              </div>
              {surcharged && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#d4a574' }}>Majoration nuit (weekend):</span>
                  <span style={{ color: '#d4a574' }}>+20%</span>
                </div>
              )}
            </div>
            <div style={{ borderTop: '1px solid #4a4038', paddingTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#9b8b7e' }}>Tarif session:</span>
                <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#d4a574' }}>
                  {finalPrice}€
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#9b8b7e' }}>Acompte (30%):</span>
                <span style={{ fontSize: '18px', fontWeight: '600', color: '#d4a574' }}>
                  {deposit}€
                </span>
              </div>
            </div>
          </div>

          {/* Next Button */}
          <button
            onClick={() => setStep(2)}
            disabled={!selectedDate || !startTime}
            style={{
              padding: '12px',
              backgroundColor: selectedDate && startTime ? '#d4a574' : '#4a4038',
              color: '#0a0805',
              border: 'none',
              borderRadius: '6px',
              fontWeight: '600',
              cursor: selectedDate && startTime ? 'pointer' : 'not-allowed',
              fontSize: '16px'
            }}
          >
            Continuer →
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '24px' }}>
          {/* Client Info */}
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', color: '#d4a574' }}>
              Vos informations
            </h3>

            <div style={{ display: 'grid', gap: '16px' }}>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: '#d4a574', fontWeight: '600', fontSize: '14px' }}>
                  <User size={16} />
                  Nom
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Votre nom"
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#1a1410',
                    border: '1px solid #4a4038',
                    color: '#d4a574',
                    borderRadius: '6px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: '#d4a574', fontWeight: '600', fontSize: '14px' }}>
                  <Mail size={16} />
                  Email
                </label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="votre.email@exemple.com"
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#1a1410',
                    border: '1px solid #4a4038',
                    color: '#d4a574',
                    borderRadius: '6px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: '#d4a574', fontWeight: '600', fontSize: '14px' }}>
                  <Phone size={16} />
                  Téléphone
                </label>
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="06 XX XX XX XX"
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#1a1410',
                    border: '1px solid #4a4038',
                    color: '#d4a574',
                    borderRadius: '6px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>
          </div>

          {/* Final Summary */}
          <div style={{ padding: '20px', backgroundColor: '#1a1410', border: '1px solid #4a4038', borderRadius: '6px' }}>
            <h3 style={{ margin: '0 0 16px 0', color: '#d4a574', fontWeight: '600' }}>
              Résumé final
            </h3>
            <div style={{ display: 'grid', gap: '12px', fontSize: '14px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#9b8b7e' }}>Client:</span>
                <span style={{ color: '#d4a574' }}>{clientName || '-'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#9b8b7e' }}>Horaire:</span>
                <span style={{ color: '#d4a574' }}>
                  {new Date(selectedDate).toLocaleDateString('fr-FR')} • {startTime} - {getEndTime()}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#9b8b7e' }}>Durée:</span>
                <span style={{ color: '#d4a574' }}>{duration}h</span>
              </div>
            </div>
            <div style={{ borderTop: '1px solid #4a4038', paddingTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: '600', color: '#d4a574' }}>À payer maintenant (30%):</span>
                <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#d4a574' }}>
                  {deposit}€
                </span>
              </div>
            </div>
          </div>

          {/* PayPal Link */}
          <div style={{ padding: '20px', backgroundColor: '#1a1410', border: '1px solid #4a4038', borderRadius: '6px', textAlign: 'center' }}>
            <h3 style={{ margin: '0 0 16px 0', color: '#d4a574', fontWeight: '600' }}>
              Paiement de l'acompte
            </h3>
            <p style={{ color: '#9b8b7e', marginBottom: '16px', fontSize: '14px' }}>
              Cliquez ci-dessous pour payer l'acompte de <strong style={{ color: '#d4a574' }}>{deposit}€</strong> via PayPal
            </p>
            <a
              href={`${PAYPAL_LINK}?amount=${deposit}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-block',
                padding: '12px 24px',
                backgroundColor: '#d4a574',
                color: '#0a0805',
                textDecoration: 'none',
                borderRadius: '6px',
                fontWeight: '600',
                cursor: 'pointer',
                marginBottom: '12px'
              }}
            >
              Payer {deposit}€ sur PayPal →
            </a>
            <p style={{ fontSize: '12px', color: '#9b8b7e', margin: '12px 0 0 0' }}>
              Ou copie ce lien: <br/>
              <code style={{ backgroundColor: '#0a0805', padding: '8px', borderRadius: '4px', display: 'block', marginTop: '8px', wordBreak: 'break-all' }}>
                {PAYPAL_LINK}?amount={deposit}
              </code>
            </p>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <button
              onClick={() => setStep(1)}
              style={{
                padding: '12px',
                backgroundColor: '#1a1410',
                color: '#d4a574',
                border: '1px solid #4a4038',
                borderRadius: '6px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              ← Retour
            </button>
            <button
              onClick={handleSubmit}
              disabled={!clientName || !clientEmail || !clientPhone || loading}
              style={{
                padding: '12px',
                backgroundColor: clientName && clientEmail && clientPhone && !loading ? '#d4a574' : '#4a4038',
                color: '#0a0805',
                border: 'none',
                borderRadius: '6px',
                fontWeight: '600',
                cursor: clientName && clientEmail && clientPhone && !loading ? 'pointer' : 'not-allowed'
              }}
            >
              {loading ? 'Traitement...' : 'Confirmer la réservation'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ===== DASHBOARD PAGE =====
function DashboardPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [basePrice, setBasePrice] = useState(25);
  const [nightSurcharge, setNightSurcharge] = useState(20);
  const [newVipPassword, setNewVipPassword] = useState('');
  const [passwordUpdating, setPasswordUpdating] = useState(false);

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const result = await supabase.getBookings();
      if (Array.isArray(result)) {
        setBookings(result);
      }
    } catch (error) {
      console.error('Error loading bookings:', error);
    }
    setLoading(false);
  };

  const handleDeleteBooking = async (id) => {
    if (window.confirm('Êtes-vous sûr?')) {
      await supabase.deleteBooking(id);
      await loadBookings();
    }
  };

  const handleUpdateStatus = async (id, status) => {
    await supabase.updateBooking(id, { status });
    await loadBookings();
  };

  const handleChangePassword = async () => {
    if (!newVipPassword) {
      alert('Entrez un nouveau mot de passe');
      return;
    }
    if (newVipPassword.length < 6) {
      alert('Le mot de passe doit faire au moins 6 caractères');
      return;
    }
    
    setPasswordUpdating(true);
    try {
      await supabase.updateAdminSettings({ vip_password: newVipPassword });
      alert('Mot de passe changé avec succès! ✅');
      setNewVipPassword('');
    } catch (error) {
      console.error('Error updating password:', error);
      alert('Erreur lors du changement de mot de passe');
    }
    setPasswordUpdating(false);
  };

  return (
    <div>
      <h2 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '32px', color: '#d4a574' }}>
        Dashboard Studio
      </h2>

      {/* Settings */}
      <div style={{ marginBottom: '40px' }}>
        {/* Security Settings */}
        <div style={{ marginBottom: '20px', padding: '20px', backgroundColor: '#1a1410', border: '1px solid #4a4038', borderRadius: '6px' }}>
          <h3 style={{ marginTop: '0', color: '#d4a574', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
            🔐 Sécurité - Mot de passe VIP
          </h3>
          <div style={{ display: 'grid', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#9b8b7e' }}>
                Nouveau mot de passe
              </label>
              <input
                type="password"
                value={newVipPassword}
                onChange={(e) => setNewVipPassword(e.target.value)}
                placeholder="Minimum 6 caractères"
                style={{
                  width: '100%',
                  padding: '8px',
                  backgroundColor: '#0a0805',
                  border: '1px solid #4a4038',
                  color: '#d4a574',
                  borderRadius: '4px',
                  boxSizing: 'border-box'
                }}
              />
            </div>
            <button
              onClick={handleChangePassword}
              disabled={passwordUpdating || !newVipPassword}
              style={{
                padding: '8px 16px',
                backgroundColor: newVipPassword && !passwordUpdating ? '#d4a574' : '#4a4038',
                color: '#0a0805',
                border: 'none',
                borderRadius: '4px',
                fontWeight: '600',
                cursor: newVipPassword && !passwordUpdating ? 'pointer' : 'not-allowed'
              }}
            >
              {passwordUpdating ? 'Mise à jour...' : 'Changer le mot de passe'}
            </button>
          </div>
        </div>

        {/* Pricing Settings */}
        <div style={{ padding: '20px', backgroundColor: '#1a1410', border: '1px solid #4a4038', borderRadius: '6px' }}>
          <h3 style={{ marginTop: '0', color: '#d4a574', fontWeight: '600' }}>
            💰 Paramètres tarifs
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#9b8b7e' }}>
                Tarif horaire (€/h)
              </label>
              <input
                type="number"
                value={basePrice}
                onChange={(e) => setBasePrice(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '8px',
                  backgroundColor: '#0a0805',
                  border: '1px solid #4a4038',
                  color: '#d4a574',
                  borderRadius: '4px',
                  boxSizing: 'border-box'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#9b8b7e' }}>
                Majoration nuit (%)
              </label>
              <input
                type="number"
                value={nightSurcharge}
                onChange={(e) => setNightSurcharge(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '8px',
                  backgroundColor: '#0a0805',
                  border: '1px solid #4a4038',
                  color: '#d4a574',
                  borderRadius: '4px',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bookings */}
      <div>
        <h3 style={{ marginTop: '0', marginBottom: '16px', color: '#d4a574', fontWeight: '600' }}>
          Réservations ({bookings.length})
        </h3>

        {loading ? (
          <p style={{ color: '#9b8b7e' }}>Chargement...</p>
        ) : bookings.length === 0 ? (
          <p style={{ color: '#9b8b7e' }}>Aucune réservation pour le moment</p>
        ) : (
          <div style={{ display: 'grid', gap: '16px' }}>
            {bookings.map((booking) => (
              <div
                key={booking.id}
                style={{
                  padding: '16px',
                  backgroundColor: '#1a1410',
                  border: `1px solid ${booking.status === 'confirmed' ? '#d4a574' : '#4a4038'}`,
                  borderRadius: '6px'
                }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '16px', alignItems: 'start', marginBottom: '12px' }}>
                  <div>
                    <h4 style={{ margin: '0 0 8px 0', color: '#d4a574', fontWeight: '600' }}>
                      {booking.client_name}
                    </h4>
                    <div style={{ fontSize: '14px', color: '#9b8b7e', display: 'grid', gap: '4px' }}>
                      <div>📅 {new Date(booking.date).toLocaleDateString('fr-FR')} • {booking.start_time}</div>
                      <div>⏱️ {booking.duration}h</div>
                      <div>💰 {booking.price}€ (Acompte: {booking.deposit}€)</div>
                      <div>📧 {booking.client_email}</div>
                      <div>📱 {booking.client_phone}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexDirection: 'column' }}>
                    <select
                      value={booking.status || 'pending'}
                      onChange={(e) => handleUpdateStatus(booking.id, e.target.value)}
                      style={{
                        padding: '6px 10px',
                        backgroundColor: '#0a0805',
                        border: '1px solid #4a4038',
                        color: '#d4a574',
                        borderRadius: '4px',
                        fontSize: '12px'
                      }}
                    >
                      <option value="pending">En attente</option>
                      <option value="confirmed">Confirmée</option>
                      <option value="cancelled">Annulée</option>
                    </select>
                    <button
                      onClick={() => handleDeleteBooking(booking.id)}
                      style={{
                        padding: '6px 10px',
                        backgroundColor: 'transparent',
                        border: '1px solid #4a4038',
                        color: '#d4a574',
                        borderRadius: '4px',
                        fontSize: '12px',
                        cursor: 'pointer'
                      }}
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}