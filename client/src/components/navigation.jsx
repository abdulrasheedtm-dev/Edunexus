import { Link } from "react-router-dom";

export const Navigation = () => {
  return (
    // <div className="flex gap-4">
    //   <Link
    //     to="/login"
    //     className="bg-blue-500 text-white px-4 py-2 rounded inline-block text-center hover:bg-blue-600 transition-colors"
    //   >
    //     Login
    //   </Link>
    //   <Link
    //     to="/change-password"
    //     className="bg-blue-500 text-white px-4 py-2 rounded inline-block text-center hover:bg-blue-600 transition-colors"
    //   >
    //     Set New Password
    //   </Link>
    //   <Link
    //     to="/setup"
    //     className="bg-blue-500 text-white px-4 py-2 rounded inline-block text-center hover:bg-blue-600 transition-colors"
    //   >
    //     SetUp
    //   </Link>
    // </div>
    <nav className="flex items-center justify-between px-6 py-3 bg-white border border-slate-200 rounded-lg shadow-sm max-w-2xl mx-auto">
      <div className="font-semibold text-slate-900 tracking-tight text-base">
        EduNexus
      </div>
      <div className="flex items-center gap-2">
        <Link
          to="/"
          className="px-3 py-2 text-sm font-medium text-slate-600 rounded-md hover:text-slate-900 hover:bg-slate-50 transition-colors duration-200"
        >
          Home
        </Link>
        <Link
          to="/setup"
          className="px-3 py-2 text-sm font-medium text-slate-600 rounded-md hover:text-slate-900 hover:bg-slate-50 transition-colors duration-200"
        >
          SetUp
        </Link>

        <Link
          to="/change-password"
          className="px-3 py-2 text-sm font-medium text-slate-600 rounded-md hover:text-slate-900 hover:bg-slate-50 transition-colors duration-200"
        >
          Set New Password
        </Link>

        <Link
          to="/login"
          className="ml-2 px-4 py-2 text-sm font-medium text-white bg-slate-950 rounded-md hover:bg-slate-800 transition-colors duration-200 shadow-sm"
        >
          Login
        </Link>
      </div>
    </nav>
  );
};
