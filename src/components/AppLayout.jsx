import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { tokens } from "../theme";

const STORAGE_KEY = "careerai:sidebar-collapsed";

export default function AppLayout() {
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
      /* storage may be unavailable in private contexts */
    }
  }, [collapsed]);

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: tokens.background }}>
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onCollapse={() => setCollapsed(true)}
      />
      <Box sx={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <Topbar
          collapsed={collapsed}
          onMenuClick={() => setMobileOpen(true)}
          onExpandClick={() => setCollapsed(false)}
        />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            width: "100%",
            maxWidth: 1280,
            mx: "auto",
            px: { xs: 2, sm: 3, lg: 4 },
            py: { xs: 2.5, sm: 3.5 },
          }}
        >
          <Outlet />
        </Box>
        <Box
          component="footer"
          sx={{
            px: { xs: 2, sm: 3, lg: 4 },
            pb: 3,
            pt: 1,
            maxWidth: 1280,
            width: "100%",
            mx: "auto",
          }}
        >
          <Typography sx={{ fontSize: 12, color: "#8A97B5" }}>
            CareerAI · Demo workspace with sample data until the backend is connected.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
