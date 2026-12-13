import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  ArrowRight,
  BarChart3,
  Eye,
  EyeOff,
  Layers,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Link as RouterLink, Navigate, useLocation, useNavigate } from "react-router-dom";
import Logo from "../../components/Logo";
import { tokens } from "../../theme";
import { useAdminAuth } from "../context/AdminAuthContext";
import { demoAdminCredentials } from "../services/adminMockData";

const HIGHLIGHTS = [
  { icon: Users, label: "Student management", detail: "Accounts, status and activity in one place." },
  { icon: BarChart3, label: "Platform analytics", detail: "Resume and career trends from real data." },
  { icon: Layers, label: "Content control", detail: "Roles, roadmaps and learning resources." },
];

export default function AdminLogin() {
  const { login, isAuthenticated } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || "/admin";

  if (isAuthenticated) return <Navigate to={redirectTo} replace />;

  const handleChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    if (error) setError("");
  };

  const fillDemo = () => {
    setForm({ ...demoAdminCredentials });
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.email.trim() || !form.password) {
      setError("Enter the admin email and password.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await login(form);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || "Sign-in failed. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", display: "flex", bgcolor: tokens.background }}>
      {/* Brand panel */}
      <Box
        sx={{
          display: { xs: "none", lg: "flex" },
          flexDirection: "column",
          justifyContent: "space-between",
          width: "46%",
          maxWidth: 620,
          bgcolor: tokens.navy,
          color: "#fff",
          p: { lg: 5, xl: 6 },
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box
          aria-hidden
          sx={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(600px 320px at 90% 0%, rgba(122,90,248,0.32), transparent 62%), radial-gradient(500px 300px at 0% 100%, rgba(36,71,240,0.28), transparent 60%)",
          }}
        />
        <Box sx={{ position: "relative" }}>
          <Logo light to="/admin/login" />
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 0.75,
              mt: 5,
              px: 1.25,
              py: 0.5,
              borderRadius: 99,
              border: "1px solid rgba(255,255,255,0.16)",
              bgcolor: "rgba(255,255,255,0.06)",
              fontSize: 11.5,
              fontWeight: 600,
              color: "#C9D4F2",
            }}
          >
            <ShieldCheck size={13} /> Administration console
          </Box>
          <Typography
            component="h1"
            sx={{
              fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
              fontWeight: 800,
              fontSize: { lg: 34, xl: 40 },
              lineHeight: 1.14,
              letterSpacing: "-0.03em",
              mt: 2.5,
              maxWidth: 430,
            }}
          >
            Run the platform behind every student career plan.
          </Typography>
          <Typography sx={{ mt: 2, fontSize: 14.5, color: "#A9B6D6", maxWidth: 420, lineHeight: 1.7 }}>
            Monitor usage, review resume insights and keep the role catalogue current — from one
            focused workspace.
          </Typography>
        </Box>

        <Stack spacing={2.25} sx={{ position: "relative", mt: 5 }}>
          {HIGHLIGHTS.map(({ icon: Icon, label, detail }) => (
            <Stack key={label} direction="row" spacing={1.75} alignItems="flex-start">
              <Box
                aria-hidden
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: "10px",
                  bgcolor: "rgba(255,255,255,0.07)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "#A5B4FF",
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                <Icon size={17} />
              </Box>
              <Box>
                <Typography sx={{ fontSize: 13.5, fontWeight: 600 }}>{label}</Typography>
                <Typography sx={{ fontSize: 12.5, color: "#93A0BE", mt: 0.25 }}>{detail}</Typography>
              </Box>
            </Stack>
          ))}
        </Stack>

        <Typography sx={{ position: "relative", fontSize: 11.5, color: "#71809F", mt: 5 }}>
          Demo build. No real student records are shown.
        </Typography>
      </Box>

      {/* Form panel */}
      <Box
        sx={{
          flexGrow: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          px: { xs: 2, sm: 4 },
          py: 5,
        }}
      >
        <Box sx={{ width: "100%", maxWidth: 412 }}>
          <Box sx={{ display: { xs: "block", lg: "none" }, mb: 3 }}>
            <Logo to="/admin/login" />
          </Box>

          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
            <LockKeyhole size={16} color={tokens.violet} />
            <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.14em", color: "#7C89A6" }}>
              ADMIN SIGN IN
            </Typography>
          </Stack>
          <Typography variant="h4" sx={{ fontSize: 27, mb: 0.75 }}>
            Welcome back
          </Typography>
          <Typography sx={{ fontSize: 13.5, color: tokens.textMuted, mb: 3 }}>
            Use your administrator account to open the console.
          </Typography>

          {error && (
            <Alert severity="error" sx={{ borderRadius: 2.5, mb: 2.5, fontSize: 13 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Stack spacing={2}>
              <TextField
                label="Admin email"
                type="email"
                value={form.email}
                onChange={handleChange("email")}
                autoComplete="username"
                size="small"
                fullWidth
                InputProps={{ sx: { borderRadius: 2 } }}
              />
              <TextField
                label="Password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={handleChange("password")}
                autoComplete="current-password"
                size="small"
                fullWidth
                InputProps={{
                  sx: { borderRadius: 2 },
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() => setShowPassword((value) => !value)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        edge="end"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Stack>

            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 1 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={remember}
                    onChange={(event) => setRemember(event.target.checked)}
                  />
                }
                label={<Typography sx={{ fontSize: 12.5 }}>Keep me signed in</Typography>}
              />
              <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>Session expires in 8h</Typography>
            </Stack>

            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={submitting}
              endIcon={submitting ? null : <ArrowRight size={16} />}
              sx={{ mt: 2.5, py: 1.35 }}
            >
              {submitting ? <CircularProgress size={20} color="inherit" /> : "Sign in to console"}
            </Button>
          </Box>

          <Box
            sx={{
              mt: 3,
              p: 1.75,
              borderRadius: 2.5,
              border: `1px dashed ${tokens.border}`,
              bgcolor: "#fff",
            }}
          >
            <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mb: 0.75 }}>
              <Sparkles size={14} color={tokens.violet} />
              <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#4B5875" }}>
                Demo credentials
              </Typography>
            </Stack>
            <Typography sx={{ fontSize: 12, color: tokens.textMuted, lineHeight: 1.7 }}>
              {demoAdminCredentials.email} · {demoAdminCredentials.password}
            </Typography>
            <Button size="small" onClick={fillDemo} sx={{ mt: 0.5, px: 0.25, fontSize: 12 }}>
              Fill demo credentials
            </Button>
          </Box>

          <Typography sx={{ fontSize: 12, color: tokens.textMuted, mt: 3 }}>
            Student?{" "}
            <Box component={RouterLink} to="/login" sx={{ color: tokens.primary, fontWeight: 600 }}>
              Go to student sign-in
            </Box>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
