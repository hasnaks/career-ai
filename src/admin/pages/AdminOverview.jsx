import { Avatar, Box, Button, Chip, Divider, Stack, Typography } from "@mui/material";
import {
  AlertTriangle,
  ArrowRight,
  Download,
  FileText,
  Layers,
  MessageSquareText,
  Target,
  UserPlus,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import DashboardCard from "../../components/DashboardCard";
import { tokens } from "../../theme";
import AdminPageHeader from "../components/AdminPageHeader";
import StatCard from "../components/StatCard";
import AdminTable from "../components/AdminTable";
import useAdminData from "../hooks/useAdminData";
import useAdminToast from "../components/AdminToast";
import { getOverview } from "../services/adminService";
import exportCsv from "../utils/exportCsv";
import { formatDate } from "../../utils/matching";

const CHART_TOOLTIP = {
  contentStyle: {
    borderRadius: 10,
    border: `1px solid ${tokens.border}`,
    fontSize: 12,
    boxShadow: "0 10px 24px -18px rgba(15,27,51,0.5)",
  },
};

const ACTIVITY_ICONS = {
  resume: FileText,
  skills: Target,
  content: Layers,
  account: UserPlus,
  issue: AlertTriangle,
  feedback: MessageSquareText,
};

const STATUS_CHIP = {
  active: { label: "Active", bg: "#ECFDF5", color: "#0B7252" },
  inactive: { label: "Inactive", bg: "#F4F6FC", color: "#5A6685" },
  pending: { label: "Pending", bg: "#FFF7ED", color: "#9A5B12" },
};

const registrationColumns = [
  {
    key: "student",
    label: "Student",
    render: (row) => (
      <Stack direction="row" spacing={1.25} alignItems="center">
        <Avatar sx={{ width: 30, height: 30, bgcolor: "#EEF1FE", color: tokens.primary, fontSize: 11, fontWeight: 700 }}>
          {row.initials}
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#2C3A57" }} noWrap>
            {row.name}
          </Typography>
          <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }} noWrap>
            {row.email}
          </Typography>
        </Box>
      </Stack>
    ),
  },
  { key: "course", label: "Course" },
  {
    key: "registeredAt",
    label: "Registered",
    render: (row) => <Typography sx={{ fontSize: 12.5 }}>{formatDate(row.registeredAt)}</Typography>,
  },
  {
    key: "status",
    label: "Status",
    render: (row) => {
      const style = STATUS_CHIP[row.status] ?? STATUS_CHIP.inactive;
      return (
        <Chip
          label={style.label}
          size="small"
          sx={{ height: 22, fontSize: 11, fontWeight: 600, bgcolor: style.bg, color: style.color }}
        />
      );
    },
  },
];

