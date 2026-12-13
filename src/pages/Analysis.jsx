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
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FileText,
  Lightbulb,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import DashboardCard from "../components/DashboardCard";
import ScoreRing from "../components/ScoreRing";
import SkillCard from "../components/SkillCard";
import EmptyState from "../components/EmptyState";
import { useCareer } from "../context/CareerContext";
import { formatDate } from "../utils/matching";
import { tokens } from "../theme";

const IMPACT_STYLE = {
  High: { bg: "#FEF2F2", color: "#B42323", border: "#F7D6D6" },
  Medium: { bg: "#FFFBEB", color: "#946200", border: "#F3E3BE" },
  Low: { bg: "#F2F5FC", color: "#55617D", border: "#E3E8F3" },
};

export default function Analysis() {
  const navigate = useNavigate();
  const { analysis } = useCareer();

  if (!analysis) {
    return (
      <EmptyState
        icon={<FileText size={22} />}
        title="No analysis yet"
        description="Upload a PDF resume to generate your first report."
        action={
          <Button variant="contained" onClick={() => navigate("/resume-upload")}>
            Upload resume
          </Button>
        }
      />
    );
  }

  const groupedSkills = analysis.skills.reduce((groups, skill) => {
    groups[skill.category] = groups[skill.category] ?? [];
    groups[skill.category].push(skill);
    return groups;
  }, {});

  return (
    <Box sx={{ display: "grid", gap: 3 }}>
      {/* Report header */}
      <Box
        sx={{
          border: `1px solid ${tokens.border}`,
          borderRadius: 4,
          bgcolor: "#fff",
          p: { xs: 2.5, sm: 3 },
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          alignItems: { xs: "flex-start", md: "center" },
          justifyContent: "space-between",
          gap: 2.5,
        }}
      >
        <Stack direction="row" spacing={1.75} alignItems="center" sx={{ minWidth: 0 }}>
          <Box
            aria-hidden
            sx={{
              width: 44,
              height: 44,
              borderRadius: "12px",
              bgcolor: tokens.primarySoft,
              color: tokens.primary,
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >
            <FileText size={20} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              noWrap
              sx={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.01em" }}
              title={analysis.fileName}
            >
              {analysis.fileName}
            </Typography>
            <Typography sx={{ fontSize: 12.5, color: tokens.textMuted }}>
              Analyzed {formatDate(analysis.analyzedAt)} · Target: {analysis.targetRole}
            </Typography>
          </Box>
        </Stack>
        <Stack direction="row" spacing={1} flexShrink={0} flexWrap="wrap" useFlexGap>
          <Button
            variant="outlined"
            size="small"
            startIcon={<Sparkles size={15} />}
            onClick={() => navigate("/resume-upload")}
          >
            Re-analyze
          </Button>
          <Button
            variant="contained"
            size="small"
            startIcon={<Target size={15} />}
            onClick={() => navigate("/skill-gap")}
          >
            Skill gap
          </Button>
        </Stack>
      </Box>

      {/* Score + skills */}
      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1fr) minmax(0, 1.55fr)" },
        }}
      >
        <DashboardCard
          title="Resume assessment"
          subtitle="Indicative, not a hiring decision"
          icon={<TrendingUp size={17} />}
        >
          <ScoreRing value={analysis.score} size={180} label={analysis.scoreBand} />
          <Divider sx={{ my: 2.5 }} />
          <Stack spacing={1.4}>
            <Stack direction="row" justifyContent="space-between">
              <Typography sx={{ fontSize: 12.5, color: tokens.textMuted }}>Keywords matched</Typography>
              <Typography sx={{ fontSize: 12.5, fontWeight: 600 }}>
                {analysis.keywordMatch.found} of {analysis.keywordMatch.found + analysis.keywordMatch.missing}
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={Math.round(
                (analysis.keywordMatch.found / (analysis.keywordMatch.found + analysis.keywordMatch.missing)) * 100
              )}
            />
            <Typography sx={{ fontSize: 12, color: tokens.textMuted, lineHeight: 1.6 }}>
              {analysis.summary}
            </Typography>
          </Stack>
        </DashboardCard>

        <DashboardCard
          title="Extracted technical skills"
          subtitle={`${analysis.skills.length} skills detected across your resume`}
          icon={<CheckCircle2 size={17} />}
        >
          <Stack spacing={2.5}>
            {Object.entries(groupedSkills).map(([category, items]) => (
              <Box key={category}>
                <Typography
                  sx={{
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "#8A97B5",
                    mb: 1,
                  }}
                >
                  {category}
                </Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      sm: "repeat(auto-fill, minmax(150px, 1fr))",
                    },
                    gap: 1,
                  }}
                >
                  {items.map((skill) => (
                    <SkillCard key={skill.name} skill={skill} variant="neutral" />
                  ))}
                </Box>
              </Box>
            ))}
          </Stack>
        </DashboardCard>
      </Box>

      {/* Visualization */}
      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.55fr) minmax(0, 1fr)" },
        }}
      >
        <DashboardCard
          title="Skill strength by area"
          subtitle="Where your resume is strongest today"
          icon={<TrendingUp size={17} />}
        >
          <Box sx={{ height: 270, mt: 1 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analysis.categoryScores}
                layout="vertical"
                margin={{ top: 4, right: 24, bottom: 0, left: 0 }}
                barSize={18}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#EDF0F7" />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: "#8A97B5" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  width={78}
                  tick={{ fontSize: 12, fill: "#4B5875" }}
                  axisLine={false}
                  tickLine={false}
                />
                <ChartTooltip
                  cursor={{ fill: "rgba(36,71,240,0.04)" }}
                  contentStyle={{
                    borderRadius: 10,
                    border: `1px solid ${tokens.border}`,
                    fontSize: 12,
                    boxShadow: "0 10px 24px -18px rgba(15,27,51,0.5)",
                  }}
                  formatter={(value) => [`${value} / 100`, "Score"]}
                />
                <Bar dataKey="score" radius={[0, 6, 6, 0]}>
                  {analysis.categoryScores.map((entry) => (
                    <Cell
                      key={entry.category}
                      fill={entry.score >= 70 ? tokens.primary : entry.score >= 50 ? "#5B76F5" : "#A78BFA"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </DashboardCard>

        <DashboardCard title="Next best actions" icon={<Lightbulb size={17} />}>
          <Stack spacing={1.5}>
            {analysis.suggestions.slice(0, 3).map((suggestion, index) => (
              <Box
                key={suggestion.title}
                sx={{
                  p: 1.75,
                  borderRadius: 2.5,
                  border: `1px solid ${tokens.border}`,
                  bgcolor: "#FBFCFE",
                }}
              >
                <Stack direction="row" spacing={1.25} alignItems="flex-start">
                  <Box
                    sx={{
                      width: 20,
                      height: 20,
                      borderRadius: "50%",
                      bgcolor: tokens.primarySoft,
                      color: tokens.primary,
                      fontSize: 11,
                      fontWeight: 700,
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                      mt: 0.1,
                    }}
                  >
                    {index + 1}
                  </Box>
                  <Box>
                    <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#3E4C69", mb: 0.25 }}>
                      {suggestion.title}
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, color: tokens.textMuted, lineHeight: 1.55 }}>
                      {suggestion.detail}
                    </Typography>
                  </Box>
                </Stack>
              </Box>
            ))}
          </Stack>
          <Button
            fullWidth
            variant="outlined"
            size="small"
            endIcon={<ArrowRight size={14} />}
            onClick={() => navigate("/learning-roadmap")}
            sx={{ mt: 2 }}
          >
            Build a learning plan
          </Button>
        </DashboardCard>
      </Box>

      {/* Strengths / improvements */}
      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
        }}
      >
        <DashboardCard title="Strengths" icon={<CheckCircle2 size={17} />}>
          <Stack spacing={2}>
            {analysis.strengths.map((item) => (
              <Box key={item.title}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.4 }}>
                  <CheckCircle2 size={15} color={tokens.success} />
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#22503F" }}>
                    {item.title}
                  </Typography>
                </Stack>
                <Typography sx={{ fontSize: 12.5, color: tokens.textMuted, lineHeight: 1.65, pl: 3 }}>
                  {item.detail}
                </Typography>
              </Box>
            ))}
          </Stack>
        </DashboardCard>

        <DashboardCard title="Areas for improvement" icon={<AlertCircle size={17} />}>
          <Stack spacing={2}>
            {analysis.improvements.map((item) => (
              <Box key={item.title}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.4 }}>
                  <AlertCircle size={15} color="#C2771E" />
                  <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#7A4A10" }}>
                    {item.title}
                  </Typography>
                </Stack>
                <Typography sx={{ fontSize: 12.5, color: tokens.textMuted, lineHeight: 1.65, pl: 3 }}>
                  {item.detail}
                </Typography>
              </Box>
            ))}
          </Stack>
        </DashboardCard>
      </Box>

      {/* Suggestions */}
      <DashboardCard
        title="Resume improvement suggestions"
        subtitle="Ordered by likely impact on callbacks"
        icon={<Lightbulb size={17} />}
      >
        <Stack spacing={0} divider={<Divider flexItem />}>
          {analysis.suggestions.map((suggestion, index) => {
            const impact = IMPACT_STYLE[suggestion.impact] ?? IMPACT_STYLE.Low;
            return (
              <Stack
                key={suggestion.title}
                direction={{ xs: "column", sm: "row" }}
                spacing={{ xs: 1, sm: 2 }}
                alignItems={{ xs: "flex-start", sm: "center" }}
                sx={{ py: 2, "&:first-of-type": { pt: 0.5 }, "&:last-of-type": { pb: 0.5 } }}
              >
                <Typography
                  sx={{
                    width: 26,
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#A3AEC6",
                    flexShrink: 0,
                  }}
                >
                  {String(index + 1).padStart(2, "0")}
                </Typography>
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: "#3E4C69", mb: 0.25 }}>
                    {suggestion.title}
                  </Typography>
                  <Typography sx={{ fontSize: 12.5, color: tokens.textMuted, lineHeight: 1.6 }}>
                    {suggestion.detail}
                  </Typography>
                </Box>
                <Chip
                  label={`${suggestion.impact} impact`}
                  size="small"
                  sx={{
                    bgcolor: impact.bg,
                    color: impact.color,
                    border: `1px solid ${impact.border}`,
                    fontSize: 11,
                    fontWeight: 600,
                    height: 24,
                    flexShrink: 0,
                  }}
                />
              </Stack>
            );
          })}
        </Stack>
      </DashboardCard>

      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "stretch", sm: "center" },
          gap: 2,
          border: `1px solid ${tokens.border}`,
          borderRadius: 4,
          bgcolor: "#fff",
          p: 2.5,
        }}
      >
        <Box>
          <Typography sx={{ fontSize: 13.5, fontWeight: 600 }}>Ready to close the gaps?</Typography>
          <Typography sx={{ fontSize: 12.5, color: tokens.textMuted }}>
            Compare your skills against a target role and see what is missing.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button
            size="small"
            variant="outlined"
            onClick={() => navigate("/career-recommendations")}
            endIcon={<ArrowUpRight size={14} />}
          >
            Career matches
          </Button>
          <Button
            size="small"
            variant="contained"
            onClick={() => navigate("/skill-gap")}
            endIcon={<ArrowRight size={14} />}
          >
            Open skill gap
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}
