import { useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  MenuItem,
  Stack,
  TextField,
  Typography,
  InputAdornment,
} from "@mui/material";
import { AlertTriangle, CheckCircle2, Download, FileSearch, FileText, Search } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import DashboardCard from "../../components/DashboardCard";
import { tokens } from "../../theme";
import AdminPageHeader from "../components/AdminPageHeader";
import AdminTable from "../components/AdminTable";
import StatCard from "../components/StatCard";
import useAdminData from "../hooks/useAdminData";
import useAdminToast from "../components/AdminToast";
import { getResumeAnalytics } from "../services/adminService";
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

export default function ResumeAnalytics() {
  const { data, loading, error, reload } = useAdminData(getResumeAnalytics, []);
  const { notify, toastElement } = useAdminToast();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(8);

  const totals = data?.totals ?? { uploaded: 0, successful: 0, failed: 0, successRate: 0 };
  const history = data?.history ?? [];
  const topSkills = data?.topSkills ?? [];
  const gaps = data?.commonGaps ?? [];
  const maxSkillCount = topSkills[0]?.count ?? 1;
  const maxGapCount = gaps[0]?.count ?? 1;

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return history.filter((item) => {
      const matchesStatus = status === "all" || item.status === status;
      const matchesTerm =
        !term || [item.student, item.fileName, item.role].join(" ").toLowerCase().includes(term);
      return matchesStatus && matchesTerm;
    });
  }, [history, search, status]);

  const paged = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handleExport = () => {
    exportCsv("careerai-resume-analyses.csv", [
      ["Student", "File", "Target role", "Score", "Status", "Date"],
      ...history.map((item) => [item.student, item.fileName, item.role, item.score, item.status, item.date]),
    ]);
    notify("Resume analysis history exported");
  };

  const columns = [
    {
      key: "student",
      label: "Student & file",
      skeletonWidth: "80%",
      render: (row) => (
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#2C3A57" }} noWrap>
            {row.student}
          </Typography>
          <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }} noWrap>
            {row.fileName}
          </Typography>
        </Box>
      ),
    },
    { key: "role", label: "Target role" },
    {
      key: "score",
      label: "Score",
      render: (row) =>
        row.status === "failed" ? (
          <Typography sx={{ fontSize: 12.5, color: tokens.textMuted }}>—</Typography>
        ) : (
          <Chip
            label={`${row.score}/100`}
            size="small"
            sx={{
              height: 22,
              fontSize: 11,
              fontWeight: 600,
              bgcolor: row.score >= 70 ? "#ECFDF5" : "#FFF7ED",
              color: row.score >= 70 ? "#0B7252" : "#9A5B12",
            }}
          />
        ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <Chip
          label={row.status === "successful" ? "Successful" : "Failed"}
          size="small"
          sx={{
            height: 22,
            fontSize: 11,
            fontWeight: 600,
            bgcolor: row.status === "successful" ? "#ECFDF5" : "#FDF2F2",
            color: row.status === "successful" ? "#0B7252" : "#B33A3A",
          }}
        />
      ),
    },
    {
      key: "date",
      label: "Analysed",
      render: (row) => (
        <Typography sx={{ fontSize: 12.5, whiteSpace: "nowrap" }}>{formatDate(row.date)}</Typography>
      ),
    },
  ];

  const pieData = [
    { name: "Successful", value: totals.successful },
    { name: "Failed", value: totals.failed },
  ];

  return (
    <Stack spacing={3}>
      <AdminPageHeader
        title="Resume analytics"
        subtitle="Track upload volume, analysis success and the skills students show most often. All values are sample data."
        actions={
          <Button
            variant="outlined"
            startIcon={<Download size={15} />}
            onClick={handleExport}
            disabled={loading || history.length === 0}
          >
            Export history
          </Button>
        }
      />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", xl: "repeat(4, minmax(0,1fr))" },
          gap: 2,
        }}
      >
        <StatCard label="Resumes uploaded" value={totals.uploaded} icon={FileText} loading={loading} />
        <StatCard
          label="Successful analyses"
          value={totals.successful}
          icon={FileSearch}
          accent="#0F8A63"
          helper={`${totals.successRate}% success rate`}
          loading={loading}
        />
        <StatCard label="Failed analyses" value={totals.failed} icon={AlertTriangle} accent="#C2771E" loading={loading} />
        <StatCard
          label="Success rate"
          value={`${totals.successRate}%`}
          icon={CheckCircle2}
          accent="#7A5AF8"
          helper="Rolling 12 weeks"
          loading={loading}
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", xl: "minmax(0, 1.6fr) minmax(0, 1fr)" },
          gap: 3,
        }}
      >
        <DashboardCard
          title="Analysis activity"
          subtitle="Uploads and completed analyses per week"
          icon={<FileText size={17} />}
        >
          <Box sx={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.activity ?? []} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                <defs>
                  <linearGradient id="uploadsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={tokens.primary} stopOpacity={0.22} />
                    <stop offset="100%" stopColor={tokens.primary} stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="analysesGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={tokens.violet} stopOpacity={0.2} />
                    <stop offset="100%" stopColor={tokens.violet} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF1F8" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 10.5, fill: "#7C89A6" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#7C89A6" }} axisLine={false} tickLine={false} width={44} />
                <ChartTooltip {...CHART_TOOLTIP} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Area
                  type="monotone"
                  dataKey="uploads"
                  name="Uploads"
                  stroke={tokens.primary}
                  strokeWidth={2}
                  fill="url(#uploadsGradient)"
                />
                <Area
                  type="monotone"
                  dataKey="analyses"
                  name="Completed analyses"
                  stroke={tokens.violet}
                  strokeWidth={2}
                  fill="url(#analysesGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </Box>
        </DashboardCard>

        <DashboardCard
          title="Analysis outcomes"
          subtitle="Success against failure"
          icon={<CheckCircle2 size={17} />}
        >
          <Box sx={{ position: "relative", height: 214 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  innerRadius={62}
                  outerRadius={88}
                  paddingAngle={3}
                  stroke="none"
                  startAngle={90}
                  endAngle={-270}
                >
                  <Cell fill={tokens.success} />
                  <Cell fill="#E3E8F3" />
                </Pie>
                <ChartTooltip {...CHART_TOOLTIP} />
              </PieChart>
            </ResponsiveContainer>
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                display: "grid",
                placeItems: "center",
                pointerEvents: "none",
              }}
            >
              <Box sx={{ textAlign: "center" }}>
                <Typography
                  sx={{
                    fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
                    fontSize: 27,
                    fontWeight: 800,
                    letterSpacing: "-0.03em",
                    lineHeight: 1,
                  }}
                >
                  {totals.successRate}%
                </Typography>
                <Typography sx={{ fontSize: 11, color: tokens.textMuted }}>success rate</Typography>
              </Box>
            </Box>
          </Box>
          <Stack spacing={1} sx={{ mt: 1.5 }}>
            {pieData.map((item, index) => (
              <Stack key={item.name} direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" spacing={1} alignItems="center">
                  <Box
                    aria-hidden
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      bgcolor: index === 0 ? tokens.success : "#C9D3E6",
                    }}
                  />
                  <Typography sx={{ fontSize: 12.5, color: "#3E4C69" }}>{item.name}</Typography>
                </Stack>
                <Typography sx={{ fontSize: 12.5, fontWeight: 600 }}>{item.value.toLocaleString("en-IN")}</Typography>
              </Stack>
            ))}
          </Stack>
        </DashboardCard>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
          gap: 3,
        }}
      >
        <DashboardCard
          title="Most common technical skills"
          subtitle="Skills found most often across analysed resumes"
          icon={<FileSearch size={17} />}
        >
          <Stack spacing={1.5}>
            {topSkills.map((skill) => (
              <Box key={skill.name}>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                  <Typography sx={{ fontSize: 12.5, color: "#3E4C69" }}>{skill.name}</Typography>
                  <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>
                    {skill.count.toLocaleString("en-IN")}
                  </Typography>
                </Stack>
                <Box sx={{ height: 7, borderRadius: 99, bgcolor: "#EDF0F7", overflow: "hidden" }}>
                  <Box
                    sx={{
                      height: "100%",
                      width: `${Math.round((skill.count / maxSkillCount) * 100)}%`,
                      borderRadius: 99,
                      background: "linear-gradient(90deg, #2447F0, #7A5AF8)",
                    }}
                  />
                </Box>
              </Box>
            ))}
          </Stack>
        </DashboardCard>

        <DashboardCard
          title="Frequently identified skill gaps"
          subtitle="Required skills students most often miss"
          icon={<AlertTriangle size={17} />}
        >
          <Stack spacing={1.75}>
            {gaps.map((gap) => (
              <Box key={gap.name}>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                  <Typography sx={{ fontSize: 12.5, color: "#3E4C69" }}>{gap.name}</Typography>
                  <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>
                    {gap.count.toLocaleString("en-IN")} students
                  </Typography>
                </Stack>
                <Box sx={{ height: 7, borderRadius: 99, bgcolor: "#EDF0F7", overflow: "hidden" }}>
                  <Box
                    sx={{
                      height: "100%",
                      width: `${Math.round((gap.count / maxGapCount) * 100)}%`,
                      borderRadius: 99,
                      bgcolor: "#C2771E",
                      opacity: 0.85,
                    }}
                  />
                </Box>
              </Box>
            ))}
          </Stack>
        </DashboardCard>
      </Box>

      <Box
        sx={{
          bgcolor: "#fff",
          border: `1px solid ${tokens.border}`,
          borderRadius: 3.5,
          p: { xs: 2, sm: 2.5 },
        }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={1.5}
          alignItems={{ xs: "stretch", md: "center" }}
          justifyContent="space-between"
        >
          <TextField
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
            }}
            placeholder="Search by student, file or role"
            size="small"
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={16} color="#8A97B5" />
                </InputAdornment>
              ),
            }}
            sx={{ maxWidth: { md: 420 } }}
            inputProps={{ "aria-label": "Search analyses" }}
          />
          <TextField
            select
            size="small"
            label="Outcome"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(0);
            }}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="all">All outcomes</MenuItem>
            <MenuItem value="successful">Successful</MenuItem>
            <MenuItem value="failed">Failed</MenuItem>
          </TextField>
        </Stack>
      </Box>

      <AdminTable
        columns={columns}
        rows={paged}
        total={filtered.length}
        loading={loading}
        error={error}
        onRetry={reload}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={(value) => {
          setRowsPerPage(value);
          setPage(0);
        }}
        emptyTitle="No analyses match your filters"
        emptyDescription="Adjust the search term or choose another outcome."
        emptyIcon={<FileSearch size={20} />}
        minWidth={820}
      />

      {toastElement}
    </Stack>
  );
}