export default function AdminOverview() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useAdminData(getOverview, []);
  const { notify, toastElement } = useAdminToast();

  const metrics = data?.metrics ?? [];
  const usage = data?.usage ?? [];

  const handleExport = () => {
    if (!data) return;
    const rows = [
      ["CareerAI platform overview (sample data)"],
      [],
      ["Metric", "Value", "Change", "Note"],
      ...metrics.map((item) => [item.label, item.value, item.delta, item.helper]),
      [],
      ["Month", "Registered students", "Active users"],
      ...data.userGrowth.map((item) => [item.month, item.students, item.active]),
    ];
    exportCsv("careerai-overview.csv", rows);
    notify("Overview exported as CSV");
  };

  return (
    <Stack spacing={3}>
      <AdminPageHeader
        title="Platform overview"
        subtitle="A live view of student activity, resume analyses and career recommendations. Values are demo data until the backend is connected."
        actions={
          <Button
            variant="outlined"
            startIcon={<Download size={15} />}
            onClick={handleExport}
            disabled={loading || Boolean(error)}
          >
            Export CSV
          </Button>
        }
      />

      {error && (
        <Box>
          <AdminTable columns={[]} rows={[]} error={error} onRetry={reload} />
        </Box>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", xl: "repeat(4, minmax(0,1fr))" },
          gap: 2,
        }}
      >
        {loading
          ? Array.from({ length: 4 }).map((_, index) => (
              <StatCard key={index} loading label="" value="" />
            ))
          : metrics.map((metric) => <StatCard key={metric.id} {...metric} />)}
      </Box>

      <Box
        sx={{
          bgcolor: "#fff",
          border: `1px solid ${tokens.border}`,
          borderRadius: 3.5,
          p: { xs: 2.5, sm: 3 },
        }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Users size={16} color={tokens.primary} />
            <Typography sx={{ fontSize: 14.5, fontWeight: 600 }}>Platform usage</Typography>
          </Stack>
          <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>Last 30 days</Typography>
        </Stack>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr 1fr", lg: "repeat(4, minmax(0,1fr))" },
            gap: 2,
          }}
        >
          {loading
            ? Array.from({ length: 4 }).map((_, index) => (
                <Box key={index} sx={{ height: 46, borderRadius: 2, bgcolor: "#F4F6FC" }} />
              ))
            : usage.map((item, index) => (
                <Box
                  key={item.id}
                  sx={{
                    pl: { lg: index === 0 ? 0 : 2.5 },
                    borderLeft: { lg: index === 0 ? "none" : `1px solid ${tokens.border}` },
                  }}
                >
                  <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>{item.label}</Typography>
                  <Typography
                    sx={{
                      fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
                      fontSize: 21,
                      fontWeight: 700,
                      letterSpacing: "-0.02em",
                      mt: 0.25,
                    }}
                  >
                    {item.value}
                  </Typography>
                  <Typography sx={{ fontSize: 11, color: "#8A97B5" }}>{item.helper}</Typography>
                </Box>
              ))}
        </Box>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", xl: "minmax(0, 1.35fr) minmax(0, 1fr)" },
          gap: 3,
        }}
      >
        <DashboardCard
          title="User growth"
          subtitle="Registered students and monthly active users"
          icon={<Users size={17} />}
          action={<Chip label="12 months" size="small" sx={{ bgcolor: "#F4F6FC", fontSize: 11 }} />}
        >
          <Box sx={{ height: 270 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.userGrowth ?? []} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="adminStudents" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={tokens.primary} stopOpacity={0.24} />
                    <stop offset="100%" stopColor={tokens.primary} stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="adminActive" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={tokens.violet} stopOpacity={0.22} />
                    <stop offset="100%" stopColor={tokens.violet} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF1F8" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#7C89A6" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#7C89A6" }} axisLine={false} tickLine={false} width={44} />
                <ChartTooltip {...CHART_TOOLTIP} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Area
                  type="monotone"
                  dataKey="students"
                  name="Registered"
                  stroke={tokens.primary}
                  strokeWidth={2}
                  fill="url(#adminStudents)"
                />
                <Area
                  type="monotone"
                  dataKey="active"
                  name="Active"
                  stroke={tokens.violet}
                  strokeWidth={2}
                  fill="url(#adminActive)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </Box>
        </DashboardCard>

        <DashboardCard
          title="Resume analysis activity"
          subtitle="Weekly uploads compared with completed analyses"
          icon={<FileText size={17} />}
        >
          <Box sx={{ height: 270 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.resumeActivity ?? []} margin={{ top: 8, right: 8, left: -16, bottom: 0 }} barGap={2}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF1F8" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 10.5, fill: "#7C89A6" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#7C89A6" }} axisLine={false} tickLine={false} width={44} />
                <ChartTooltip {...CHART_TOOLTIP} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Bar dataKey="uploads" name="Uploads" fill="#C7D2FE" radius={[4, 4, 0, 0]} maxBarSize={18} />
                <Bar dataKey="analyses" name="Analyses" fill={tokens.primary} radius={[4, 4, 0, 0]} maxBarSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </DashboardCard>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", xl: "minmax(0, 1.45fr) minmax(0, 1fr)" },
          gap: 3,
        }}
      >
        <DashboardCard
          title="Recent registrations"
          subtitle="Newest student accounts"
          icon={<UserPlus size={17} />}
          action={
            <Button
              size="small"
              endIcon={<ArrowRight size={13} />}
              onClick={() => navigate("/admin/students")}
            >
              All students
            </Button>
          }
          noPadding
        >
          <AdminTable
            columns={registrationColumns}
            rows={data?.recentRegistrations ?? []}
            loading={loading}
            error={error}
            onRetry={reload}
            onRowClick={() => navigate("/admin/students")}
            minWidth={560}
          />
        </DashboardCard>

        <DashboardCard title="Recent platform activity" icon={<Layers size={17} />}>
          <Stack divider={<Divider flexItem />} spacing={0}>
            {(data?.recentActivity ?? []).map((item) => {
              const Icon = ACTIVITY_ICONS[item.type] ?? Layers;
              return (
                <Stack key={item.id} direction="row" spacing={1.5} sx={{ py: 1.4, "&:first-of-type": { pt: 0.5 } }}>
                  <Box
                    aria-hidden
                    sx={{
                      width: 30,
                      height: 30,
                      borderRadius: "9px",
                      bgcolor: "#F4F6FC",
                      color: "#6B7896",
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={15} />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontSize: 12.5, color: "#3E4C69", lineHeight: 1.5 }}>
                      <strong>{item.actor}</strong> {item.action} · {item.target}
                    </Typography>
                    <Typography sx={{ fontSize: 11, color: "#8A97B5", mt: 0.25 }}>{item.time}</Typography>
                  </Box>
                </Stack>
              );
            })}
            {loading && (
              <Typography sx={{ fontSize: 12.5, color: tokens.textMuted, py: 3, textAlign: "center" }}>
                Loading activity…
              </Typography>
            )}
          </Stack>
        </DashboardCard>
      </Box>

      {toastElement}
    </Stack>
  );
}
