import { useState } from "react";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  IconButton,
  ButtonBase,
  Menu,
  MenuItem,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Bell,
  CheckCheck,
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu as MenuIcon,
  PanelLeft,
  Settings,
} from "lucide-react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { tokens } from "../../theme";
import { useAdminAuth } from "../context/AdminAuthContext";
import { ADMIN_NAV } from "./AdminSidebar";
import { adminNotifications } from "../services/adminMockData";

export default function AdminNavbar({ collapsed, onMenuClick, onExpandClick }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { admin, logout } = useAdminAuth();
  const [notificationAnchor, setNotificationAnchor] = useState(null);
  const [profileAnchor, setProfileAnchor] = useState(null);
  const [notifications, setNotifications] = useState(adminNotifications);

  const current = ADMIN_NAV.find((item) => (item.end ? pathname === item.to : pathname.startsWith(item.to)));
  const title = current?.label ?? "Overview";
  const unread = notifications.filter((item) => item.unread).length;

  const markAllRead = () =>
    setNotifications((items) => items.map((item) => ({ ...item, unread: false })));

  const handleLogout = () => {
    setProfileAnchor(null);
    logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <Box
      component="header"
      sx={{
        position: "sticky",
        top: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        height: 68,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        px: { xs: 2, sm: 3, lg: 4 },
        bgcolor: "rgba(255,255,255,0.88)",
        backdropFilter: "blur(12px)",
        borderBottom: `1px solid ${tokens.border}`,
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1.25} sx={{ minWidth: 0 }}>
        <IconButton
          onClick={onMenuClick}
          aria-label="Open admin navigation"
          sx={{ display: { xs: "inline-flex", md: "none" } }}
        >
          <MenuIcon size={20} />
        </IconButton>
        {collapsed && (
          <Tooltip title="Expand sidebar">
            <IconButton
              onClick={onExpandClick}
              aria-label="Expand sidebar"
              sx={{ display: { xs: "none", md: "inline-flex" } }}
            >
              <PanelLeft size={19} />
            </IconButton>
          </Tooltip>
        )}
        <Box sx={{ minWidth: 0 }}>
          <Stack
            direction="row"
            alignItems="center"
            spacing={0.5}
            sx={{ display: { xs: "none", sm: "flex" } }}
          >
            <Typography sx={{ fontSize: 12, color: "#8A97B5" }}>Administration</Typography>
            <ChevronRight size={12} color="#B3BDD2" />
            <Typography sx={{ fontSize: 12, color: "#8A97B5" }} noWrap>
              {title}
            </Typography>
          </Stack>
          <Typography
            noWrap
            sx={{
              fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
              fontWeight: 700,
              fontSize: { xs: 16, sm: 17 },
              letterSpacing: "-0.02em",
              lineHeight: 1.3,
            }}
          >
            {title}
          </Typography>
        </Box>
      </Stack>

      <Stack direction="row" alignItems="center" spacing={{ xs: 0.5, sm: 1.25 }}>
        <ButtonBase
          component={NavLink}
          to="/dashboard"
          sx={{
            display: { xs: "none", lg: "inline-flex" },
            alignItems: "center",
            gap: 0.75,
            px: 1.25,
            py: 0.75,
            borderRadius: 2,
            fontSize: 12.5,
            fontWeight: 500,
            color: "#4B5875",
            border: `1px solid ${tokens.border}`,
            "&:hover": { bgcolor: "#F6F8FD", color: tokens.ink },
          }}
        >
          Student workspace
          <ExternalLink size={13} />
        </ButtonBase>

        <Tooltip title="Notifications">
          <IconButton
            onClick={(event) => setNotificationAnchor(event.currentTarget)}
            aria-label={`Notifications, ${unread} unread`}
            sx={{ color: "#586684" }}
          >
            <Badge
              badgeContent={unread}
              color="primary"
              sx={{ "& .MuiBadge-badge": { fontSize: 10, height: 16, minWidth: 16 } }}
            >
              <Bell size={19} />
            </Badge>
          </IconButton>
        </Tooltip>

        <Button
          onClick={(event) => setProfileAnchor(event.currentTarget)}
          aria-label="Open admin profile menu"
          sx={{
            minWidth: 0,
            p: 0.5,
            pl: { sm: 0.75 },
            pr: { sm: 1.25 },
            borderRadius: 99,
            border: `1px solid ${tokens.border}`,
            gap: 1,
            color: tokens.ink,
            "&:hover": { bgcolor: "#F6F8FD" },
          }}
        >
          <Avatar
            sx={{
              width: 30,
              height: 30,
              background: "linear-gradient(140deg, #7A5AF8 0%, #5D78FF 100%)",
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {admin?.initials ?? "PA"}
          </Avatar>
          <Typography sx={{ display: { xs: "none", sm: "block" }, fontSize: 13, fontWeight: 600 }}>
            {admin?.firstName ?? "Admin"}
          </Typography>
        </Button>
      </Stack>

      <Menu
        anchorEl={notificationAnchor}
        open={Boolean(notificationAnchor)}
        onClose={() => setNotificationAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{ sx: { width: 340, mt: 1, borderRadius: 3, border: `1px solid ${tokens.border}` } }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2, py: 1.25 }}>
          <Typography sx={{ fontSize: 13.5, fontWeight: 700 }}>Platform notifications</Typography>
          {unread > 0 && (
            <Button size="small" onClick={markAllRead} startIcon={<CheckCheck size={14} />} sx={{ fontSize: 12 }}>
              Mark all read
            </Button>
          )}
        </Stack>
        <Divider />
        {notifications.map((item) => (
          <MenuItem
            key={item.id}
            onClick={() => {
              setNotifications((items) =>
                items.map((entry) => (entry.id === item.id ? { ...entry, unread: false } : entry))
              );
              setNotificationAnchor(null);
            }}
            sx={{ py: 1.25, px: 2, alignItems: "flex-start", whiteSpace: "normal" }}
          >
            <Box
              aria-hidden
              sx={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                bgcolor: item.unread ? "#5D78FF" : "#D3DAE9",
                mt: 0.8,
                mr: 1.5,
                flexShrink: 0,
              }}
            />
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: 13, fontWeight: item.unread ? 600 : 500 }}>{item.title}</Typography>
              <Typography sx={{ fontSize: 12, color: tokens.textMuted, lineHeight: 1.5, mt: 0.25 }}>
                {item.detail} · {item.time}
              </Typography>
            </Box>
          </MenuItem>
        ))}
      </Menu>

      <Menu
        anchorEl={profileAnchor}
        open={Boolean(profileAnchor)}
        onClose={() => setProfileAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{ sx: { width: 262, mt: 1, borderRadius: 3, border: `1px solid ${tokens.border}` } }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography sx={{ fontSize: 13.5, fontWeight: 700 }}>{admin?.name}</Typography>
          <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>{admin?.email}</Typography>
          <Typography sx={{ fontSize: 11, color: tokens.violet, fontWeight: 600, mt: 0.5 }}>
            Role: platform admin
          </Typography>
        </Box>
        <Divider />
        <MenuItem
          onClick={() => {
            setProfileAnchor(null);
            navigate("/admin/settings");
          }}
          sx={{ fontSize: 13, py: 1, gap: 1 }}
        >
          <Settings size={15} /> Account settings
        </MenuItem>
        <MenuItem
          onClick={() => {
            setProfileAnchor(null);
            navigate("/dashboard");
          }}
          sx={{ fontSize: 13, py: 1, gap: 1 }}
        >
          <ExternalLink size={15} /> Student workspace
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout} sx={{ fontSize: 13, py: 1, gap: 1, color: tokens.danger }}>
          <LogOut size={15} /> Log out
        </MenuItem>
      </Menu>
    </Box>
  );
}
