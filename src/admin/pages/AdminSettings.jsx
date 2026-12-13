import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Divider,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import { BellRing, LockKeyhole, Save, ShieldCheck, UserRound } from "lucide-react";
import DashboardCard from "../../components/DashboardCard";
import { tokens } from "../../theme";
import AdminPageHeader from "../components/AdminPageHeader";
import useAdminToast from "../components/AdminToast";
import { useAdminAuth } from "../context/AdminAuthContext";
import { changeAdminPassword, saveAdminSettings } from "../services/adminService";
import { demoAdminCredentials } from "../services/adminMockData";

export default function AdminSettings() {
  const { admin } = useAdminAuth();
  const { notify, toastElement } = useAdminToast();
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    name: admin?.name ?? "Priya Menon",
    email: admin?.email ?? demoAdminCredentials.email,
    role: "Platform Admin",
    department: "Career Operations",
  });
  const [notifications, setNotifications] = useState({
    newStudents: true,
    issues: true,
    weeklyReport: true,
    productUpdates: false,
  });
  const [security, setSecurity] = useState({
    twoFactor: false,
    loginAlerts: true,
    sessionTimeout: "8 hours",
  });
  const [password, setPassword] = useState({ current: "", next: "", confirm: "" });
  const [passwordError, setPasswordError] = useState("");

  const handleSave = async (event) => {
    event.preventDefault();
    if (!profile.name.trim() || !profile.email.trim()) {
      notify("Name and email are required", "error");
      return;
    }
    setSaving(true);
    try {
      await saveAdminSettings({ profile, notifications, security });
      notify("Settings saved");
    } catch (err) {
      notify(err.message || "Could not save settings", "error");
    } finally {
      setSaving(false);
    }
  };

  const handlePassword = async (event) => {
    event.preventDefault();
    setPasswordError("");
    if (!password.current || !password.next || !password.confirm) {
      setPasswordError("Complete all three password fields.");
      return;
    }
    if (password.next.length < 8) {
      setPasswordError("The new password must be at least 8 characters.");
      return;
    }
    if (password.next !== password.confirm) {
      setPasswordError("The new passwords do not match.");
      return;
    }
    try {
      await changeAdminPassword({
        currentPassword: password.current,
        newPassword: password.next,
      });
      setPassword({ current: "", next: "", confirm: "" });
      notify("Password updated");
    } catch (error) {
      setPasswordError(error.message || "Could not change the password.");
    }
  };

  return (
    <Stack spacing={3}>
      <AdminPageHeader
        title="Admin settings"
        subtitle="Manage your admin profile, notification preferences and session security. Changes are saved to your account."
      />

      <Alert
        severity="info"
        icon={<ShieldCheck size={18} />}
        sx={{ borderRadius: 3, fontSize: 12.5 }}
      >
        The frontend route guard is a convenience only. The Express API must check the admin role on
        every request before this console is deployed.
      </Alert>

      <Box component="form" onSubmit={handleSave} sx={{ display: "grid", gap: 3 }}>
        <DashboardCard title="Admin profile" icon={<UserRound size={17} />}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2,
            }}
          >
            <TextField
              label="Full name"
              size="small"
              value={profile.name}
              onChange={(event) => setProfile((form) => ({ ...form, name: event.target.value }))}
            />
            <TextField
              label="Work email"
              type="email"
              size="small"
              value={profile.email}
              onChange={(event) => setProfile((form) => ({ ...form, email: event.target.value }))}
            />
            <TextField label="Role" size="small" value={profile.role} disabled />
            <TextField
              label="Department"
              size="small"
              value={profile.department}
              onChange={(event) => setProfile((form) => ({ ...form, department: event.target.value }))}
            />
          </Box>
          <Typography sx={{ fontSize: 11.5, color: tokens.textMuted, mt: 2 }}>
            Role changes are controlled by the backend. This field is read-only.
          </Typography>
        </DashboardCard>

        <DashboardCard title="Notifications" icon={<BellRing size={17} />}>
          <Stack spacing={0.75}>
            {[
              ["newStudents", "New student registrations", "Email me when a student creates an account."],
              ["issues", "Reported issues", "Alert me when a student reports a problem."],
              ["weeklyReport", "Weekly platform summary", "Send usage and analysis metrics every Monday."],
              ["productUpdates", "Product and content updates", "News about roadmap and role catalogue changes."],
            ].map(([key, label, helper]) => (
              <Stack
                key={key}
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ py: 1, gap: 2 }}
              >
                <Box>
                  <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#3E4C69" }}>{label}</Typography>
                  <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>{helper}</Typography>
                </Box>
                <Switch
                  checked={notifications[key]}
                  onChange={(event) =>
                    setNotifications((form) => ({ ...form, [key]: event.target.checked }))
                  }
                  inputProps={{ "aria-label": label }}
                />
              </Stack>
            ))}
          </Stack>
        </DashboardCard>

        <DashboardCard title="Security" icon={<LockKeyhole size={17} />}>
          <Stack spacing={0.5}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ py: 1, gap: 2 }}>
              <Box>
                <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#3E4C69" }}>
                  Two-factor authentication
                </Typography>
                <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>
                  Require a one-time code when an admin signs in. UI preview only.
                </Typography>
              </Box>
              <Switch
                checked={security.twoFactor}
                onChange={(event) => setSecurity((form) => ({ ...form, twoFactor: event.target.checked }))}
                inputProps={{ "aria-label": "Two-factor authentication" }}
              />
            </Stack>
            <Divider />
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ py: 1.25, gap: 2 }}>
              <Box>
                <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#3E4C69" }}>Login alerts</Typography>
                <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>
                  Email me when this account signs in from a new device.
                </Typography>
              </Box>
              <Switch
                checked={security.loginAlerts}
                onChange={(event) => setSecurity((form) => ({ ...form, loginAlerts: event.target.checked }))}
                inputProps={{ "aria-label": "Login alerts" }}
              />
            </Stack>
            <Divider />
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "stretch", sm: "center" }}
              spacing={1.5}
              sx={{ py: 1.5 }}
            >
              <Box>
                <Typography sx={{ fontSize: 13.5, fontWeight: 500, color: "#3E4C69" }}>Session timeout</Typography>
                <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>
                  Sign admins out after a period of inactivity.
                </Typography>
              </Box>
              <TextField
                select
                size="small"
                value={security.sessionTimeout}
                onChange={(event) => setSecurity((form) => ({ ...form, sessionTimeout: event.target.value }))}
                sx={{ minWidth: 170 }}
              >
                {["1 hour", "4 hours", "8 hours", "24 hours"].map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
          </Stack>
        </DashboardCard>

        <Stack direction="row" justifyContent="flex-end">
          <Button type="submit" variant="contained" startIcon={<Save size={15} />} disabled={saving}>
            {saving ? "Saving…" : "Save settings"}
          </Button>
        </Stack>
      </Box>

      <DashboardCard title="Change password" icon={<LockKeyhole size={17} />}>
        <Box component="form" onSubmit={handlePassword} noValidate>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0,1fr))" },
              gap: 2,
            }}
          >
            <TextField
              label="Current password"
              type="password"
              size="small"
              autoComplete="current-password"
              value={password.current}
              onChange={(event) => setPassword((form) => ({ ...form, current: event.target.value }))}
            />
            <TextField
              label="New password"
              type="password"
              size="small"
              autoComplete="new-password"
              value={password.next}
              onChange={(event) => setPassword((form) => ({ ...form, next: event.target.value }))}
            />
            <TextField
              label="Confirm new password"
              type="password"
              size="small"
              autoComplete="new-password"
              value={password.confirm}
              onChange={(event) => setPassword((form) => ({ ...form, confirm: event.target.value }))}
            />
          </Box>
          {passwordError && (
            <Typography sx={{ fontSize: 12, color: tokens.danger, mt: 1.5 }}>{passwordError}</Typography>
          )}
          <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2} sx={{ mt: 2 }}>
            <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>
              Use at least 8 characters with a number and a symbol.
            </Typography>
            <Button type="submit" variant="outlined" sx={{ flexShrink: 0 }}>
              Update password
            </Button>
          </Stack>
        </Box>
      </DashboardCard>

      {toastElement}
    </Stack>
  );
}
