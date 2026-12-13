import {
  Box,
  Button,
  Chip,
  Divider,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Clock3,
  Compass,
  FileSearch,
  FileText,
  Route as RouteIcon,
  Sparkles,
  Target,
  TrendingUp,
  UploadCloud,
} from "lucide-react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
} from "recharts";
import DashboardCard from "../components/DashboardCard";
import ScoreRing from "../components/ScoreRing";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import { useCareer } from "../context/CareerContext";
import { rankRoles, formatDate } from "../utils/matching";
import { tokens } from "../theme";

const QUICK_LINKS = [
  { label: "Analyze a resume", to: "/resume-upload", icon: UploadCloud, hint: "PDF upload" },
  { label: "Skill gap", to: "/skill-gap", icon: Target, hint: "Compare a role" },
  { label: "Career matches", to: "/career-recommendations", icon: Compass, hint: "Ranked roles" },
  { label: "Learning roadmap", to: "/learning-roadmap", icon: RouteIcon, hint: "14-week plan" },
];

function MetricCard({ label, value, suffix, icon: Icon, trend, accent = tokens.primary }) {
  return (
    <Box
      sx={{
        border: `1px solid ${tokens.border}`,
        borderRadius: 3.5,
        bgcolor: "#fff",
        p: 2.5,
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
        transition: "border-color 160ms ease, box-shadow 160ms ease",
        "&:hover": { borderColor: "#D5DDF0", boxShadow: "0 12px 28px -24px rgba(15,27,51,0.5)" },
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography sx={{ fontSize: 12.5, color: tokens.textMuted, fontWeight: 500 }}>{label}</Typography>
        <Box
          aria-hidden
          sx={{
            width: 28,
            height: 28,
            borderRadius: "9px",
            bgcolor: `${accent}12`,
            color: accent,
            display: "grid",
            placeItems: "center",
          }}
        >
          <Icon size={15} />
        </Box>
      </Stack>
      <Stack direction="row" alignItems="baseline" spacing={0.75}>
        <Typography
          sx={{
            fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: "-0.03em",
            lineHeight: 1,
          }}
        >
          {value}
        </Typography>
        {suffix && (
          <Typography sx={{ fontSize: 12, color: tokens.textMuted, fontWeight: 500 }}>{suffix}</Typography>
        )}
      </Stack>
      {trend && (
        <Stack direction="row" spacing={0.5} alignItems="center">
          <TrendingUp size={13} color={tokens.success} />
          <Typography sx={{ fontSize: 11.5, color: tokens.success, fontWeight: 500 }}>{trend}</Typography>
        </Stack>
      )}
    </Box>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { profile, analysis, skills, roles, roadmapProgress, activity, loading } = useCareer();

  if (loading) {
    return <LoadingSpinner label="Loading your career profile…" py={10} />;
  }

  if (!analysis) {
    return (
      <EmptyState
        icon={<FileText size={22} />}
        title="No resume analysis yet"
        description="Upload a PDF resume to see your score, skills, role matches and roadmap."
        action={
          <Button variant="contained" startIcon={<UploadCloud size={16} />} onClick={() => navigate("/resume-upload")}>
            Upload resume
          </Button>
        }
      />
    );
  }

  const rankedRoles = rankRoles(roles, skills);
  const recommendations = rankedRoles.slice(0, 3);
  const strongMatches = rankedRoles.filter((role) => role.match >= 50).length;
  const topSkills = [...skills].sort((a, b) => b.level - a.level).slice(0, 5);

  return (
    <Box sx={{ display: "grid", gap: 3 }}>
      {/* Welcome */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontSize: { xs: 23, sm: 26 }, mb: 0.75 }}>
            Welcome back, {profile.firstName}
          </Typography>
          <Typography sx={{ fontSize: 14, color: tokens.textMuted }}>
            Your latest resume scored <strong style={{ color: tokens.ink }}>{analysis.score}/100</strong> against{" "}
            {analysis.targetRole}. Here is where you stand today.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Sparkles size={16} />}
          onClick={() => navigate("/resume-upload")}
          sx={{ flexShrink: 0 }}
        >
          New analysis
        </Button>
      </Box>

      {/* Metrics */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", lg: "repeat(4, minmax(0,1fr))" },
          gap: 2,
        }}
      >
        <MetricCard label="Career readiness" value={analysis.score} suffix="/ 100" icon={TrendingUp} trend={analysis.scoreBand} />
        <MetricCard label="Skills detected" value={skills.length} suffix="skills" icon={BarChart3} accent={tokens.violet} />
        <MetricCard label="Role matches · 50%+" value={strongMatches} suffix="roles" icon={Compass} accent="#0F8A63" />
        <MetricCard label="Roadmap progress" value={roadmapProgress} suffix="% complete" icon={RouteIcon} accent="#C2771E" />
      </Box>

      {/* Readiness + profile */}
      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.6fr) minmax(0, 1fr)" },
        }}
      >
        <DashboardCard
          title="Career readiness"
          subtitle="Indicative assessment from your latest resume"
          icon={<TrendingUp size={17} />}
          action={
            <Chip
              label={analysis.scoreBand}
              size="small"
              sx={{ bgcolor: "#ECFDF5", color: "#0B7252", fontWeight: 600, fontSize: 11.5 }}
            />
          }
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "auto minmax(0,1fr)" },
              gap: 3,
              alignItems: "center",
            }}
          >
            <ScoreRing value={analysis.score} size={168} label="Resume score" caption={analysis.fileName} />
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: 13.5, color: "#3E4C69", lineHeight: 1.7, mb: 2 }}>
                {analysis.summary}
              </Typography>
              <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                {[
                  { label: "Keywords found", value: analysis.keywordMatch.found },
                  { label: "Keywords missing", value: analysis.keywordMatch.missing },
                  { label: "Skills detected", value: skills.length },
                ].map((item) => (
                  <Box
                    key={item.label}
                    sx={{
                      flex: "1 1 110px",
                      border: `1px solid ${tokens.border}`,
                      borderRadius: 2.5,
                      px: 1.75,
                      py: 1.25,
                      bgcolor: "#FBFCFE",
                    }}
                  >
                    <Typography
                      sx={{ fontFamily: '"Plus Jakarta Sans", Inter, sans-serif', fontWeight: 700, fontSize: 20 }}
                    >
                      {item.value}
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>{item.label}</Typography>
                  </Box>
                ))}
              </Stack>
              <Button
                size="small"
                endIcon={<ArrowRight size={14} />}
                onClick={() => navigate("/analysis")}
                sx={{ mt: 2, px: 0.5 }}
              >
                Open full report
              </Button>
            </Box>
          </Box>
        </DashboardCard>

        <DashboardCard title="Student profile" icon={<FileText size={17} />}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Box
              aria-hidden
              sx={{
                width: 54,
                height: 54,
                borderRadius: "50%",
                bgcolor: tokens.navy,
                color: "#fff",
                display: "grid",
                placeItems: "center",
                fontSize: 18,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {profile.initials}
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontSize: 15, fontWeight: 700 }}>{profile.name}</Typography>
              <Typography sx={{ fontSize: 12.5, color: tokens.textMuted }}>{profile.role}</Typography>
              <Typography sx={{ fontSize: 12, color: "#8A97B5" }}>{profile.university}</Typography>
            </Box>
          </Stack>

          <Divider sx={{ my: 2.25 }} />

          <Stack spacing={1.4}>
            {[
              ["Target role", analysis.targetRole],
              ["Graduating", String(profile.graduationYear)],
              ["Location", profile.location],
              ["Email", profile.email],
            ].map(([label, value]) => (
              <Stack key={label} direction="row" justifyContent="space-between" spacing={2}>
                <Typography sx={{ fontSize: 12.5, color: tokens.textMuted }}>{label}</Typography>
                <Typography
                  noWrap
                  sx={{ fontSize: 12.5, fontWeight: 500, color: "#3E4C69", textAlign: "right" }}
                >
                  {value}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </DashboardCard>
      </Box>

      {/* Skills + latest resume */}
      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.6fr) minmax(0, 1fr)" },
        }}
      >
        <DashboardCard
          title="Technical skills"
          subtitle="Proficiency extracted from your resume"
          icon={<BarChart3 size={17} />}
          action={
            <Button size="small" component={RouterLink} to="/skill-gap" endIcon={<ArrowRight size={13} />}>
              Skill gap
            </Button>
          }
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "minmax(0,1fr) 190px" },
              gap: 3,
              alignItems: "center",
            }}
          >
            <Stack spacing={1.5}>
              {topSkills.map((skill) => (
                <Box key={skill.name}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 500, color: "#3E4C69" }}>
                      {skill.name}
                    </Typography>
                    <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>{skill.level}%</Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={skill.level}
                    sx={{
                      height: 6,
                      "& .MuiLinearProgress-bar": {
                        bgcolor: skill.level >= 70 ? tokens.primary : skill.level >= 50 ? "#5B76F5" : "#A78BFA",
                      },
                    }}
                  />
                </Box>
              ))}
            </Stack>

            <Box sx={{ height: 190, minWidth: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={analysis.categoryScores} outerRadius="72%">
                  <PolarGrid stroke="#E4E9F4" />
                  <PolarAngleAxis
                    dataKey="category"
                    tick={{ fontSize: 10.5, fill: "#7C89A6" }}
                  />
                  <Radar
                    name="Score"
                    dataKey="score"
                    stroke={tokens.primary}
                    fill={tokens.primary}
                    fillOpacity={0.16}
                    strokeWidth={1.8}
                  />
                  <ChartTooltip
                    contentStyle={{
                      borderRadius: 10,
                      border: `1px solid ${tokens.border}`,
                      fontSize: 12,
                      boxShadow: "0 10px 24px -18px rgba(15,27,51,0.5)",
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </Box>
          </Box>
        </DashboardCard>

        <DashboardCard title="Latest resume" icon={<FileText size={17} />}>
          <Box
            sx={{
              border: `1px solid ${tokens.border}`,
              borderRadius: 3,
              p: 2,
              display: "flex",
              gap: 1.5,
              alignItems: "center",
              bgcolor: "#FBFCFE",
            }}
          >
            <Box
              aria-hidden
              sx={{
                width: 38,
                height: 38,
                borderRadius: "10px",
                bgcolor: tokens.primarySoft,
                color: tokens.primary,
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              <FileText size={18} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography
                noWrap
                sx={{ fontSize: 13, fontWeight: 600 }}
                title={analysis.fileName}
              >
                {analysis.fileName}
              </Typography>
              <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>
                {formatDate(analysis.analyzedAt)} · {analysis.score}/100
              </Typography>
            </Box>
          </Box>

          <Stack spacing={1} sx={{ mt: 2 }}>
            <Button
              variant="outlined"
              fullWidth
              startIcon={<UploadCloud size={16} />}
              onClick={() => navigate("/resume-upload")}
            >
              Upload new resume
            </Button>
            <Button
              variant="text"
              fullWidth
              endIcon={<ArrowRight size={14} />}
              onClick={() => navigate("/analysis")}
            >
              View analysis results
            </Button>
          </Stack>

          <Box sx={{ mt: 2.5, pt: 2, borderTop: `1px solid ${tokens.border}` }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
              <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>Roadmap progress</Typography>
              <Typography sx={{ fontSize: 12, fontWeight: 700 }}>{roadmapProgress}%</Typography>
            </Stack>
            <LinearProgress variant="determinate" value={roadmapProgress} />
          </Box>
        </DashboardCard>
      </Box>

      {/* Recommendations */}
      <DashboardCard
        title="Recommended career roles"
        subtitle="Ranked by fit with your current skills"
        icon={<Compass size={17} />}
        action={
          <Button
            size="small"
            component={RouterLink}
            to="/career-recommendations"
            endIcon={<ArrowRight size={13} />}
          >
            All matches
          </Button>
        }
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "repeat(3, minmax(0,1fr))" },
            gap: 2,
          }}
        >
          {recommendations.map((role) => (
            <Box
              key={role.id}
              sx={{
                border: `1px solid ${tokens.border}`,
                borderRadius: 3,
                p: 2.25,
                transition: "border-color 160ms ease, box-shadow 160ms ease",
                "&:hover": { borderColor: "#CFD9EF", boxShadow: "0 10px 26px -22px rgba(15,27,51,0.5)" },
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1 }}>
                <Typography sx={{ fontSize: 14, fontWeight: 700, pr: 1 }}>{role.title}</Typography>
                <Chip
                  label={`${role.match}%`}
                  size="small"
                  sx={{
                    bgcolor: role.match >= 70 ? "#ECFDF5" : "#FFF7ED",
                    color: role.match >= 70 ? "#0B7252" : "#9A5B12",
                    fontWeight: 700,
                    fontSize: 11,
                    height: 22,
                  }}
                />
              </Stack>
              <Typography sx={{ fontSize: 12.5, color: tokens.textMuted, lineHeight: 1.6, mb: 1.5 }}>
                {role.matchedSkills.length} of {role.requiredSkills.length} required skills matched ·{" "}
                {role.missingSkills.length} to close
              </Typography>
              <Box sx={{ mb: 1.5 }}>
                <LinearProgress
                  variant="determinate"
                  value={role.match}
                  sx={{
                    height: 5,
                    "& .MuiLinearProgress-bar": {
                      bgcolor: role.match >= 70 ? tokens.success : "#E0A458",
                    },
                  }}
                />
              </Box>
              <Button
                size="small"
                sx={{ px: 0.25, fontSize: 12.5 }}
                endIcon={<ArrowUpRight size={13} />}
                onClick={() => navigate("/career-recommendations")}
              >
                View role
              </Button>
            </Box>
          ))}
        </Box>
      </DashboardCard>

      {/* History + quick actions */}
      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.6fr) minmax(0, 1fr)" },
        }}
      >
        <DashboardCard
          title="Recent analysis history"
          icon={<Clock3 size={17} />}
          action={
            <Button size="small" onClick={() => navigate("/analysis")} sx={{ fontSize: 12.5 }}>
              Latest report
            </Button>
          }
        >
          <Stack divider={<Divider flexItem />} spacing={0}>
            {activity.map((item) => (
              <Stack
                key={item.id}
                direction="row"
                alignItems="center"
                spacing={1.75}
                sx={{ py: 1.5, "&:first-of-type": { pt: 0.5 } }}
              >
                <Box
                  aria-hidden
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: "9px",
                    bgcolor: "#F4F6FC",
                    color: "#6B7896",
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  {item.type === "Resume analysis" ? <FileSearch size={15} /> : <Target size={15} />}
                </Box>
                <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                  <Typography noWrap sx={{ fontSize: 13, fontWeight: 500, color: "#3E4C69" }}>
                    {item.title}
                  </Typography>
                  <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>
                    {item.type} · {formatDate(item.date)}
                  </Typography>
                </Box>
                <Chip
                  label={`${item.score}/100`}
                  size="small"
                  sx={{ bgcolor: "#F2F5FC", color: "#4B5875", fontSize: 11, fontWeight: 600, height: 22 }}
                />
              </Stack>
            ))}
          </Stack>
        </DashboardCard>

        <DashboardCard title="Quick navigation" icon={<Sparkles size={17} />}>
          <Stack spacing={1}>
            {QUICK_LINKS.map(({ label, to, icon: Icon, hint }) => (
              <Box
                key={to}
                component={RouterLink}
                to={to}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  p: 1.25,
                  borderRadius: 2.5,
                  border: `1px solid transparent`,
                  transition: "background-color 140ms ease, border-color 140ms ease",
                  "&:hover": { bgcolor: "#F8FAFE", borderColor: tokens.border },
                }}
              >
                <Box
                  aria-hidden
                  sx={{
                    width: 30,
                    height: 30,
                    borderRadius: "9px",
                    bgcolor: tokens.primarySoft,
                    color: tokens.primary,
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon size={15} />
                </Box>
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 500, color: "#3E4C69" }}>{label}</Typography>
                  <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>{hint}</Typography>
                </Box>
                <ArrowRight size={14} color="#A3AEC6" />
              </Box>
            ))}
          </Stack>
        </DashboardCard>
      </Box>
    </Box>
  );
}
