'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface Event {
  id: string;
  title: string;
  slug: string;
  date: Date;
  imagePath: string;
  capacity: number;
  soldCount: number;
  price: string;
  locationName: string;
  stripePaymentLink: string;
  published: boolean;
}

interface AdminDashboardClientProps {
  events: Event[];
}

export default function AdminDashboardClient({ events }: AdminDashboardClientProps) {
  const [activeTab, setActiveTab] = useState<'scanner' | 'events'>('scanner');
  const [ticketCode, setTicketCode] = useState('');
  const [scanResult, setScanResult] = useState<{
    success: boolean;
    message: string;
    ticket?: any;
  } | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketCode.trim()) return;

    setIsScanning(true);
    setScanResult(null);

    try {
      const response = await fetch('/api/admin/validate-ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: ticketCode }),
      });

      const data = await response.json();

      if (response.ok) {
        setScanResult({
          success: true,
          message: 'Bilet valid! Intrare permisă.',
          ticket: data.ticket,
        });
        setTicketCode('');
      } else {
        setScanResult({
          success: false,
          message: data.error || 'Bilet invalid',
        });
      }
    } catch (error) {
      setScanResult({
        success: false,
        message: 'Eroare la verificarea biletului',
      });
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="w-full space-y-6 md:space-y-8">
      {/* Tab Navigation */}
      <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-2 border border-white/10 flex flex-wrap gap-2">
        <button
          onClick={() => setActiveTab('scanner')}
          className={`flex-1 sm:flex-none px-4 sm:px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
            activeTab === 'scanner'
              ? 'bg-gradient-to-r from-cyan-500 to-yellow-500 text-gray-900 shadow-lg shadow-cyan-500/30'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <span className="flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
            </svg>
            Scanner Bilete
          </span>
        </button>
        <button
          onClick={() => setActiveTab('events')}
          className={`flex-1 sm:flex-none px-4 sm:px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
            activeTab === 'events'
              ? 'bg-gradient-to-r from-cyan-500 to-yellow-500 text-gray-900 shadow-lg shadow-cyan-500/30'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <span className="flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Evenimente
          </span>
        </button>
      </div>

      {/* Scanner Tab */}
      {activeTab === 'scanner' && (
        <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 md:p-8 border border-white/10">
          <h2 className="text-2xl font-bold text-white mb-6">Scanare și Validare Bilete</h2>

          <form onSubmit={handleScan} className="max-w-2xl mx-auto space-y-6">
            {/* Scanner Input */}
            <div>
              <label htmlFor="ticketCode" className="block text-sm font-medium text-gray-300 mb-3">
                Cod Bilet / QR Code
              </label>
              <div className="flex gap-3">
                <input
                  id="ticketCode"
                  type="text"
                  value={ticketCode}
                  onChange={(e) => setTicketCode(e.target.value)}
                  placeholder="Scanează sau introdu codul biletului"
                  className="flex-1 px-6 py-4 rounded-xl bg-white/5 border border-white/10 text-white text-lg placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                  disabled={isScanning}
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={isScanning || !ticketCode.trim()}
                  className="px-8 py-4 rounded-xl font-medium bg-gradient-to-r from-cyan-500 to-yellow-500 text-gray-900 hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isScanning ? (
                    <svg className="animate-spin h-6 w-6" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                  ) : (
                    'Validează'
                  )}
                </button>
              </div>
            </div>

            {/* Scan Result */}
            {scanResult && (
              <div
                className={`p-6 rounded-xl border-2 ${
                  scanResult.success
                    ? 'bg-green-500/10 border-green-500/50 text-green-400'
                    : 'bg-red-500/10 border-red-500/50 text-red-400'
                }`}
              >
                <div className="flex items-start gap-4">
                  {scanResult.success ? (
                    <svg className="w-8 h-8 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ) : (
                    <svg className="w-8 h-8 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                  <div className="flex-1">
                    <p className="text-lg font-bold mb-2">{scanResult.message}</p>
                    {scanResult.ticket && (
                      <div className="space-y-1 text-sm">
                        <p><strong>Eveniment:</strong> {scanResult.ticket.eventTitle}</p>
                        <p><strong>Nume:</strong> {scanResult.ticket.name}</p>
                        <p><strong>Email:</strong> {scanResult.ticket.email}</p>
                        <p><strong>Cantitate:</strong> {scanResult.ticket.quantity} bilet(e)</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Instructions */}
            <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-xl p-4">
              <p className="text-sm text-gray-400 flex items-start gap-2">
                <svg className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>
                  Scanează codul QR de pe biletul participantului sau introdu manual codul pentru validare.
                  Biletele pot fi scanate o singură dată pentru fiecare eveniment.
                </span>
              </p>
            </div>
          </form>
        </div>
      )}

      {/* Events Tab */}
      {activeTab === 'events' && (
        <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 md:p-8 border border-white/10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-2xl font-bold text-white">Lista Evenimente</h2>
            <Link
              href="/admin/create-event"
              className="w-full sm:w-auto px-6 py-3 rounded-xl font-medium bg-gradient-to-r from-cyan-500 to-yellow-500 text-gray-900 hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 text-center"
            >
              + Eveniment Nou
            </Link>
          </div>

          <div className="space-y-4">
            {events.map((event) => {
              const isSoldOut = event.soldCount >= event.capacity;
              const availableTickets = event.capacity - event.soldCount;
              const occupancyRate = (event.soldCount / event.capacity) * 100;

              return (
                <div
                  key={event.id}
                  className="bg-white/5 rounded-xl p-4 md:p-6 border border-white/10 hover:border-cyan-500/30 transition-all duration-300"
                >
                  <div className="flex flex-col md:flex-row gap-4">
                    {/* Image */}
                    <div className="relative w-full md:w-32 h-32 rounded-lg overflow-hidden flex-shrink-0">
                      <Image
                        src={event.imagePath}
                        alt={event.title}
                        fill
                        className="object-cover"
                        sizes="128px"
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-lg font-bold text-white truncate">
                              {event.title}
                            </h3>
                            <span className={`flex-shrink-0 px-2 py-1 rounded-md text-xs font-medium ${
                              event.published
                                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                            }`}>
                              {event.published ? 'Publicat' : 'Draft'}
                            </span>
                          </div>
                          <p className="text-sm text-gray-400">
                            {new Date(event.date).toLocaleDateString('ro-RO', {
                              weekday: 'long',
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })} • {event.locationName}
                          </p>
                        </div>
                        <span className="text-lg font-bold gradient-text flex-shrink-0">
                          {event.price}
                        </span>
                      </div>

                      {/* Progress */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-400">
                            {event.soldCount} / {event.capacity} bilete
                          </span>
                          <span className={`font-semibold ${
                            isSoldOut ? 'text-red-400' : 'text-cyan-400'
                          }`}>
                            {occupancyRate.toFixed(0)}%
                          </span>
                        </div>
                        <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${
                              isSoldOut
                                ? 'bg-red-500'
                                : occupancyRate > 80
                                ? 'bg-orange-500'
                                : 'bg-gradient-to-r from-cyan-500 to-yellow-500'
                            }`}
                            style={{ width: `${occupancyRate}%` }}
                          />
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 mt-4">
                        <Link
                          href={`/event/${event.slug}`}
                          className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyan-500/30 transition-all duration-300"
                        >
                          Vezi detalii
                        </Link>
                        <Link
                          href={`/admin/events/${event.id}`}
                          className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyan-500/30 transition-all duration-300"
                        >
                          Editează
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
