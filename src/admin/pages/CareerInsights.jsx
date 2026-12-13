import { Box, Chip, LinearProgress, Stack, Typography } from "@mui/material";
import { Compass, Route as RouteIcon, Target, TrendingUp } from "lucide-react";
import {
  Bar,
  BarChart,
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
import StatCard from "../components/StatCard";
import useAdminData from "../hooks/useAdminData";
import { getCareerInsights } from "../services/adminService";

const CHART_TOOLTIP = {
  contentStyle: {
    borderRadius: 10,
    border: `1px solid ${tokens.border}`,
    fontSize: 12,
    boxShadow: "0 10px 24px -18px rgba(15,27,51,0.5)",
  },
};

const PIE_COLORS = ["#2447F0", "#7A5AF8", "#0F8A63", "#C2771E", "#8A97B5"];

export default function CareerInsights() {
  const { data, loading, error, reload } = useAdminData(getCareerInsights, []);
  const stats = data?.stats ?? [];
  const topRoles = data?.topRoles ?? [];
  const paths = data?.careerPaths ?? [];
  const interests = data?.interests ?? [];
  const missingSkills = data?.missingSkills ?? [];
  const maxGap = missingSkills[0]?.count ?? 1;

  return (
    <Stack spacing={3}>
      <AdminPageHeader
        title="Career insights"
        subtitle="See which roles the platform recommends most, where students want to go and which skills block them. Sample data only."
      />

      {error && (
        <Box sx={{ p: 2, borderRadius: 3, bgcolor: "#FDF2F2", color: "#B33A3A", fontSize: 13 }}>{error}</Box>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", xl: "repeat(4, minmax(0,1fr))" },
          gap: 2,
        }}
      >
        {loading
          ? Array.from({ length: 4 }).map((_, index) => <StatCard key={index} loading label="" value="" />)
          : stats.map((item, index) => (
              <StatCard
                key={item.id}
                label={item.label}
                value={item.value}
                helper={item.helper}
                icon={[TrendingUp, Compass, RouteIcon, Target][index] ?? Compass}
                accent={[tokens.primary, tokens.violet, "#0F8A63", "#C2771E"][index]}
                loading={loading}
              />
            ))}
      </Box>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", xl: "minmax(0, 1.5fr) minmax(0, 1fr)" }, gap: 3 }}>
        <DashboardCard
          title="Most recommended roles"
          subtitle="Recommendation volume and average match score"
          icon={<Compass size={17} />}
        >
          <Box sx={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topRoles}
                layout="vertical"
                margin={{ top: 8, right: 24, left: 8, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF1F8" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#7C89A6" }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="role"
                  width={140}
                  tick={{ fontSize: 11.5, fill: "#5A6685" }}
                  axisLine={false}
                  tickLine={false}
                />
                <ChartTooltip {...CHART_TOOLTIP} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Bar
                  dataKey="recommendations"
                  name="Recommendations"
                  fill={tokens.primary}
                  radius={[0, 5, 5, 0]}
                  maxBarSize={16}
                />
                <Bar dataKey="avgMatch" name="Average match %" fill="#C7D2FE" radius={[0, 5, 5, 0]} maxBarSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </DashboardCard>

        <DashboardCard
          title="Student career interests"
          subtitle="Share of stated interest areas"
          icon={<Target size={17} />}
        >
          <Box sx={{ height: 232 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={interests} dataKey="value" nameKey="name" innerRadius={50} outerRadius={82} paddingAngle={2} stroke="none">
                  {interests.map((entry, index) => (
                    <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <ChartTooltip {...CHART_TOOLTIP} formatter={(value) => [`${value}%`, "Share"]} />
              </PieChart>
            </ResponsiveContainer>
          </Box>
          <Stack spacing={0.9} sx={{ mt: 1 }}>
            {interests.map((entry, index) => (
              <Stack key={entry.name} direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
                  <Box
                    aria-hidden
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      bgcolor: PIE_COLORS[index % PIE_COLORS.length],
                      flexShrink: 0,
                    }}
                  />
                  <Typography sx={{ fontSize: 12, color: "#3E4C69" }} noWrap>
                    {entry.name}
                  </Typography>
                </Stack>
                <Typography sx={{ fontSize: 12, fontWeight: 600 }}>{entry.value}%</Typography>
              </Stack>
            ))}
          </Stack>
        </DashboardCard>
      </Box>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" }, gap: 3 }}>
        <DashboardCard
          title="Most frequently missing skills"
          subtitle="Across all career recommendations"
          icon={<Target size={17} />}
        >
          <Stack spacing={1.6}>
            {missingSkills.map((skill) => (
              <Box key={skill.name}>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                  <Typography sx={{ fontSize: 12.5, color: "#3E4C69" }}>{skill.name}</Typography>
                  <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>
                    {skill.count.toLocaleString("en-IN")} students
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={Math.round((skill.count / maxGap) * 100)}
                  sx={{ height: 6, "& .MuiLinearProgress-bar": { bgcolor: tokens.violet } }}
                />
              </Box>
            ))}
            {loading && <Typography sx={{ fontSize: 12.5, color: tokens.textMuted }}>Loading skill gaps…</Typography>}
          </Stack>
        </DashboardCard>

        <DashboardCard
          title="Popular career paths"
          subtitle="Students who selected each path"
          icon={<RouteIcon size={17} />}
          action={<Chip label={`${paths.length} paths`} size="small" sx={{ bgcolor: "#F4F6FC", fontSize: 11 }} />}
        >
          <Stack spacing={2.25}>
            {paths.map((path) => (
              <Box key={path.path}>
                <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 0.6 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 500, color: "#3E4C69" }}>{path.path}</Typography>
                  <Stack direction="row" spacing={1} alignItems="baseline">
                    <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>
                      {path.students.toLocaleString("en-IN")} students
                    </Typography>
                    <Typography sx={{ fontSize: 12, fontWeight: 700 }}>{path.share}%</Typography>
                  </Stack>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={path.share}
                  sx={{ height: 6, "& .MuiLinearProgress-bar": { bgcolor: tokens.primary } }}
                />
              </Box>
            ))}
          </Stack>
        </DashboardCard>
      </Box>

      <Box
        sx={{
          px: 2.5,
          py: 2,
          borderRadius: 3,
          border: `1px dashed ${tokens.border}`,
          bgcolor: "#FBFCFF",
        }}
      >
        <Typography sx={{ fontSize: 12, color: tokens.textMuted, lineHeight: 1.7 }}>
          These figures are demo values for the admin UI. When the backend is live, replace
          <code style={{ margin: "0 4px", color: tokens.ink }}>getCareerInsights()</code>
          with the aggregated response from the Express API.
        </Typography>
      </Box>
    </Stack>
  );
}
