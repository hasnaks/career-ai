import { useState } from "react";
import {
  AppBar,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  IconButton,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import { ArrowRight, Menu as MenuIcon, X } from "lucide-react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import Logo from "./Logo";
import { tokens } from "../theme";

const LINKS = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "For students", href: "#why-careerai" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      <AppBar
        position="sticky"
        color="transparent"
        elevation={0}
        sx={{
          backdropFilter: "blur(12px)",
          bgcolor: "rgba(251,252,255,0.85)",
          borderBottom: `1px solid ${tokens.border}`,
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ minHeight: 68, gap: 2 }}>
            <Logo />

            <Stack
              direction="row"
              spacing={0.5}
              sx={{ ml: 3, display: { xs: "none", md: "flex" } }}
              component="nav"
              aria-label="Landing navigation"
            >
              {LINKS.map((link) => (
                <Button
                  key={link.href}
                  component="a"
                  href={link.href}
                  sx={{ color: "#4B5875", fontSize: 13.5, px: 1.5, "&:hover": { color: tokens.primary } }}
                >
                  {link.label}
                </Button>
              ))}
            </Stack>

            <Box sx={{ flexGrow: 1 }} />

            <Stack direction="row" spacing={1} alignItems="center" sx={{ display: { xs: "none", sm: "flex" } }}>
              <Button
                onClick={() => navigate("/login")}
                sx={{ color: "#3E4C69", fontSize: 13.5 }}
              >
                Sign in
              </Button>
              <Button
                variant="contained"
                endIcon={<ArrowRight size={16} />}
                onClick={() => navigate("/login")}
              >
                Get started
              </Button>
            </Stack>

            <IconButton
              onClick={() => setOpen(true)}
              aria-label="Open navigation"
              sx={{ display: { xs: "inline-flex", sm: "none" }, color: tokens.ink }}
            >
              <MenuIcon size={22} />
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>

      <Drawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        PaperProps={{ sx: { width: 300, borderRadius: 0 } }}
      >
        <Box sx={{ p: 2.5, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Logo />
          <IconButton onClick={() => setOpen(false)} aria-label="Close navigation">
            <X size={20} />
          </IconButton>
        </Box>
        <Divider />
        <Stack sx={{ p: 2.5 }} spacing={0.5}>
          {LINKS.map((link) => (
            <Button
              key={link.href}
              component="a"
              href={link.href}
              onClick={() => setOpen(false)}
              sx={{ justifyContent: "flex-start", color: tokens.ink, py: 1.25 }}
            >
              {link.label}
            </Button>
          ))}
          <Button
            component={RouterLink}
            to="/login"
            sx={{ justifyContent: "flex-start", color: tokens.ink, py: 1.25 }}
          >
            Sign in
          </Button>
        </Stack>
        <Box sx={{ px: 2.5, mt: "auto", pb: 3 }}>
          <Button
            fullWidth
            variant="contained"
            endIcon={<ArrowRight size={16} />}
            onClick={() => {
              setOpen(false);
              navigate("/login");
            }}
          >
            Get started
          </Button>
          <Typography sx={{ mt: 2, fontSize: 11.5, color: tokens.textMuted, textAlign: "center" }}>
            Free for students · No credit card required
          </Typography>
        </Box>
      </Drawer>
    </>
  );
}
