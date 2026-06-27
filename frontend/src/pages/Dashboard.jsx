export default function Dashboard({ userRole }) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500">Welcome back, your role is: <span className="font-medium text-brand-primary">{userRole}</span></p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-slate-500 text-sm font-medium">Total Employees</h3>
          <p className="text-3xl font-bold text-slate-900 mt-2">124</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-slate-500 text-sm font-medium">Present Today</h3>
          <p className="text-3xl font-bold text-brand-secondary mt-2">118</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-slate-500 text-sm font-medium">Pending Leaves</h3>
          <p className="text-3xl font-bold text-amber-500 mt-2">3</p>
        </div>
      </div>
    </div>
  );
}
