import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CircleDashed,
  Clock3,
  Plus,
  RotateCcw,
  Target,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import DashboardCard from "../components/DashboardCard";
import ScoreRing from "../components/ScoreRing";
import SkillCard from "../components/SkillCard";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import { useCareer } from "../context/CareerContext";
import { getSkillGap } from "../services/careerService";
import { skillGuides } from "../services/mockData";
import { hasSkill, matchPercentage, missingSkills } from "../utils/matching";
import { tokens } from "../theme";

export default function SkillGap() {
  const navigate = useNavigate();
  const { skills, analysis, roles, catalog, loading, addSkill, removeSkill } = useCareer();
  const [roleId, setRoleId] = useState("full-stack");
  const [newSkill, setNewSkill] = useState(null);
  const [formError, setFormError] = useState("");
  const [gapInsights, setGapInsights] = useState(null);
  const [gapAnalysisSource, setGapAnalysisSource] = useState("rules");

  const role = roles.find((item) => item.id === roleId) ?? roles[0];
  const requiredSkillList = role?.requiredSkills ?? [];
  const match = matchPercentage(role, skills);
  const missing = missingSkills(role, skills);

  useEffect(() => {
    let cancelled = false;
    setGapInsights(null);
    setGapAnalysisSource("rules");
    if (loading || !role?.id) return () => { cancelled = true; };

    getSkillGap(role.id, skills)
      .then((result) => {
        if (cancelled) return;
        setGapInsights(result.gapInsights || null);
        setGapAnalysisSource(result.gapAnalysisSource || "rules");
      })
      .catch(() => {
        if (!cancelled) setGapAnalysisSource("rules");
      });

    return () => {
      cancelled = true;
    };
  }, [loading, role?.id, skills]);

  const comparisonData = useMemo(
    () =>
      requiredSkillList.map((item) => {
        const owned = skills.find((skill) => skill.name.toLowerCase() === item.name.toLowerCase());
        return {
          name: item.name,
          Current: owned?.level ?? 0,
          Target: item.weight,
        };
      }),
    [role, skills, requiredSkillList]
  );

  const focusSkills = useMemo(
    () =>
      [...requiredSkillList]
        .filter((item) => missing.includes(item.name))
        .sort((a, b) => b.weight - a.weight)
        .slice(0, 5)
        .map((item) => ({
          ...item,
          priority: item.weight >= 85 ? "Critical" : item.weight >= 72 ? "Important" : "Helpful",
          insight: gapInsights?.missing?.find((entry) => entry.skill.toLowerCase() === item.name.toLowerCase()),
          guide: skillGuides[item.name] ?? {
            duration: "Self-paced",
            resource: "Official documentation and a small project",
            why: "This skill appears in the role's core requirements.",
          },
        })),
    [role, missing, requiredSkillList, gapInsights]
  );

  if (loading) {
    return <LoadingSpinner label="Loading career roles…" py={10} />;
  }

  if (!role) {
    return (
      <EmptyState
        icon={<Target size={22} />}
        title="No career roles available"
        description="An administrator must publish a role before a skill gap can be calculated."
      />
    );
  }

  const availableSkills = catalog.filter(
    (name) => !skills.some((skill) => skill.name.toLowerCase() === name.toLowerCase())
  );

  const handleAdd = () => {
    if (!newSkill) {
      setFormError("Choose a skill from the list before adding it.");
      return;
    }
    addSkill(newSkill);
    setNewSkill(null);
    setFormError("");
  };

  const resetSkills = () => {
    (analysis?.skills ?? []).forEach((skill) => {
      if (!skills.some((owned) => owned.name.toLowerCase() === skill.name.toLowerCase())) {
        addSkill(skill.name);
      }
    });
  };

  const ownedLevel = role.requiredSkills.reduce((sum, item) => {
    const owned = skills.find((skill) => skill.name.toLowerCase() === item.name.toLowerCase());
    return sum + (owned ? owned.level : 0);
  }, 0);
  const maxLevel = role.requiredSkills.reduce((sum, item) => sum + item.weight, 0);

  return (
    <Box sx={{ display: "grid", gap: 3 }}>
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "stretch", md: "flex-end" },
          gap: 2.5,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontSize: { xs: 23, sm: 26 }, mb: 0.75 }}>
            Skill gap analysis
          </Typography>
          <Typography sx={{ fontSize: 14, color: tokens.textMuted, maxWidth: 560 }}>
            Choose a target role to compare the skills on your resume with what hiring teams expect.
          </Typography>
        </Box>
        <FormControl
          size="small"
          sx={{ minWidth: { xs: "100%", sm: 280 }, bgcolor: "#fff", borderRadius: 2.5 }}
        >
          <InputLabel id="target-role-label">Target role</InputLabel>
          <Select
            labelId="target-role-label"
            id="target-role"
            label="Target role"
            value={roleId}
            onChange={(event) => setRoleId(event.target.value)}
          >
            {roles.map((item) => (
              <MenuItem key={item.id} value={item.id}>
                {item.title}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Role + match */}
      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.6fr) minmax(0, 1fr)" },
        }}
      >
        <DashboardCard
          title={role.title}
          subtitle="Role overview"
          icon={<Target size={17} />}
          action={<Chip label={role.demand} size="small" sx={{ bgcolor: "#EDF5FF", color: "#2462B8", fontSize: 11, fontWeight: 600 }} />}
        >
          <Typography sx={{ fontSize: 13.5, color: "#3E4C69", lineHeight: 1.7, mb: 2.5 }}>
            {role.description}
          </Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0,1fr))" },
              gap: 1.5,
            }}
          >
            {[
              { label: "Projected growth", value: role.growth },
              { label: "Indicative salary", value: role.salary },
              { label: "Skills required", value: `${role.requiredSkills.length} core skills` },
            ].map((item) => (
              <Box
                key={item.label}
                sx={{
                  border: `1px solid ${tokens.border}`,
                  borderRadius: 2.5,
                  bgcolor: "#FBFCFE",
                  px: 1.75,
                  py: 1.5,
                }}
              >
                <Typography sx={{ fontSize: 11, color: "#8A97B5", mb: 0.5 }}>{item.label}</Typography>
                <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#3E4C69" }}>{item.value}</Typography>
              </Box>
            ))}
          </Box>
        </DashboardCard>

        <DashboardCard title="Current match" subtitle="Weighted by role importance" icon={<TrendingUp size={17} />}>
          <ScoreRing value={match} size={150} label="Role match" color={match >= 70 ? tokens.success : tokens.primary} />
          <Stack direction="row" justifyContent="space-around" sx={{ mt: 2.5 }}>
            <Box sx={{ textAlign: "center" }}>
              <Typography sx={{ fontSize: 17, fontWeight: 700 }}>{role.requiredSkills.length - missing.length}</Typography>
              <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>Matched</Typography>
            </Box>
            <Divider orientation="vertical" flexItem />
            <Box sx={{ textAlign: "center" }}>
              <Typography sx={{ fontSize: 17, fontWeight: 700, color: missing.length ? "#B45309" : tokens.success }}>
                {missing.length}
              </Typography>
              <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>Missing</Typography>
            </Box>
            <Divider orientation="vertical" flexItem />
            <Box sx={{ textAlign: "center" }}>
              <Typography sx={{ fontSize: 17, fontWeight: 700 }}>
                {Math.round((ownedLevel / maxLevel) * 100)}%
              </Typography>
              <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>Depth</Typography>
            </Box>
          </Stack>
          <Button
            fullWidth
            variant="contained"
            size="small"
            endIcon={<ArrowRight size={14} />}
            onClick={() => navigate("/learning-roadmap")}
            sx={{ mt: 2.5 }}
          >
            View learning plan
          </Button>
        </DashboardCard>
      </Box>

      {/* Comparison chart */}
      <DashboardCard
        title="Skill comparison"
        subtitle="Your proficiency against the level expected for this role"
        icon={<TrendingUp size={17} />}
      >
        <Box sx={{ height: Math.max(280, comparisonData.length * 38), mt: 1 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={comparisonData}
              layout="vertical"
              margin={{ top: 4, right: 24, bottom: 0, left: 8 }}
              barGap={4}
              barSize={9}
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
                dataKey="name"
                width={96}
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
              />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} iconType="circle" iconSize={8} />
              <Bar dataKey="Current" fill={tokens.primary} radius={[0, 5, 5, 0]} />
              <Bar dataKey="Target" fill="#D9DFEC" radius={[0, 5, 5, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </DashboardCard>

      {/* Skills columns */}
      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, minmax(0,1fr))" },
          alignItems: "start",
        }}
      >
        <DashboardCard title="Your skills" subtitle={`${skills.length} skills in your profile`} icon={<CircleDashed size={17} />}>
          {skills.length === 0 ? (
            <EmptyState
              compact
              title="No skills yet"
              description="Add skills manually or upload a resume to extract them."
              action={
                <Button size="small" variant="outlined" onClick={resetSkills}>
                  Restore resume skills
                </Button>
              }
            />
          ) : (
            <>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(125px, 1fr))",
                  gap: 1,
                  maxHeight: 260,
                  overflowY: "auto",
                  pr: 0.5,
                }}
              >
                {skills.map((skill) => (
                  <SkillCard key={skill.name} skill={skill} variant="neutral" onRemove={removeSkill} />
                ))}
              </Box>

              <Divider sx={{ my: 2 }} />

              <Stack spacing={1.25}>
                <Autocomplete
                  size="small"
                  options={availableSkills}
                  value={newSkill}
                  onChange={(_, value) => {
                    setNewSkill(value);
                    setFormError("");
                  }}
                  renderInput={(params) => (
                    <TextField {...params} label="Add a skill" placeholder="Search skills" />
                  )}
                  noOptionsText="All catalog skills added"
                />
                {formError && (
                  <Typography role="alert" sx={{ fontSize: 11.5, color: tokens.danger }}>
                    {formError}
                  </Typography>
                )}
                <Stack direction="row" spacing={1}>
                  <Button size="small" variant="outlined" startIcon={<Plus size={14} />} onClick={handleAdd} disabled={!newSkill}>
                    Add skill
                  </Button>
                  <Button size="small" variant="text" startIcon={<RotateCcw size={13} />} onClick={resetSkills} sx={{ color: tokens.textMuted }}>
                    Reset
                  </Button>
                </Stack>
              </Stack>
            </>
          )}
        </DashboardCard>

        <DashboardCard title="Required for role" subtitle="Core skills hiring teams screen for" icon={<CheckCircle2 size={17} />}>
          <Stack spacing={1}>
            {role.requiredSkills.map((item) => {
              const owned = hasSkill(skills, item.name);
              return (
                <Stack
                  key={item.name}
                  direction="row"
                  alignItems="center"
                  spacing={1.25}
                  sx={{ py: 0.5 }}
                >
                  {owned ? (
                    <CheckCircle2 size={15} color={tokens.success} />
                  ) : (
                    <XCircle size={15} color="#C2771E" />
                  )}
                  <Typography sx={{ fontSize: 12.5, color: "#3E4C69", flexGrow: 1 }}>
                    {item.name}
                  </Typography>
                  <Typography sx={{ fontSize: 11, color: owned ? tokens.success : "#B45309", fontWeight: 600 }}>
                    {owned ? "Matched" : "Missing"}
                  </Typography>
                </Stack>
              );
            })}
          </Stack>
          {gapInsights?.matched?.length > 0 && (
            <>
              <Divider sx={{ my: 1.5 }} />
              <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: tokens.textMuted, mb: 0.75 }}>
                How your matched skills help
              </Typography>
              <Stack spacing={0.75}>
                {gapInsights.matched.map((item) => (
                  <Typography key={item.skill} sx={{ fontSize: 11.5, color: tokens.textMuted, lineHeight: 1.55 }}>
                    <strong style={{ color: "#3E4C69", fontWeight: 600 }}>{item.skill}:</strong> {item.explanation}
                  </Typography>
                ))}
              </Stack>
            </>
          )}
        </DashboardCard>

        <DashboardCard title="Missing skills" subtitle="Add these to close the gap" icon={<Target size={17} />}>
          {missing.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 4 }}>
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: "50%",
                  bgcolor: "#ECFDF5",
                  color: tokens.success,
                  display: "grid",
                  placeItems: "center",
                  mx: "auto",
                  mb: 1.5,
                }}
              >
                <CheckCircle2 size={20} />
              </Box>
              <Typography sx={{ fontSize: 13.5, fontWeight: 600 }}>Full coverage</Typography>
              <Typography sx={{ fontSize: 12.5, color: tokens.textMuted }}>
                You meet every core skill for this role.
              </Typography>
            </Box>
          ) : (
            <Stack spacing={1}>
              {missing.map((name) => (
                <Box
                  key={name}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    border: "1px solid #F6E0C6",
                    bgcolor: "#FFF9F2",
                    borderRadius: 2,
                    px: 1.4,
                    py: 1,
                  }}
                >
                  <Typography sx={{ fontSize: 12.5, color: "#8A4F12", flexGrow: 1 }}>{name}</Typography>
                  <Chip
                    size="small"
                    label="Add"
                    onClick={() => addSkill(name)}
                    icon={<Plus size={12} />}
                    sx={{
                      height: 22,
                      fontSize: 11,
                      bgcolor: "#fff",
                      color: "#9A5B12",
                      border: "1px solid #F0D8BC",
                      "& .MuiChip-icon": { color: "#9A5B12", width: 12 },
                      cursor: "pointer",
                    }}
                  />
                </Box>
              ))}
            </Stack>
          )}
          <Typography sx={{ fontSize: 11.5, color: tokens.textMuted, mt: 2, lineHeight: 1.6 }}>
            Adding a skill marks it as familiar. Proficiency still grows through practice and projects.
          </Typography>
        </DashboardCard>
      </Box>

      {/* Recommended learning */}
      <DashboardCard
        title="Recommended skills to learn"
        subtitle="Prioritised by how strongly this role weights them"
        icon={<BookOpen size={17} />}
        action={(
          <Chip
            size="small"
            label={gapAnalysisSource === "ai" ? "AI-assisted" : "Rule-based"}
            sx={{ height: 22, fontSize: 10.5, bgcolor: "#F2F5FC", color: "#55617D" }}
          />
        )}
      >
        {gapInsights?.summary && (
          <Typography sx={{ fontSize: 12.5, color: tokens.textMuted, lineHeight: 1.6, mb: 1.5 }}>
            {gapInsights.summary}
          </Typography>
        )}
        {focusSkills.length === 0 ? (
          <EmptyState
            compact
            icon={<CheckCircle2 size={20} />}
            title="No gaps left for this role"
            description="Explore another target role or strengthen the depth of your existing skills."
          />
        ) : (
          <Stack spacing={0} divider={<Divider flexItem />}>
            {focusSkills.map((item, index) => (
              <Box
                key={item.name}
                sx={{ py: 2, "&:first-of-type": { pt: 0.5 }, "&:last-of-type": { pb: 0.5 } }}
              >
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  justifyContent="space-between"
                  alignItems={{ xs: "flex-start", sm: "center" }}
                  spacing={1}
                  sx={{ mb: 0.75 }}
                >
                  <Stack direction="row" spacing={1.25} alignItems="center">
                    <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#A3AEC6", width: 22 }}>
                      {String(index + 1).padStart(2, "0")}
                    </Typography>
                    <Typography sx={{ fontSize: 13.5, fontWeight: 600 }}>{item.name}</Typography>
                    <Chip
                      label={item.priority}
                      size="small"
                      sx={{
                        height: 21,
                        fontSize: 10.5,
                        fontWeight: 600,
                        bgcolor:
                          item.priority === "Critical" ? "#FEF2F2" : item.priority === "Important" ? "#FFFBEB" : "#F2F5FC",
                        color:
                          item.priority === "Critical" ? "#B42323" : item.priority === "Important" ? "#946200" : "#55617D",
                      }}
                    />
                  </Stack>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <Clock3 size={13} color="#8A97B5" />
                    <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>{item.guide.duration}</Typography>
                  </Stack>
                </Stack>
                <Typography sx={{ fontSize: 12.5, color: tokens.textMuted, lineHeight: 1.65, pl: 3.5, mb: 0.5 }}>
                  {item.insight?.whyItMatters || item.guide.why}
                </Typography>
                {item.insight?.readinessBenefit && (
                  <Typography sx={{ fontSize: 12, color: tokens.textMuted, lineHeight: 1.6, pl: 3.5, mb: 0.75 }}>
                    {item.insight.readinessBenefit}
                  </Typography>
                )}
                <Typography sx={{ fontSize: 12, color: "#55617D", pl: 3.5 }}>
                  <strong style={{ fontWeight: 600 }}>Start with:</strong> {item.guide.resource}
                </Typography>
              </Box>
            ))}
          </Stack>
        )}
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} sx={{ mt: 2.5 }}>
          <Button variant="contained" size="small" endIcon={<ArrowRight size={14} />} onClick={() => navigate("/learning-roadmap")}>
            Open learning roadmap
          </Button>
          <Button variant="text" size="small" onClick={() => navigate("/career-recommendations")}>
            Compare other roles
          </Button>
        </Stack>
      </DashboardCard>

      <Alert severity="info" sx={{ borderRadius: 3, fontSize: 12.5 }}>
        Match percentages are indicative. They reflect skill coverage weighted by importance — not
        your overall candidacy.
      </Alert>
    </Box>
  );
}
