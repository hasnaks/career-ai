import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Container,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Eye,
  EyeOff,
  Route as RouteIcon,
  Sparkles,
  Target,
} from "lucide-react";
import { Link as RouterLink, Navigate, useLocation, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import { tokens } from "../theme";
import { useStudentAuth } from "../context/StudentAuthContext";
import { demoStudentCredentials } from "../services/authService";

const HIGHLIGHTS = [
  { icon: Target, label: "See your real skill gaps", detail: "Matched against roles you actually want." },
  { icon: Compass, label: "Follow ranked career matches", detail: "Know which roles fit your skills today." },
  { icon: RouteIcon, label: "Work a clear roadmap", detail: "Close the highest-impact gaps first." },
];

const BENEFITS = [
  "Role-specific resume feedback",
  "Matched and missing skills in one view",
  "A learning plan with weekly projects",
];

export default function Login() {
  const { login, isAuthenticated } = useStudentAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || "/dashboard";

  if (isAuthenticated) return <Navigate to={redirectTo} replace />;

  const handleChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    if (error) setError("");
  };

  const fillDemo = () => {
    setForm({ ...demoStudentCredentials });
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.email.trim() || !form.password) {
      setError("Enter your email and password.");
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
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#FBFCFE",
        background:
          "radial-gradient(760px 420px at 92% -8%, rgba(122,90,248,0.12), transparent 62%), radial-gradient(680px 400px at 4% 8%, rgba(36,71,240,0.09), transparent 60%), #FBFCFE",
      }}
    >
      <Container maxWidth="lg" sx={{ py: 2.5 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Logo />
          <Button
            component={RouterLink}
            to="/"
            size="small"
            startIcon={<ArrowLeft size={15} />}
            sx={{ color: tokens.textMuted, fontSize: 12.5 }}
          >
            Back to website
          </Button>
        </Stack>
      </Container>

      <Container maxWidth="md" sx={{ flexGrow: 1, display: "flex", alignItems: "center", py: { xs: 3, md: 5 } }}>
        <Box
          sx={{
            width: "100%",
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "minmax(0, 0.95fr) minmax(0, 1fr)" },
            bgcolor: "#fff",
            border: `1px solid ${tokens.border}`,
            borderRadius: 4.5,
            overflow: "hidden",
            boxShadow: "0 30px 70px -50px rgba(15,27,51,0.45)",
          }}
        >
          {/* Information panel */}
          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 4,
              p: 4,
              background:
                "radial-gradient(420px 260px at 100% 0%, rgba(122,90,248,0.3), transparent 62%), linear-gradient(165deg, #12244A 0%, #0B1930 100%)",
              color: "#fff",
            }}
          >
            <Box>
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.75,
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
                <Sparkles size={13} /> Student workspace
              </Box>
              <Typography
                sx={{
                  fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
                  fontWeight: 800,
                  fontSize: 27,
                  lineHeight: 1.2,
                  letterSpacing: "-0.03em",
                  mt: 2.5,
                }}
              >
                Your career plan is waiting.
              </Typography>
              <Typography sx={{ mt: 1.5, fontSize: 13.5, color: "#A9B6D6", lineHeight: 1.7 }}>
                Sign in to see your resume score, best-fit roles and the next steps on your roadmap.
              </Typography>
            </Box>

            <Stack spacing={2.25}>
              {HIGHLIGHTS.map(({ icon: Icon, label, detail }) => (
                <Stack key={label} direction="row" spacing={1.5} alignItems="flex-start">
                  <Box
                    aria-hidden
                    sx={{
                      width: 34,
                      height: 34,
                      borderRadius: "10px",
                      bgcolor: "rgba(255,255,255,0.07)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      color: "#A5B4FF",
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={16} />
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{label}</Typography>
                    <Typography sx={{ fontSize: 12, color: "#93A0BE", mt: 0.25 }}>{detail}</Typography>
                  </Box>
                </Stack>
              ))}
            </Stack>

            <Typography sx={{ fontSize: 11.5, color: "#71809F" }}>
              Demo build · sample data only
            </Typography>
          </Box>

          {/* Form panel */}
          <Box sx={{ p: { xs: 3, sm: 4 } }}>
            <Typography sx={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.14em", color: "#7C89A6" }}>
              STUDENT SIGN IN
            </Typography>
            <Typography variant="h4" sx={{ fontSize: 25, mt: 0.75, mb: 0.5 }}>
              Welcome back
            </Typography>
            <Typography sx={{ fontSize: 13, color: tokens.textMuted, mb: 2.75 }}>
              Use your student account to open your workspace.
            </Typography>

            {error && (
              <Alert severity="error" sx={{ borderRadius: 2.5, mb: 2.25, fontSize: 13 }}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} noValidate>
              <Stack spacing={2}>
                <TextField
                  label="Student email"
                  type="email"
                  value={form.email}
                  onChange={handleChange("email")}
                  autoComplete="username"
                  size="small"
                  fullWidth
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
                <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>Demo session</Typography>
              </Stack>

              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={submitting}
                endIcon={submitting ? null : <ArrowRight size={16} />}
                sx={{ mt: 2.25, py: 1.3 }}
              >
                {submitting ? <CircularProgress size={20} color="inherit" /> : "Sign in"}
              </Button>
            </Box>

            <Stack spacing={0.75} sx={{ mt: 2.25 }}>
              {BENEFITS.map((item) => (
                <Stack key={item} direction="row" spacing={1} alignItems="center">
                  <Box
                    aria-hidden
                    sx={{
                      width: 16,
                      height: 16,
                      borderRadius: "50%",
                      bgcolor: "#ECFDF5",
                      color: tokens.success,
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Check size={10} strokeWidth={3} />
                  </Box>
                  <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>{item}</Typography>
                </Stack>
              ))}
            </Stack>

            <Box
              sx={{
                mt: 2.75,
                p: 1.5,
                borderRadius: 2.5,
                border: `1px dashed ${tokens.border}`,
                bgcolor: "#FBFCFE",
              }}
            >
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#4B5875", letterSpacing: "0.04em" }}>
                DEMO STUDENT ACCOUNT
              </Typography>
              <Typography sx={{ fontSize: 12, color: tokens.textMuted, mt: 0.4, lineHeight: 1.65 }}>
                {demoStudentCredentials.email} · {demoStudentCredentials.password}
              </Typography>
              <Button size="small" onClick={fillDemo} sx={{ mt: 0.25, px: 0.25, fontSize: 12 }}>
                Fill demo credentials
              </Button>
            </Box>

            <Divider sx={{ my: 2.25 }} />

            <Typography sx={{ fontSize: 12.5, color: tokens.textMuted }}>
              Administrator?{" "}
              <Link component={RouterLink} to="/admin/login" sx={{ fontWeight: 600, color: tokens.violet }}>
                Open the admin sign-in
              </Link>
            </Typography>
          </Box>
        </Box>
      </Container>

      <Container maxWidth="lg" sx={{ pb: 3 }}>
        <Typography sx={{ fontSize: 11.5, color: "#8A97B5", textAlign: "center" }}>
          CareerAI · Student access is separate from the admin console.
        </Typography>
      </Container>
    </Box>
  );
}
