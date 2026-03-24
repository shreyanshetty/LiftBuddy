import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { fetchCurrentUser, syncHevyData } from "../lib/api";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["current-user", token],
    queryFn: () => fetchCurrentUser(token),
    enabled: Boolean(token),
  });

  const syncMutation = useMutation({
    mutationFn: () => syncHevyData(token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
      queryClient.invalidateQueries({ queryKey: ["lift-analytics"] });
      queryClient.invalidateQueries({ queryKey: ["current-user"] });
    },
  });

  function handleLogout() {
    logout();
    queryClient.clear();
    navigate("/login", { replace: true });
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link to="/dashboard" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-400 font-bold text-slate-950">
              B
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-cyan-200">BDS</p>
              <p className="text-sm text-slate-400">Strength Dashboard</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-4 md:flex">
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `text-sm transition ${isActive ? "text-white" : "text-slate-400 hover:text-slate-200"}`
              }
            >
              Dashboard
            </NavLink>
          </nav>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-2">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Athlete</p>
            <p className="text-sm font-medium text-white">{data?.user?.name || "Loading..."}</p>
          </div>
          <button
            type="button"
            onClick={() => syncMutation.mutate()}
            disabled={syncMutation.isPending}
            className="rounded-2xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-100 transition hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {syncMutation.isPending ? "Syncing..." : "Sync Hevy"}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-2xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-500"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
