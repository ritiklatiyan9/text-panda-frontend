import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { LayoutDashboard, Send, KeyRound, Smartphone, MessageSquare, BarChart3, CreditCard, Settings, Users, Server, LayoutGrid, Receipt, Megaphone, FileSpreadsheet, Cpu, MessageSquareText } from "lucide-react";
import { ProtectedRoute } from "@/components/ProtectedRoute.jsx";
import { AppShell } from "@/components/AppShell.jsx";

import Landing from "@/pages/marketing/Landing.jsx";
import Login from "@/pages/auth/Login.jsx";
import Register from "@/pages/auth/Register.jsx";

import ClientDashboard from "@/pages/client/Dashboard.jsx";
import SendConsole from "@/pages/client/SendConsole.jsx";
import Campaigns from "@/pages/client/Campaigns.jsx";
import NewCampaign from "@/pages/client/NewCampaign.jsx";
import ContactLists from "@/pages/client/ContactLists.jsx";
import WaTemplates from "@/pages/client/WaTemplates.jsx";
import Hardware from "@/pages/client/Hardware.jsx";
import ApiKeys from "@/pages/client/ApiKeys.jsx";
import ClientSims from "@/pages/client/Sims.jsx";
import ClientMessages from "@/pages/client/Messages.jsx";
import Usage from "@/pages/client/Usage.jsx";
import Billing from "@/pages/client/Billing.jsx";
import ClientSettings from "@/pages/client/Settings.jsx";

import AdminDashboard from "@/pages/admin/Dashboard.jsx";
import AdminClients from "@/pages/admin/Clients.jsx";
import ClientDetail from "@/pages/admin/ClientDetail.jsx";
import AdminHardware from "@/pages/admin/Hardware.jsx";
import AdminDevices from "@/pages/admin/Devices.jsx";
import AdminSims from "@/pages/admin/Sims.jsx";
import AdminPlans from "@/pages/admin/Plans.jsx";
import AdminMessages from "@/pages/admin/Messages.jsx";
import AdminTransactions from "@/pages/admin/Transactions.jsx";

const clientNav = [
  {
    group: "Overview",
    items: [{ to: "/app", end: true, label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    group: "Messaging",
    items: [
      { to: "/app/send", label: "Send Console", icon: Send },
      { to: "/app/messages", label: "Messages", icon: MessageSquare },
      { to: "/app/sims", label: "My SIMs", icon: Smartphone },
    ],
  },
  {
    group: "Bulk",
    items: [
      { to: "/app/campaigns", label: "Campaigns", icon: Megaphone },
      { to: "/app/contacts", label: "Contact Lists", icon: FileSpreadsheet },
      { to: "/app/wa-templates", label: "WhatsApp Templates", icon: MessageSquareText },
    ],
  },
  {
    group: "Devices",
    items: [
      { to: "/app/hardware", label: "My Hardware", icon: Cpu },
    ],
  },
  {
    group: "Developer",
    items: [
      { to: "/app/api-keys", label: "API Keys", icon: KeyRound },
      { to: "/app/usage", label: "Usage", icon: BarChart3 },
    ],
  },
  {
    group: "Account",
    items: [
      { to: "/app/billing", label: "Billing & Plan", icon: CreditCard },
      { to: "/app/settings", label: "Settings", icon: Settings },
    ],
  },
];

const adminNav = [
  {
    group: "Overview",
    items: [{ to: "/admin", end: true, label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    group: "Tenants",
    items: [
      { to: "/admin/clients", label: "Clients", icon: Users },
      { to: "/admin/transactions", label: "Transactions", icon: Receipt },
    ],
  },
  {
    group: "Infrastructure",
    items: [
      { to: "/admin/devices", label: "Devices", icon: Server },
      { to: "/admin/sims", label: "SIM Inventory", icon: Smartphone },
      { to: "/admin/hardware", label: "Hardware Requests", icon: Cpu },
    ],
  },
  {
    group: "Platform",
    items: [
      { to: "/admin/plans", label: "Plans", icon: LayoutGrid },
      { to: "/admin/messages", label: "Message Log", icon: MessageSquare },
    ],
  },
];

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Client portal */}
        <Route
          path="/app"
          element={
            <ProtectedRoute role="client">
              <AppShell nav={clientNav} title="Client Portal" roleLabel="Messaging workspace" />
            </ProtectedRoute>
          }
        >
          <Route index element={<ClientDashboard />} />
          <Route path="send" element={<SendConsole />} />
          <Route path="campaigns" element={<Campaigns />} />
          <Route path="campaigns/new" element={<NewCampaign />} />
          <Route path="contacts" element={<ContactLists />} />
          <Route path="wa-templates" element={<WaTemplates />} />
          <Route path="hardware" element={<Hardware />} />
          <Route path="messages" element={<ClientMessages />} />
          <Route path="sims" element={<ClientSims />} />
          <Route path="api-keys" element={<ApiKeys />} />
          <Route path="usage" element={<Usage />} />
          <Route path="billing" element={<Billing />} />
          <Route path="settings" element={<ClientSettings />} />
        </Route>

        {/* Admin console */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AppShell nav={adminNav} title="Operator Console" roleLabel="Platform administration" />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="clients" element={<AdminClients />} />
          <Route path="clients/:id" element={<ClientDetail />} />
          <Route path="hardware" element={<AdminHardware />} />
          <Route path="transactions" element={<AdminTransactions />} />
          <Route path="devices" element={<AdminDevices />} />
          <Route path="sims" element={<AdminSims />} />
          <Route path="plans" element={<AdminPlans />} />
          <Route path="messages" element={<AdminMessages />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
