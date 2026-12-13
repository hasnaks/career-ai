import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import { Outlet, useLocation } from "react-router-dom";
import AdminSidebar from "../components/AdminSidebar";
import AdminNavbar from "../components/AdminNavbar";
import { tokens } from "../../theme";

const STORAGE_KEY = "careerai:admin-sidebar-collapsed";

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(collapsed));
    } catch {
      /* storage may be unavailable */
    }
  }, [collapsed]);

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: tokens.background }}>
      <AdminSidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onCollapse={() => setCollapsed(true)}
      />
      <Box sx={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <AdminNavbar
          collapsed={collapsed}
          onMenuClick={() => setMobileOpen(true)}
          onExpandClick={() => setCollapsed(false)}
        />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            width: "100%",
            maxWidth: 1440,
            mx: "auto",
            px: { xs: 2, sm: 3, lg: 4 },
            py: { xs: 2.5, sm: 3.5 },
          }}
        >
          <Outlet />
        </Box>
        <Box
          component="footer"
          sx={{ px: { xs: 2, sm: 3, lg: 4 }, pb: 3, pt: 1, maxWidth: 1440, width: "100%", mx: "auto" }}
        >
          <Typography sx={{ fontSize: 12, color: "#8A97B5" }}>
            CareerAI Administration · Live records from MongoDB. Seed data is for development only.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
