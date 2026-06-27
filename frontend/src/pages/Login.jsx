import { useNavigate } from 'react-router-dom';

export default function Login({ setUserRole }) {
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    // Stub login - we'll implement actual Supabase auth later
    const role = document.getElementById('roleSelect').value;
    localStorage.setItem('userRole', role);
    setUserRole(role);
    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900">
      <div className="bg-slate-800 p-8 rounded-2xl shadow-2xl w-full max-w-md border border-slate-700">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Spinning Mill EMS</h1>
          <p className="text-slate-400">Login to your account</p>
        </div>
        
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Select Role (Dev Mock)</label>
            <select 
              id="roleSelect"
              className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent transition-all"
            >
              <option value="MD">MD / Admin</option>
              <option value="Supervisor">Supervisor</option>
              <option value="Ideal Fitter">Ideal Fitter</option>
              <option value="OE Sider">OE Sider</option>
            </select>
          </div>
          
          <button 
            type="submit"
            className="w-full bg-brand-primary hover:bg-blue-600 text-white font-medium py-3 rounded-lg transition-colors shadow-lg shadow-brand-primary/30"
          >
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}
