import { BarChart3, Calculator, ClipboardCheck, Database, FileText, Settings } from "lucide-react";
import { useSession } from "next-auth/react";
import React from "react";
import { DivisionData, View } from "../../types";

interface TabsProps {
  activeView: View;
  setActiveView: (view: View) => void;
  bonusCalculationMethod: DivisionData["bonusCalculationMethod"];
}

const TabButton: React.FC<{
  view: View;
  activeView: View;
  onClick: (view: View) => void;
  children: React.ReactNode;
  icon: React.ReactNode;
}> = ({ view, activeView, onClick, children, icon }) => {
  const isActive = activeView === view;
  const classes = `flex items-center gap-1.5 py-1.5 px-3 text-xs sm:text-sm font-semibold rounded-lg transition-colors duration-200 ${
    isActive
      ? "bg-blue-600 text-white shadow-md"
      : "text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
  }`;

  return (
    <button onClick={() => onClick(view)} className={classes}>
      <span className="text-base">{icon}</span>
      <span className="hidden sm:inline">{children}</span>
    </button>
  );
};

const Tabs: React.FC<TabsProps> = ({
  activeView,
  setActiveView,
  bonusCalculationMethod,
}) => {
  const calculatorLabel =
    bonusCalculationMethod === "NON_SALES"
      ? "Kalkulator KPI"
      : "Kalkulator Bonus";

  const { data: session } = useSession();
  const role = session?.user?.role;
  return (
    <div className="rounded-lg bg-white p-2 shadow-sm dark:bg-slate-800">
      {session && (
        <nav
          className="flex items-center justify-center space-x-2 sm:space-x-4"
          aria-label="Tabs"
        >
          <TabButton
            view={View.Calculator}
            activeView={activeView}
            onClick={setActiveView}
            icon={<Calculator className="h-4 w-4" />}
          >
            {calculatorLabel}
          </TabButton>

          {(role === "ROLE_ADMIN" ||
            role === "ROLE_DISTRIBUTOR" ||
            role === "ROLE_HRD") && (
            <TabButton
              view={View.Approval}
              activeView={activeView}
              onClick={setActiveView}
              icon={<ClipboardCheck className="h-4 w-4" />}
            >
              Approval KPI
            </TabButton>
          )}

          <TabButton
            view={View.Dashboard}
            activeView={activeView}
            onClick={setActiveView}
            icon={<BarChart3 className="h-4 w-4" />}
          >
            Dashboard & Riwayat
          </TabButton>

          {(role === "ROLE_ADMIN" ||
            role === "ROLE_DISTRIBUTOR" ||
            role === "ROLE_HRD") && (
            <TabButton
              view={View.Admin}
              activeView={activeView}
              onClick={setActiveView}
              icon={<Settings className="h-4 w-4" />}
            >
              Konfigurasi KPI
            </TabButton>
          )}

          {(role === "ROLE_ADMIN" ||
            role === "ROLE_DISTRIBUTOR" ||
            role === "ROLE_HRD") && (
            <TabButton
              view={View.Management}
              activeView={activeView}
              onClick={setActiveView}
              icon={<Database className="h-4 w-4" />}
            >
              Manajemen
            </TabButton>
          )}
          {(role === "ROLE_ADMIN" ||
            role === "ROLE_DISTRIBUTOR" ||
            role === "ROLE_HRD") && (
            <TabButton
              view={View.ActivityLog}
              activeView={activeView}
              onClick={setActiveView}
              icon={<FileText className="h-4 w-4" />}
            >
              Log Aktivitas
            </TabButton>
          )}
        </nav>
      )}
    </div>
  );
};

export default Tabs;
