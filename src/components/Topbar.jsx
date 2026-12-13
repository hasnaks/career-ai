import { useState } from "react";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  IconButton,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { Bell, ChevronRight, LogOut, Menu as MenuIcon, PanelLeft, CheckCheck } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { tokens } from "../theme";
import { useCareer } from "../context/CareerContext";
import { useStudentAuth } from "../context/StudentAuthContext";
import { notifications as seedNotifications } from "../services/mockData";
import { NAV_ITEMS } from "./Sidebar";

const PAGE_LABELS = {
  "/dashboard": "Dashboard",
  "/resume-upload": "Resume Analyzer",
  "/analysis": "Analysis Results",
  "/skill-gap": "Skill Gap Analysis",
  "/career-recommendations": "Career Recommendations",
  "/learning-roadmap": "Learning Roadmap",
};

export default function Topbar({ collapsed, onMenuClick, onExpandClick }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { profile } = useCareer();
  const { logout } = useStudentAuth();
  const [notificationAnchor, setNotificationAnchor] = useState(null);
  const [profileAnchor, setProfileAnchor] = useState(null);
  const [notifications, setNotifications] = useState(seedNotifications);

  const unread = notifications.filter((item) => item.unread).length;
  const title = PAGE_LABELS[pathname] ?? "Dashboard";

  const markAllRead = () =>
    setNotifications((items) => items.map((item) => ({ ...item, unread: false })));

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
        bgcolor: "rgba(255,255,255,0.86)",
        backdropFilter: "blur(12px)",
        borderBottom: `1px solid ${tokens.border}`,
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1.25} sx={{ minWidth: 0 }}>
        <IconButton
          onClick={onMenuClick}
          aria-label="Open navigation"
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
            <Typography sx={{ fontSize: 12, color: "#8A97B5" }}>Workspace</Typography>
            <ChevronRight size={12} color="#B3BDD2" />
            <Typography sx={{ fontSize: 12, color: "#8A97B5" }}>{title}</Typography>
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
          aria-label="Open profile menu"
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
              bgcolor: tokens.navy,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {profile.initials}
          </Avatar>
          <Typography sx={{ display: { xs: "none", sm: "block" }, fontSize: 13, fontWeight: 600 }}>
            {profile.firstName}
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
          <Typography sx={{ fontSize: 13.5, fontWeight: 700 }}>Notifications</Typography>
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
              if (item.id === "n1") navigate("/analysis");
              if (item.id === "n2") navigate("/skill-gap");
              if (item.id === "n3") navigate("/learning-roadmap");
            }}
            sx={{ py: 1.25, px: 2, alignItems: "flex-start", whiteSpace: "normal" }}
          >
            <Box
              aria-hidden
              sx={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                bgcolor: item.unread ? tokens.primary : "#D3DAE9",
                mt: 0.8,
                mr: 1.5,
                flexShrink: 0,
              }}
            />
            <ListItemText
              primary={item.title}
              secondary={`${item.detail} · ${item.time}`}
              primaryTypographyProps={{ fontSize: 13, fontWeight: item.unread ? 600 : 500 }}
              secondaryTypographyProps={{ fontSize: 12, sx: { mt: 0.25, lineHeight: 1.5 } }}
            />
          </MenuItem>
        ))}
      </Menu>

      <Menu
        anchorEl={profileAnchor}
        open={Boolean(profileAnchor)}
        onClose={() => setProfileAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{ sx: { width: 260, mt: 1, borderRadius: 3, border: `1px solid ${tokens.border}` } }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography sx={{ fontSize: 13.5, fontWeight: 700 }}>{profile.name}</Typography>
          <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>{profile.email}</Typography>
        </Box>
        <Divider />
        {NAV_ITEMS.slice(0, 3).map((item) => (
          <MenuItem
            key={item.to}
            onClick={() => {
              setProfileAnchor(null);
              navigate(item.to);
            }}
            sx={{ fontSize: 13, py: 1 }}
          >
            {item.label}
          </MenuItem>
        ))}
        <Divider />
        <MenuItem
          onClick={() => {
            setProfileAnchor(null);
            navigate("/");
          }}
          sx={{ fontSize: 13, py: 1, color: tokens.textMuted }}
        >
          Back to website
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={() => {
            setProfileAnchor(null);
            logout();
            navigate("/login", { replace: true });
          }}
          sx={{ fontSize: 13, py: 1, gap: 1, color: tokens.danger }}
        >
          <LogOut size={15} /> Log out
        </MenuItem>
      </Menu>
    </Box>
  );
}
