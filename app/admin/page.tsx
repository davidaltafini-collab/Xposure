import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { isAdmin } from '@/lib/auth';
import AdminDashboardClient from '@/components/AdminDashboardClient';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  console.log("--- 1. Începem încărcarea Dashboard ---");

  // 1. Verificăm Auth
  const adminStatus = await isAdmin();
  console.log("--- 2. Status Admin:", adminStatus);

  if (!adminStatus) {
    console.log("--- Redirecting to Login ---");
    redirect('/admin/login');
  }

  // 2. Încercăm să luăm datele
  console.log("--- 3. Încercăm conexiunea la Prisma (Database)... ---");
  
  try {
    const events = await prisma.event.findMany({
      orderBy: { date: 'desc' },
    });
    console.log(`--- 4. Prisma a răspuns! S-au găsit ${events.length} evenimente ---`);

    const totalTicketsSold = events.reduce((sum, event) => sum + event.soldCount, 0);
    const totalCapacity = events.reduce((sum, event) => sum + event.capacity, 0);
    const upcomingEvents = events.filter(event => new Date(event.date) >= new Date()).length;

    const stats = {
      totalEvents: events.length,
      upcomingEvents,
      totalTicketsSold,
      totalCapacity,
    };

    // Serializare date
    console.log("--- 5. Serializăm datele... ---");
    const serializedEvents = events.map((event) => ({
      ...event,
      date: event.date.toISOString(),
      createdAt: event.createdAt.toISOString(),
      updatedAt: event.updatedAt.toISOString(),
    }));

    console.log("--- 6. Returnăm JSX (Pagina gata) ---");
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
        <div className="container mx-auto px-4 py-8 md:py-12">
          {/* Header */}
          <div className="mb-8 md:mb-12 flex items-center justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                Admin Dashboard
              </h1>
              <p className="text-gray-400">DEBUG MODE ACTIVE</p>
            </div>
            <div className="text-white">Logat ca Admin</div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8 md:mb-12">
            <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <p className="text-3xl font-bold text-white mb-1">{stats.totalEvents}</p>
              <p className="text-sm text-gray-400">Total Evenimente</p>
            </div>
             <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <p className="text-3xl font-bold text-white mb-1">{stats.upcomingEvents}</p>
              <p className="text-sm text-gray-400">Viitoare</p>
            </div>
            <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <p className="text-3xl font-bold text-white mb-1">{stats.totalTicketsSold}</p>
              <p className="text-sm text-gray-400">Vândute</p>
            </div>
            <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
              <p className="text-3xl font-bold text-white mb-1">{stats.totalCapacity}</p>
              <p className="text-sm text-gray-400">Capacitate Totală</p>
            </div>
          </div>

          <AdminDashboardClient events={serializedEvents} />
        </div>
      </div>
    );

  } catch (error) {
    console.error("--- EROARE FATALĂ PRISMA ---", error);
    return (
      <div className="min-h-screen flex items-center justify-center text-red-500 font-bold text-xl">
        Eroare la conectarea cu baza de date. Verifică terminalul.
      </div>
    );
  }
}