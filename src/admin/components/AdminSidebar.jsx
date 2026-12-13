import {
  Box,
  Chip,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  BarChart3,
  ChevronLeft,
  Compass,
  LayoutDashboard,
  Layers,
  LogOut,
  MessageSquareText,
  Settings,
  Users,
  X,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import Logo from "../../components/Logo";
import { tokens } from "../../theme";
import { useAdminAuth } from "../context/AdminAuthContext";

export const ADMIN_NAV = [
  { label: "Overview", to: "/admin", icon: LayoutDashboard, end: true },
  { label: "Student Management", to: "/admin/students", icon: Users },
  { label: "Resume Analytics", to: "/admin/resume-analytics", icon: BarChart3 },
  { label: "Career Insights", to: "/admin/career-insights", icon: Compass },
  { label: "Platform Management", to: "/admin/platform-management", icon: Layers },
  { label: "Feedback & Reports", to: "/admin/feedback", icon: MessageSquareText },
  { label: "Settings", to: "/admin/settings", icon: Settings },
];

export const ADMIN_EXPANDED_WIDTH = 268;
export const ADMIN_COLLAPSED_WIDTH = 86;

function SidebarBody({ collapsed, onNavigate, onCollapse, onClose, mobile = false }) {
  const { admin, logout } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        bgcolor: tokens.navy,
        color: "#fff",
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          height: 72,
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "space-between",
          px: collapsed ? 0 : 2.5,
          flexShrink: 0,
        }}
      >
        <Logo compact={collapsed} light to="/admin" />
        {!collapsed && !mobile && (
          <Tooltip title="Collapse sidebar">
            <IconButton
              size="small"
              onClick={onCollapse}
              aria-label="Collapse sidebar"
              sx={{ color: "rgba(255,255,255,0.65)", "&:hover": { color: "#fff" } }}
            >
              <ChevronLeft size={18} />
            </IconButton>
          </Tooltip>
        )}
        {mobile && (
          <IconButton
            size="small"
            onClick={onClose}
            aria-label="Close menu"
            sx={{ color: "rgba(255,255,255,0.75)" }}
          >
            <X size={18} />
          </IconButton>
        )}
      </Box>

      <Box sx={{ px: collapsed ? 0 : 2.5, pt: 1.5, pb: 1.25 }}>
        {collapsed ? (
          <Divider sx={{ borderColor: "rgba(255,255,255,0.08)" }} />
        ) : (
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography sx={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.16em", color: "#7E8DAF" }}>
              ADMINISTRATION
            </Typography>
            <Chip
              label="Demo"
              size="small"
              sx={{
                height: 18,
                fontSize: 9.5,
                fontWeight: 700,
                bgcolor: "rgba(122,90,248,0.22)",
                color: "#CFC2FF",
                letterSpacing: "0.04em",
              }}
            />
          </Stack>
        )}
      </Box>

      <List
        sx={{ px: collapsed ? 1.5 : 1.75, py: 0, flexGrow: 1, overflowY: "auto" }}
        aria-label="Admin navigation"
      >
        {ADMIN_NAV.map(({ label, to, icon: Icon, end }) => {
          const button = (
            <ListItemButton
              key={to}
              component={NavLink}
              to={to}
              end={end}
              onClick={onNavigate}
              sx={{
                borderRadius: 2.25,
                mb: 0.5,
                minHeight: 42,
                px: collapsed ? 1.5 : 1.5,
                justifyContent: collapsed ? "center" : "flex-start",
                color: "rgba(255,255,255,0.72)",
                "&:hover": { bgcolor: "rgba(255,255,255,0.06)", color: "#fff" },
                "&.active": { bgcolor: "rgba(93,120,255,0.2)", color: "#FFFFFF" },
                "&.active .MuiListItemIcon-root": { color: "#9EB0FF" },
                "&.active .MuiListItemText-primary": { fontWeight: 600 },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: collapsed ? 0 : 34,
                  color: "rgba(255,255,255,0.5)",
                  justifyContent: "center",
                }}
              >
                <Icon size={19} strokeWidth={1.9} />
              </ListItemIcon>
              {!collapsed && (
                <ListItemText
                  primary={label}
                  primaryTypographyProps={{ fontSize: 13.5, fontWeight: 500, noWrap: true }}
                />
              )}
            </ListItemButton>
          );
          return collapsed ? (
            <Tooltip key={to} title={label} placement="right">
              {button}
            </Tooltip>
          ) : (
            button
          );
        })}
      </List>

      <Box sx={{ px: collapsed ? 1.5 : 1.75, pb: 0.5 }}>
        {collapsed ? (
          <Tooltip title="Log out" placement="right">
            <ListItemButton
              onClick={handleLogout}
              aria-label="Log out"
              sx={{ justifyContent: "center", borderRadius: 2.25, color: "rgba(255,255,255,0.62)", "&:hover": { bgcolor: "rgba(255,255,255,0.06)", color: "#fff" } }}
            >
              <LogOut size={19} />
            </ListItemButton>
          </Tooltip>
        ) : (
          <ListItemButton
            onClick={handleLogout}
            sx={{
              borderRadius: 2.25,
              color: "rgba(255,255,255,0.68)",
              "&:hover": { bgcolor: "rgba(255,255,255,0.06)", color: "#fff" },
            }}
          >
            <ListItemIcon sx={{ minWidth: 34, color: "rgba(255,255,255,0.45)" }}>
              <LogOut size={18} />
            </ListItemIcon>
            <ListItemText primary="Logout" primaryTypographyProps={{ fontSize: 13.5 }} />
          </ListItemButton>
        )}
      </Box>

      <Divider sx={{ mx: collapsed ? 1.5 : 2.25, borderColor: "rgba(255,255,255,0.08)" }} />

      <Box sx={{ p: collapsed ? 1.5 : 2, flexShrink: 0 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            p: collapsed ? 0 : 1.25,
            justifyContent: collapsed ? "center" : "flex-start",
            borderRadius: 2.5,
            bgcolor: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <Box
            aria-hidden
            sx={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              background: "linear-gradient(140deg, #7A5AF8 0%, #5D78FF 100%)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              fontSize: 12,
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {admin?.initials ?? "PA"}
          </Box>
          {!collapsed && (
            <Box sx={{ minWidth: 0 }}>
              <Typography noWrap sx={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3 }}>
                {admin?.name ?? "Admin"}
              </Typography>
              <Typography noWrap sx={{ fontSize: 11.5, color: "#93A0BE" }}>
                {admin?.role === "admin" ? "Platform Admin" : admin?.role}
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}

export default function AdminSidebar({ collapsed, mobileOpen, onClose, onCollapse }) {
  const width = collapsed ? ADMIN_COLLAPSED_WIDTH : ADMIN_EXPANDED_WIDTH;

  return (
    <Box component="nav" aria-label="Admin sidebar" sx={{ flexShrink: 0 }}>
      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: "none", md: "block" },
          width,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width,
            boxSizing: "border-box",
            border: "none",
            bgcolor: tokens.navy,
            transition: "width 180ms ease",
            overflowX: "hidden",
          },
        }}
      >
        <SidebarBody collapsed={collapsed} onCollapse={onCollapse} />
      </Drawer>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            width: ADMIN_EXPANDED_WIDTH,
            bgcolor: tokens.navy,
            border: "none",
          },
        }}
      >
        <SidebarBody mobile collapsed={false} onClose={onClose} onNavigate={onClose} />
      </Drawer>
    </Box>
  );
}
