import { Link, useLocation, useNavigate } from 'react-router-dom';
import { User, CircleUserRound, LogOut, MonitorDot } from 'lucide-react';;
import { isAuthenticated, getUserFromToken } from '../utils/Authcheck';


export const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const auth = isAuthenticated();
  const user = getUserFromToken();

  const handleScroll = (id: string) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
    window.location.reload();
  };

  return (
    <nav className="fixed top-0 w-full z-50 px-6 py-4 backdrop-blur-xl bg-black/40 border-b border-white/10">
  <div className="max-w-7xl mx-auto flex items-center justify-between">
    
    {/* LOGO */}
    <Link 
      to="/" 
      className="text-2xl md:text-3xl font-extrabold tracking-tight text-white hover:opacity-90 transition"
    >
      PERF<span className="text-blue-500">LAB</span>
    </Link>

    {/* NAVIGATION */}
    <div className="hidden md:flex items-center gap-10 text-base font-medium text-slate-300">
      
      {["home", "features", "documentation"].map((item) => (
        <button
          key={item}
          onClick={() => handleScroll(item)}
          className="relative group transition-all duration-300 cursor-pointer"
        >
          <span className="group-hover:text-white transition">
            {item.charAt(0).toUpperCase() + item.slice(1)}
          </span>

          {/* underline hover animation */}
          <span className="absolute left-0 -bottom-1 h-[2px] w-0 bg-blue-500 transition-all duration-300 group-hover:w-full" />
        </button>
      ))}

    </div>

    {/* RIGHT SIDE */}
    <div className="flex items-center gap-4">

      {auth ? (
        <div className="flex items-center gap-4">

          {/* USER NAME */}
          <span className="text-sm md:text-base text-white/90 font-medium hidden md:block">
            {user?.first_name} {user?.last_name}
          </span>

          {/* USER ICON */}
          <Link to="/dashboard" className="relative group">
            <CircleUserRound 
              size={30} 
              className="text-white group-hover:text-blue-400 transition"
            />
            <span className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-black" />
          </Link>
          <Link to="/dashboard" className="flex gap-2">
             <MonitorDot size={30} 
             className="text-white hover:text-blue-400 transition"/> 
             
          </Link>

          {/* LOGOUT BUTTON */}
       <button
  onClick={handleLogout}
  className="group p-2 cursor-pointer rounded-full hover:bg-white/10 transition-all"
>
  <LogOut 
    size={22} 
    className="text-white group-hover:text-red-400 transition" 
  />
</button>

        </div>
      ) : (
        <>
          {/* LOGIN ICON */}
          <Link 
            to="/login" 
            className="text-slate-300 hover:text-white transition"
          >
            <User size={26}/>
          </Link>

          {/* CTA BUTTON */}
          <Link 
            to="/register" 
            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-full text-sm font-semibold transition-all duration-300 shadow-md hover:shadow-blue-500/30"
          >
            Get Started
          </Link>
        </>
      )}

    </div>

  </div>
</nav>
  );
};