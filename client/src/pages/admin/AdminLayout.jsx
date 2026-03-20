import { Outlet, Link, useLocation } from 'react-router-dom';

const AdminLayout = () => {
  const location = useLocation();

  const isActive = (path) => location.pathname === `/admin${path}` ? "bg-gold-500/20 text-gold-400 font-bold border-r-2 border-gold-500" : "hover:bg-white/5";

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-64px)] bg-base-100">
      
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-base-200 border-r border-white/10 flex-shrink-0">
        <div className="p-4 border-b border-white/10">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gold-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Admin Control
          </h2>
        </div>
        <ul className="menu menu-vertical w-full p-2 gap-1 my-2">
          <li><Link to="/admin" className={`rounded ${isActive('')}`}>Analytics Dashboard</Link></li>
          <li><Link to="/admin/users" className={`rounded ${isActive('/users')}`}>Manage Users & Scores</Link></li>
          <li><Link to="/admin/draws" className={`rounded ${isActive('/draws')}`}>Draw Engine</Link></li>
          <li><Link to="/admin/winners" className={`rounded ${isActive('/winners')}`}>Winner Verification</Link></li>
          <li><Link to="/admin/charities" className={`rounded ${isActive('/charities')}`}>Manage Charities</Link></li>
        </ul>
      </aside>

      {/* Main Content Area */}
      <main className="flex-grow p-4 md:p-8 overflow-y-auto">
        <Outlet />
      </main>

    </div>
  );
};

export default AdminLayout;
