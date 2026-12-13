import {
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  BarChart3,
  ChevronLeft,
  Compass,
  FileUp,
  LayoutDashboard,
  Route as RouteIcon,
  Target,
  X,
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import Logo from "./Logo";
import { tokens } from "../theme";
import { useCareer } from "../context/CareerContext";

export const NAV_ITEMS = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "Resume Analyzer", to: "/resume-upload", icon: FileUp },
  { label: "Analysis Results", to: "/analysis", icon: BarChart3 },
  { label: "Skill Gap", to: "/skill-gap", icon: Target },
  { label: "Career Matches", to: "/career-recommendations", icon: Compass },
  { label: "Learning Roadmap", to: "/learning-roadmap", icon: RouteIcon },
];

export const EXPANDED_WIDTH = 264;
export const COLLAPSED_WIDTH = 84;

function SidebarBody({ collapsed, onNavigate, onCollapse, onClose, mobile = false }) {
  const { profile } = useCareer();
  const { pathname } = useLocation();

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
      <Box
        sx={{
          height: 68,
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "space-between",
          px: collapsed ? 0 : 2.5,
          flexShrink: 0,
        }}
      >
        <Logo compact={collapsed} />
        {!collapsed && !mobile && (
          <Tooltip title="Collapse sidebar">
            <IconButton size="small" onClick={onCollapse} aria-label="Collapse sidebar">
              <ChevronLeft size={18} />
            </IconButton>
          </Tooltip>
        )}
        {mobile && (
          <IconButton size="small" onClick={onClose} aria-label="Close menu">
            <X size={18} />
          </IconButton>
        )}
      </Box>

      <Box sx={{ px: collapsed ? 1.5 : 2.5, pb: 1, pt: 1 }}>
        {!collapsed && (
          <Typography
            variant="overline"
            sx={{ color: "#98A3BE", fontSize: 10.5, letterSpacing: "0.16em" }}
          >
            Workspace
          </Typography>
        )}
      </Box>

      <List sx={{ px: collapsed ? 1.25 : 1.5, py: 0, flexGrow: 1 }} aria-label="Main navigation">
        {NAV_ITEMS.map(({ label, to, icon: Icon }) => {
          const active = pathname === to;
          const button = (
            <ListItemButton
              key={to}
              component={NavLink}
              to={to}
              onClick={onNavigate}
              selected={active}
              aria-current={active ? "page" : undefined}
              sx={{
                borderRadius: 2.5,
                mb: 0.5,
                minHeight: 42,
                px: collapsed ? 1.5 : 1.5,
                justifyContent: collapsed ? "center" : "flex-start",
                color: active ? tokens.primaryDark : "#4B5875",
                bgcolor: active ? tokens.primarySoft : "transparent",
                "&:hover": { bgcolor: active ? tokens.primarySoft : "#F4F6FC" },
                "&.Mui-selected": { bgcolor: tokens.primarySoft },
                "&.Mui-selected:hover": { bgcolor: tokens.primarySoft },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: collapsed ? 0 : 34,
                  color: active ? tokens.primary : "#7C89A6",
                  justifyContent: "center",
                }}
              >
                <Icon size={19} strokeWidth={active ? 2.2 : 1.9} />
              </ListItemIcon>
              {!collapsed && (
                <ListItemText
                  primary={label}
                  primaryTypographyProps={{
                    fontSize: 13.5,
                    fontWeight: active ? 600 : 500,
                    noWrap: true,
                  }}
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

      <Divider sx={{ mx: 2.5 }} />

      <Box sx={{ p: collapsed ? 1.5 : 2, flexShrink: 0 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            p: collapsed ? 0 : 1.25,
            justifyContent: collapsed ? "center" : "flex-start",
            borderRadius: 2.5,
            bgcolor: "#F7F9FE",
            border: `1px solid ${tokens.border}`,
          }}
        >
          <Box
            aria-hidden
            sx={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              bgcolor: tokens.navy,
              color: "#fff",
              display: "grid",
              placeItems: "center",
              fontSize: 12,
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {profile.initials}
          </Box>
          {!collapsed && (
            <Box sx={{ minWidth: 0 }}>
              <Typography noWrap sx={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3 }}>
                {profile.name}
              </Typography>
              <Typography noWrap sx={{ fontSize: 11.5, color: tokens.textMuted }}>
                {profile.role}
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}

export default function Sidebar({
  collapsed,
  mobileOpen,
  onClose,
  onCollapse,
}) {
  return (
    <Box component="nav" aria-label="Sidebar" sx={{ flexShrink: 0 }}>
      {/* Desktop */}
      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: "none", md: "block" },
          width: collapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: collapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH,
            boxSizing: "border-box",
            borderRight: `1px solid ${tokens.border}`,
            bgcolor: "#FFFFFF",
            transition: "width 180ms ease",
            overflowX: "hidden",
          },
        }}
      >
        <SidebarBody collapsed={collapsed} onCollapse={onCollapse} />
      </Drawer>

      {/* Mobile */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": { width: EXPANDED_WIDTH, bgcolor: "#fff", borderRight: `1px solid ${tokens.border}` },
        }}
      >
        <SidebarBody
          mobile
          collapsed={false}
          onClose={onClose}
          onNavigate={onClose}
        />
      </Drawer>
    </Box>
  );
}
