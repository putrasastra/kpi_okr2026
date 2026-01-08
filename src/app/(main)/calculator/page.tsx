"use client";

import AdminView from "@/components/admin/AdminView";
import ManagementView from "@/components/admin/ManagementView";
import CalculatorView from "@/components/calculator/CalculatorView";
import DashboardView from "@/components/dashboard/DashboardView";
import ApprovalView from "@/components/approval/ApprovalView";
import Tabs from "@/components/shared/Tabs";
import { AppContext } from "@/context/AppContext";
import { View } from "@/types";
import { useContext, useState } from "react";
import ActivityLogView from "@/components/activity/ActivityLogView";
export default function Home() {
  const [activeView, setActiveView] = useState<View>(View.Calculator);
  const { currentDivisionData } = useContext(AppContext);

  const renderView = () => {
    switch (activeView) {
      case View.Dashboard:
        return <DashboardView />;
      case View.Approval:
        return <ApprovalView />;
      case View.Admin:
        return <AdminView />;
      case View.Management:
        return <ManagementView />;
      case View.ActivityLog:
        return <ActivityLogView />;
      case View.Calculator:
      default:
        return <CalculatorView />;
    }
  };
  // const { config, saveConfig, loadConfig, isLoaded } = useConfig();
  return (
    <>
      <div className="container mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        <Tabs
          activeView={activeView}
          setActiveView={setActiveView}
          bonusCalculationMethod={currentDivisionData.bonusCalculationMethod}
        />
        <main className="mt-8">{renderView()}</main>
      </div>
    </>
  );
}
