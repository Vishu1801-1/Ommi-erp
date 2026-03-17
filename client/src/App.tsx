import { useState } from "react";
import { Switch, Route, useLocation, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { PwaInstallPrompt } from "@/components/pwa-install-prompt";
import { TooltipProvider } from "@/components/ui/tooltip";
import { NavSidebar } from "@/components/nav-sidebar";
import { NavTopbar } from "@/components/nav-topbar";
import { ModuleLauncher } from "@/components/module-launcher";
import { AuthProvider, ProtectedRoute, useAuth } from "@/hooks/use-auth";
import LoginPage from "@/pages/login";
import ChangePasswordPage from "@/pages/change-password";
import Dashboard from "@/pages/dashboard";
import ProductsPage from "@/pages/products";
import PartiesPage from "@/pages/parties";
import GradesPage from "@/pages/grades";
import DiesPage from "@/pages/dies";
import Die360Page from "@/pages/die-360";
import WarehousesPage from "@/pages/warehouses";
import StorageLocationsPage from "@/pages/storage-locations";
import HeatNumbersPage from "@/pages/heat-numbers";
import InventoryPage from "@/pages/inventory";
import PurchaseRequisitionsPage from "@/pages/purchase-requisitions";
import PurchaseOrdersPage from "@/pages/purchase-orders";
import GoodsReceiptPage from "@/pages/goods-receipt";
import InspectionsPage from "@/pages/inspections";
import NCRPage from "@/pages/ncr";
import TestCertificatesPage from "@/pages/test-certificates";
import WorkOrdersPage from "@/pages/work-orders";
import JobCardsPage from "@/pages/job-cards";
import JobCard360Page from "@/pages/job-card-360";
import WorkOrderBoardPage from "@/pages/work-order-board";
import MESPage from "@/pages/mes";
import ProductionHeadDashboard from "@/pages/mes-production-head";
import MESRoutingMaster from "@/pages/mes-routing";
import CuttingDeptPage from "@/pages/mes-dept-cutting";
import ForgingDeptPage from "@/pages/mes-dept-forging";
import HeatTreatmentDeptPage from "@/pages/mes-dept-heat-treatment";
import ShotBlastingDeptPage from "@/pages/mes-dept-shot-blasting";
import FettlingDeptPage from "@/pages/mes-dept-fettling";
import PunchingDeptPage from "@/pages/mes-dept-punching";
import SurfaceFinishingDeptPage from "@/pages/mes-dept-surface-finishing";
import MachineShopDeptPage from "@/pages/mes-dept-machine-shop";
import PackingDeptPage from "@/pages/mes-dept-packing";
import ShotPeeningDeptPage from "@/pages/mes-dept-shot-peening";
import AcidPicklingDeptPage from "@/pages/mes-dept-acid-pickling";
import InspectionDeptPage from "@/pages/mes-dept-inspection";
import ProductionLinesPage from "@/pages/mes-production-lines";
import DieManagementPage from "@/pages/die-management";
import SalesOrdersPage from "@/pages/sales-orders";
import DispatchesPage from "@/pages/dispatches";
import InvoicesPage from "@/pages/invoices";
import ChartOfAccountsPage from "@/pages/chart-of-accounts";
import JournalEntriesPage from "@/pages/journal-entries";
import PayablesPage from "@/pages/payables";
import ReceivablesPage from "@/pages/receivables";
import PaymentsPage from "@/pages/payments";
import GstReturnsPage from "@/pages/gst-returns";
import EquipmentPage from "@/pages/equipment";
import Equipment360Page from "@/pages/equipment-360";
import MaintenanceOrdersPage from "@/pages/maintenance-orders";
import SparePartsPage from "@/pages/spare-parts";
import PmChecklistsPage from "@/pages/pm-checklists";
import SchedulingResourcesPage from "@/pages/scheduling-resources";
import ProductionSchedulePage from "@/pages/production-schedule";
import APSPage from "@/pages/aps";
import MrpPage from "@/pages/mrp";
import PlanningPage from "@/pages/planning";
import DieRepairsPage from "@/pages/die-repairs";
import DieMovementsPage from "@/pages/die-movements";
import SafetyIncidentsPage from "@/pages/safety-incidents";
import SafetyTrainingPage from "@/pages/safety-training";
import TrainingRecordsPage from "@/pages/training-records";
import AnalyticsDashboardPage from "@/pages/analytics";
import CostVariancePage from "@/pages/cost-variance";
import CostingPriceCardPage from "@/pages/costing-price-card";
import PortalUsersPage from "@/pages/portal-users";
import CustomerComplaintsPage from "@/pages/customer-complaints";
import EnquiriesPage from "@/pages/enquiries";
import Enquiry360Page from "@/pages/enquiry-360";
import QuotationsPage from "@/pages/quotations";
import QuotationPrintPage from "@/pages/quotation-print";
import OAPrintPage from "@/pages/oa-print";
import TdcPrintPage from "@/pages/tdc-print";
import UserManagementPage from "@/pages/user-management";
import LegacyImportPage from "@/pages/legacy-import";
import MigrationReportPage from "@/pages/migration-report";
import DailyProgressPage from "@/pages/daily-progress";
import KpiDashboardPage from "@/pages/kpi-dashboard";
import ActionBoardPage from "@/pages/action-board";
import KpiAssignmentsPage from "@/pages/kpi-assignments";
import POBookingPage from "@/pages/po-booking";
import PendingOrdersPage from "@/pages/pending-orders";
import RMStockPage from "@/pages/rm-stock";
import WMSDashboardPage from "@/pages/wms";
import PortalLoginPage from "@/pages/portal/login";
import PortalDashboardPage from "@/pages/portal/dashboard";
import PortalOrdersPage from "@/pages/portal/orders";
import PortalInvoicesPage from "@/pages/portal/invoices";
import PortalComplaintsPage from "@/pages/portal/complaints";
import PortalTraceabilityPage from "@/pages/portal/traceability";
import CostingRatesPage from "@/pages/costing-rates";
import IntegrationHubPage from "@/pages/integration-hub";
import EmployeeMasterPage from "@/pages/employee-master";
import EmployeeDetailPage from "@/pages/employee-detail";
import DepartmentsPage from "@/pages/departments";
import DesignationsMasterPage from "@/pages/designations-master";
import MeterReadingsPage from "@/pages/meter-readings";
import ShiftHandoverPage from "@/pages/shift-handover";
import DieMountingLogPage from "@/pages/die-mounting-log";
import EquipmentCompliancePage from "@/pages/equipment-compliance";
import CalibrationPage from "@/pages/calibration";
import PermitToWorkPage from "@/pages/permit-to-work";
import VendorAmcPage from "@/pages/vendor-amc";
import WarrantyClaimsPage from "@/pages/warranty-claims";
import LubricationPage from "@/pages/lubrication";
import EquipmentTransfersPage from "@/pages/equipment-transfers";
import ShutdownPlanningPage from "@/pages/shutdown-planning";
import ConditionMonitoringPage from "@/pages/condition-monitoring";
import PredictiveRulesPage from "@/pages/predictive-rules";
import EquipmentDashboardPage from "@/pages/equipment-dashboard";
import EquipmentCalendarPage from "@/pages/equipment-calendar";
import EquipmentComparisonPage from "@/pages/equipment-comparison";
import CrmDashboardPage from "@/pages/crm-dashboard";
import CrmLeadsPage from "@/pages/crm-leads";
import CrmPipelinePage from "@/pages/crm-pipeline";
import CrmActivitiesPage from "@/pages/crm-activities";
import CrmWinLossPage from "@/pages/crm-win-loss";
import CrmForecastPage from "@/pages/crm-forecast";
import UiPreviewPage from "@/pages/ui-preview";
import PurchaseReturnsPage from "@/pages/purchase-returns";
import ScmCompliancePage from "@/pages/scm-compliance";
import JobWorkOrdersPage from "@/pages/job-work-orders";
import RateContractsPage from "@/pages/rate-contracts";
import AVLPage from "@/pages/avl";
import ImportProcurementPage from "@/pages/import-procurement";
import RFQPage from "@/pages/rfq";
import QuotationComparisonPage from "@/pages/quotation-comparison";
import SupplierInvoicesPage from "@/pages/supplier-invoices";
import ScrapSalesPage from "@/pages/scrap-sales";
import WeightReconciliationPage from "@/pages/weight-reconciliation";
import ByProductsPage from "@/pages/by-products";
import ProductionIssuePage from "@/pages/production-issue";
import FGReceiptPage from "@/pages/fg-receipt";
import StockLedgerPage from "@/pages/stock-ledger";
import StockTransferPage from "@/pages/stock-transfer";
import StockAdjustmentPage from "@/pages/stock-adjustment";
import StockTakePage from "@/pages/stock-take";
import NotFound from "@/pages/not-found";
import EngineeringProcessWorkspacePage from "@/pages/engineering-process-workspace";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";
import { useInactivityLogout } from "@/hooks/use-inactivity-logout";

function ProtectedRoutes() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/products" component={ProductsPage} />
      <Route path="/parties" component={PartiesPage} />
      <Route path="/grades" component={GradesPage} />
      <Route path="/dies" component={DiesPage} />
      <Route path="/dies/:id/360" component={Die360Page} />
      <Route path="/wms" component={WMSDashboardPage} />
      <Route path="/wms/rm-stock" component={RMStockPage} />
      <Route path="/wms/warehouses" component={WarehousesPage} />
      <Route path="/wms/storage-locations" component={StorageLocationsPage} />
      <Route path="/wms/heat-numbers" component={HeatNumbersPage} />
      <Route path="/wms/goods-receipt" component={GoodsReceiptPage} />
      <Route path="/wms/inventory" component={InventoryPage} />
      <Route path="/wms/scrap-sales" component={ScrapSalesPage} />
      <Route path="/wms/weight-reconciliation" component={WeightReconciliationPage} />
      <Route path="/wms/by-products" component={ByProductsPage} />
      <Route path="/wms/production-issue" component={ProductionIssuePage} />
      <Route path="/wms/fg-receipt" component={FGReceiptPage} />
      <Route path="/wms/stock-ledger" component={StockLedgerPage} />
      <Route path="/wms/stock-transfer" component={StockTransferPage} />
      <Route path="/wms/stock-adjustment" component={StockAdjustmentPage} />
      <Route path="/wms/stock-take" component={StockTakePage} />
      <Route path="/purchase-requisitions" component={PurchaseRequisitionsPage} />
      <Route path="/purchase-orders" component={PurchaseOrdersPage} />
      <Route path="/inspections" component={InspectionsPage} />
      <Route path="/ncr" component={NCRPage} />
      <Route path="/test-certificates" component={TestCertificatesPage} />
      <Route path="/work-orders" component={WorkOrdersPage} />
      <Route path="/job-cards" component={JobCardsPage} />
      <Route path="/job-cards/:id/360" component={JobCard360Page} />
      <Route path="/work-order-board" component={WorkOrderBoardPage} />
      <Route path="/mes" component={MESPage} />
      <Route path="/mes/production-head" component={ProductionHeadDashboard} />
      <Route path="/mes/routing" component={MESRoutingMaster} />
      <Route path="/mes/lines" component={ProductionLinesPage} />
      <Route path="/mes/cutting" component={CuttingDeptPage} />
      <Route path="/mes/forging" component={ForgingDeptPage} />
      <Route path="/mes/heat-treatment" component={HeatTreatmentDeptPage} />
      <Route path="/mes/shot-blasting" component={ShotBlastingDeptPage} />
      <Route path="/mes/fettling" component={FettlingDeptPage} />
      <Route path="/mes/punching" component={PunchingDeptPage} />
      <Route path="/mes/surface-finishing" component={SurfaceFinishingDeptPage} />
      <Route path="/mes/machine-shop" component={MachineShopDeptPage} />
      <Route path="/mes/shot-peening" component={ShotPeeningDeptPage} />
      <Route path="/mes/acid-pickling" component={AcidPicklingDeptPage} />
      <Route path="/mes/inspection" component={InspectionDeptPage} />
      <Route path="/mes/packing" component={PackingDeptPage} />
      <Route path="/die-management" component={DieManagementPage} />
      <Route path="/sales-orders" component={SalesOrdersPage} />
      <Route path="/dispatches" component={DispatchesPage} />
      <Route path="/invoices" component={InvoicesPage} />
      <Route path="/chart-of-accounts" component={ChartOfAccountsPage} />
      <Route path="/journal-entries" component={JournalEntriesPage} />
      <Route path="/payables" component={PayablesPage} />
      <Route path="/receivables" component={ReceivablesPage} />
      <Route path="/payments" component={PaymentsPage} />
      <Route path="/gst-returns" component={GstReturnsPage} />
      <Route path="/equipment" component={EquipmentPage} />
      <Route path="/equipment/:id/360" component={Equipment360Page} />
      <Route path="/cmms/dashboard" component={EquipmentDashboardPage} />
      <Route path="/cmms/maintenance-orders" component={MaintenanceOrdersPage} />
      <Route path="/cmms/spare-parts" component={SparePartsPage} />
      <Route path="/cmms/meter-readings" component={MeterReadingsPage} />
      <Route path="/cmms/pm-checklists" component={PmChecklistsPage} />
      <Route path="/cmms/shift-handover" component={ShiftHandoverPage} />
      <Route path="/cmms/lubrication" component={LubricationPage} />
      <Route path="/cmms/die-mounting" component={DieMountingLogPage} />
      <Route path="/cmms/compliance" component={EquipmentCompliancePage} />
      <Route path="/cmms/calibration" component={CalibrationPage} />
      <Route path="/cmms/permits" component={PermitToWorkPage} />
      <Route path="/cmms/vendor-amc" component={VendorAmcPage} />
      <Route path="/cmms/warranty-claims" component={WarrantyClaimsPage} />
      <Route path="/cmms/equipment-transfers" component={EquipmentTransfersPage} />
      <Route path="/cmms/shutdown-planning" component={ShutdownPlanningPage} />
      <Route path="/cmms/condition-monitoring" component={ConditionMonitoringPage} />
      <Route path="/cmms/predictive-rules" component={PredictiveRulesPage} />
      <Route path="/cmms/calendar" component={EquipmentCalendarPage} />
      <Route path="/cmms/comparison" component={EquipmentComparisonPage} />
      <Route path="/mrp" component={MrpPage} />
      <Route path="/planning" component={PlanningPage} />
      <Route path="/aps" component={APSPage} />
      <Route path="/aps/resources" component={SchedulingResourcesPage} />
      <Route path="/aps/schedule" component={ProductionSchedulePage} />
      <Route path="/toolroom/repairs" component={DieRepairsPage} />
      <Route path="/toolroom/movements" component={DieMovementsPage} />
      <Route path="/ehs/incidents" component={SafetyIncidentsPage} />
      <Route path="/ehs/training" component={SafetyTrainingPage} />
      <Route path="/ehs/training-records" component={TrainingRecordsPage} />
      <Route path="/analytics" component={AnalyticsDashboardPage} />
      <Route path="/cost-variance" component={CostVariancePage} />
      <Route path="/costing/price-card" component={CostingPriceCardPage} />
      <Route path="/portal-users" component={PortalUsersPage} />
      <Route path="/user-management" component={UserManagementPage} />
      <Route path="/legacy-import" component={LegacyImportPage} />
      <Route path="/migration-report" component={MigrationReportPage} />
      <Route path="/customer-complaints" component={CustomerComplaintsPage} />
      <Route path="/enquiries" component={EnquiriesPage} />
      <Route path="/enquiries/:id/360" component={Enquiry360Page} />
      <Route path="/quotations" component={QuotationsPage} />
      <Route path="/po-booking" component={POBookingPage} />
      <Route path="/daily-progress" component={DailyProgressPage} />
      <Route path="/kpi-dashboard" component={KpiDashboardPage} />
      <Route path="/action-board" component={ActionBoardPage} />
      <Route path="/kpi-assignments" component={KpiAssignmentsPage} />
      <Route path="/pending-orders" component={PendingOrdersPage} />
      <Route path="/rm-stock" component={RMStockPage} />
      <Route path="/settings/costing-rates" component={CostingRatesPage} />
      <Route path="/integration-hub" component={IntegrationHubPage} />
      <Route path="/employees" component={EmployeeMasterPage} />
      <Route path="/employees/:id" component={EmployeeDetailPage} />
      <Route path="/hr/departments" component={DepartmentsPage} />
      <Route path="/hr/designations" component={DesignationsMasterPage} />
      <Route path="/crm" component={CrmDashboardPage} />
      <Route path="/crm/dashboard" component={CrmDashboardPage} />
      <Route path="/crm/leads" component={CrmLeadsPage} />
      <Route path="/crm/pipeline" component={CrmPipelinePage} />
      <Route path="/crm/activities" component={CrmActivitiesPage} />
      <Route path="/crm/win-loss" component={CrmWinLossPage} />
      <Route path="/crm/forecast" component={CrmForecastPage} />
      <Route path="/ui" component={UiPreviewPage} />
      <Route path="/scm/purchase-returns" component={PurchaseReturnsPage} />
      <Route path="/scm/compliance" component={ScmCompliancePage} />
      <Route path="/scm/job-work-orders" component={JobWorkOrdersPage} />
      <Route path="/scm/rate-contracts" component={RateContractsPage} />
      <Route path="/scm/avl" component={AVLPage} />
      <Route path="/scm/import-procurement" component={ImportProcurementPage} />
      <Route path="/scm/rfq" component={RFQPage} />
      <Route path="/scm/rfq/:rfqId/comparison" component={QuotationComparisonPage} />
      <Route path="/scm/supplier-invoices" component={SupplierInvoicesPage} />
      <Route path="/engineering/process-workspace" component={EngineeringProcessWorkspacePage} />
      <Route path="/erp">{() => <Redirect to="/chart-of-accounts" />}</Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function InactivityWarning() {
  const { showWarning, remainingSeconds } = useInactivityLogout();
  if (!showWarning) return null;
  return (
    <div
      className="fixed top-0 left-0 right-0 z-[100] bg-amber-500 text-amber-950 px-4 py-2 flex items-center justify-center gap-2 text-sm font-medium"
      data-testid="banner-inactivity-warning"
    >
      <AlertTriangle className="h-4 w-4" />
      <span>
        Your session will expire in {remainingSeconds} second{remainingSeconds !== 1 ? "s" : ""} due to
        inactivity. Move your mouse to stay logged in.
      </span>
    </div>
  );
}

function AuthenticatedApp() {
  const [isPinned, setIsPinned] = useState(
    () => localStorage.getItem("aegis_sb_pinned") === "true"
  );
  const [isHovered, setIsHovered] = useState(false);
  const [launcherOpen, setLauncherOpen] = useState(false);

  const isExpanded = isPinned || isHovered;

  function handlePinToggle() {
    const next = !isPinned;
    setIsPinned(next);
    localStorage.setItem("aegis_sb_pinned", String(next));
    if (next) setIsHovered(false);
  }

  return (
    <ProtectedRoute>
      <InactivityWarning />
      <div className="flex h-screen w-full overflow-hidden bg-background">
        <NavSidebar
          isExpanded={isExpanded}
          isPinned={isPinned}
          onPinToggle={handlePinToggle}
          onMouseEnter={() => { if (!isPinned) setIsHovered(true); }}
          onMouseLeave={() => { if (!isPinned) setIsHovered(false); }}
          onLauncherOpen={() => setLauncherOpen(true)}
        />
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <NavTopbar />
          <main className="flex-1 overflow-auto p-4 md:p-6 scroll-ios">
            <ProtectedRoutes />
          </main>
        </div>
      </div>
      <ModuleLauncher
        open={launcherOpen}
        onClose={() => setLauncherOpen(false)}
        isExpanded={isExpanded}
      />
    </ProtectedRoute>
  );
}

function AppRoutes() {
  const [location] = useLocation();
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen" data-testid="loading-app">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (location.startsWith("/portal")) {
    if (location === "/portal/login")       return <PortalLoginPage />;
    if (location === "/portal/dashboard")   return <PortalDashboardPage />;
    if (location === "/portal/orders")      return <PortalOrdersPage />;
    if (location === "/portal/invoices")    return <PortalInvoicesPage />;
    if (location === "/portal/complaints")  return <PortalComplaintsPage />;
    if (location === "/portal/traceability") return <PortalTraceabilityPage />;
    return <PortalLoginPage />;
  }

  if (location === "/login") {
    if (isAuthenticated) {
      if (user?.mustChangePassword) return <ChangePasswordPage />;
      return <AuthenticatedApp />;
    }
    return <LoginPage />;
  }

  if (location === "/change-password") {
    if (!isAuthenticated) return <LoginPage />;
    return <ChangePasswordPage />;
  }

  if (!isAuthenticated) return <LoginPage />;
  if (user?.mustChangePassword) return <ChangePasswordPage />;

  if (/^\/(quotations|order-acknowledgements|grades)\/[^/]+\/(print|tdc-print)$/.test(location)) {
    return (
      <Switch>
        <Route path="/quotations/:id/print" component={QuotationPrintPage} />
        <Route path="/order-acknowledgements/:id/print" component={OAPrintPage} />
        <Route path="/grades/:id/tdc-print" component={TdcPrintPage} />
      </Switch>
    );
  }

  return <AuthenticatedApp />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <AppRoutes />
          <PwaInstallPrompt />
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
