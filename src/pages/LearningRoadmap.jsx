import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  Chip,
  Divider,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  FolderGit2,
  RotateCcw,
  Sparkles,
  Target,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import DashboardCard from "../components/DashboardCard";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import { useCareer } from "../context/CareerContext";
import { USE_MOCK, getRoadmap } from "../services/careerService";
import { tokens } from "../theme";

const LEVEL_COLORS = {
  Foundation: { bg: "#EEF1FE", color: "#3550C4" },
  Core: { bg: "#F2EFFE", color: "#6041C9" },
  Quality: { bg: "#FFF7ED", color: "#9A5B12" },
  Launch: { bg: "#ECFDF5", color: "#0B7252" },
};

function phaseStatus(phase) {
  const done = phase.topics.filter((topic) => topic.done).length;
  if (done === phase.topics.length) return "Completed";
  if (done > 0) return "In progress";
  return "Upcoming";
}

export default function LearningRoadmap() {
  const navigate = useNavigate();
  const { roadmap, roadmapProgress, toggleTopic, resetRoadmap, loading } = useCareer();
  const [learningPlan, setLearningPlan] = useState(null);
  const [learningPlanSource, setLearningPlanSource] = useState("rules");

  useEffect(() => {
    let cancelled = false;
    if (loading || USE_MOCK || !roadmap.roleId) return () => { cancelled = true; };

    getRoadmap(roadmap.roleId, { includeLearningRecommendations: true })
      .then((result) => {
        if (cancelled) return;
        setLearningPlan(result.learningRecommendations || null);
        setLearningPlanSource(result.learningRecommendationsSource || "rules");
      })
      .catch(() => {
        if (!cancelled) {
          setLearningPlan(null);
          setLearningPlanSource("rules");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [loading, roadmap.roleId]);

  if (loading) {
    return <LoadingSpinner label="Loading your roadmap…" py={10} />;
  }

  if (!roadmap.phases.length) {
    return (
      <EmptyState
        icon={<Target size={22} />}
        title="No roadmap yet"
        description="Analyze a resume first. Your roadmap is built from the skills you still need."
        action={
          <Button variant="contained" onClick={() => navigate("/resume-upload")}>
            Analyze resume
          </Button>
        }
      />
    );
  }

  const allTopics = roadmap.phases.flatMap((phase) => phase.topics);
  const completedTopics = allTopics.filter((topic) => topic.done).length;
  const nextPhase = roadmap.phases.find((phase) =>
    phase.topics.some((topic) => !topic.done)
  );
  const nextTopic = nextPhase?.topics.find((topic) => !topic.done);

  return (
    <Box sx={{ display: "grid", gap: 3 }}>
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", md: "flex-end" },
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontSize: { xs: 23, sm: 26 }, mb: 0.75 }}>
            Learning roadmap
          </Typography>
          <Typography sx={{ fontSize: 14, color: tokens.textMuted, maxWidth: 600 }}>
            {roadmap.summary}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} flexShrink={0}>
          <Chip
            label={`${roadmap.role} · ${roadmap.totalWeeks} weeks`}
            size="small"
            sx={{ bgcolor: tokens.primarySoft, color: tokens.primaryDark, fontWeight: 600, fontSize: 11.5, height: 28 }}
          />
        </Stack>
      </Box>

      {!USE_MOCK && learningPlan && (
        <DashboardCard
          title="Personalised skill recommendations"
          subtitle={learningPlan.summary}
          icon={<Sparkles size={17} />}
          action={(
            <Chip
              size="small"
              label={learningPlanSource === "ai" ? "AI-assisted" : "Rule-based"}
              sx={{ height: 22, fontSize: 10.5, bgcolor: "#F2F5FC", color: "#55617D" }}
            />
          )}
        >
          {learningPlan.items.length ? (
            <Stack spacing={0} divider={<Divider flexItem />}>
              {learningPlan.items.map((item) => (
                <Box key={item.skill} sx={{ py: 2, "&:first-of-type": { pt: 0.5 }, "&:last-of-type": { pb: 0.5 } }}>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 0.75 }}>
                    <Typography sx={{ fontSize: 13.5, fontWeight: 700 }}>
                      {String(item.sequence).padStart(2, "0")} · {item.skill}
                    </Typography>
                    <Chip label={item.priority} size="small" sx={{ height: 21, fontSize: 10.5 }} />
                  </Stack>
                  <Typography sx={{ fontSize: 12.5, color: tokens.textMuted, lineHeight: 1.6, mb: 1 }}>
                    {item.whyItMatters}
                  </Typography>
                  <Stack spacing={0.5} sx={{ mb: 1 }}>
                    {item.beginnerSteps.map((step, index) => (
                      <Typography key={`${index}-${step}`} sx={{ fontSize: 12.5, color: "#3E4C69", lineHeight: 1.55 }}>
                        {index + 1}. {step}
                      </Typography>
                    ))}
                  </Stack>
                  <Typography sx={{ fontSize: 12, color: tokens.textMuted, lineHeight: 1.6, mb: item.resource ? 0.75 : 0 }}>
                    Practice: {item.practiceActivity}
                  </Typography>
                  {item.resource && (
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={0.25} alignItems={{ xs: "flex-start", sm: "center" }}>
                      <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>
                        {item.resource.title} · {item.resource.type} · {item.resource.duration}
                      </Typography>
                      {item.resource.url && (
                        <Button
                          component="a"
                          href={item.resource.url}
                          target="_blank"
                          rel="noreferrer"
                          size="small"
                          sx={{ fontSize: 11.5, minWidth: 0, py: 0.25 }}
                        >
                          Open resource
                        </Button>
                      )}
                    </Stack>
                  )}
                </Box>
              ))}
            </Stack>
          ) : (
            <Typography sx={{ fontSize: 12.5, color: tokens.textMuted }}>
              No missing role skills were found in the latest resume analysis. Your existing roadmap remains available below.
            </Typography>
          )}
        </DashboardCard>
      )}

      {/* Progress overview */}
      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1.6fr) minmax(0, 1fr)" },
        }}
      >
        <Box
          sx={{
            border: `1px solid ${tokens.border}`,
            borderRadius: 4,
            bgcolor: "#fff",
            p: { xs: 2.5, sm: 3 },
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1.5}
            sx={{ mb: 2 }}
          >
            <Box>
              <Typography sx={{ fontSize: 13.5, fontWeight: 700 }}>Overall progress</Typography>
              <Typography sx={{ fontSize: 12.5, color: tokens.textMuted }}>
                {completedTopics} of {allTopics.length} topics complete across {roadmap.phases.length} phases
              </Typography>
            </Box>
            <Stack direction="row" alignItems="baseline" spacing={0.75}>
              <Typography
                sx={{
                  fontFamily: '"Plus Jakarta Sans", Inter, sans-serif',
                  fontSize: 30,
                  fontWeight: 800,
                  letterSpacing: "-0.03em",
                  color: tokens.primary,
                }}
              >
                {roadmapProgress}%
              </Typography>
              <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>complete</Typography>
            </Stack>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={roadmapProgress}
            sx={{ height: 9, "& .MuiLinearProgress-bar": { bgcolor: tokens.primary } }}
          />
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2.5}
            sx={{ mt: 3 }}
            divider={<Divider orientation="vertical" flexItem sx={{ display: { xs: "none", sm: "block" } }} />}
          >
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: 11, color: "#8A97B5", mb: 0.4 }}>COMPLETED TOPICS</Typography>
              <Typography sx={{ fontSize: 16, fontWeight: 700 }}>{completedTopics}</Typography>
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: 11, color: "#8A97B5", mb: 0.4 }}>REMAINING</Typography>
              <Typography sx={{ fontSize: 16, fontWeight: 700 }}>{allTopics.length - completedTopics}</Typography>
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: 11, color: "#8A97B5", mb: 0.4 }}>ESTIMATED TOTAL</Typography>
              <Typography sx={{ fontSize: 16, fontWeight: 700 }}>{roadmap.totalWeeks} weeks</Typography>
            </Box>
          </Stack>
        </Box>

        <DashboardCard title="Next up" icon={<Sparkles size={17} />}>
          {nextPhase && nextTopic ? (
            <>
              <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: tokens.primary, textTransform: "uppercase", mb: 0.75 }}>
                {nextPhase.title}
              </Typography>
              <Typography sx={{ fontSize: 15, fontWeight: 600, mb: 0.75, lineHeight: 1.4 }}>
                {nextTopic.name}
              </Typography>
              <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 2 }}>
                <Clock3 size={13} color="#8A97B5" />
                <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>
                  {nextPhase.duration} · {nextPhase.level}
                </Typography>
              </Stack>
              <Button
                size="small"
                variant="outlined"
                endIcon={<Check size={14} />}
                onClick={() => toggleTopic(nextPhase.id, nextTopic.name)}
              >
                Mark as complete
              </Button>
            </>
          ) : (
            <Stack alignItems="flex-start" spacing={1}>
              <CheckCircle2 size={26} color={tokens.success} />
              <Typography sx={{ fontSize: 14, fontWeight: 600 }}>Roadmap complete</Typography>
              <Typography sx={{ fontSize: 12.5, color: tokens.textMuted }}>
                Re-analyze your resume to see how your readiness has changed.
              </Typography>
              <Button size="small" variant="contained" onClick={() => navigate("/resume-upload")}>
                Re-analyze resume
              </Button>
            </Stack>
          )}
          <Divider sx={{ my: 2 }} />
          <Button
            size="small"
            onClick={resetRoadmap}
            startIcon={<RotateCcw size={13} />}
            sx={{ color: tokens.textMuted, px: 0.5 }}
          >
            Reset progress
          </Button>
        </DashboardCard>
      </Box>

      {/* Timeline */}
      <Box sx={{ position: "relative", pl: { xs: 0, sm: 0 } }}>
        <Box className="roadmap-line" sx={{ display: { xs: "none", sm: "block" } }} />
        <Stack spacing={2.5}>
          {roadmap.phases.map((phase, index) => {
            const status = phaseStatus(phase);
            const doneCount = phase.topics.filter((topic) => topic.done).length;
            const phaseProgress = Math.round((doneCount / phase.topics.length) * 100);
            const levelStyle = LEVEL_COLORS[phase.level] ?? LEVEL_COLORS.Core;

            return (
              <Box
                key={phase.id}
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "40px minmax(0,1fr)" },
                  gap: { xs: 0, sm: 2.5 },
                }}
              >
                <Box sx={{ display: { xs: "none", sm: "flex" }, justifyContent: "center", pt: 2.5 }}>
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: "50%",
                      display: "grid",
                      placeItems: "center",
                      fontWeight: 700,
                      fontSize: 13,
                      bgcolor: status === "Completed" ? "#ECFDF5" : status === "In progress" ? tokens.primary : "#FFFFFF",
                      color: status === "Completed" ? tokens.success : status === "In progress" ? "#fff" : "#8A97B5",
                      border: `1px solid ${
                        status === "Completed" ? "#C7EFE0" : status === "In progress" ? tokens.primary : tokens.border
                      }`,
                      boxShadow: status === "In progress" ? "0 0 0 4px rgba(36,71,240,0.08)" : "none",
                      position: "relative",
                      zIndex: 1,
                    }}
                  >
                    {status === "Completed" ? <Check size={16} strokeWidth={3} /> : String(index + 1).padStart(2, "0")}
                  </Box>
                </Box>

                <Box
                  sx={{
                    border: `1px solid ${tokens.border}`,
                    borderRadius: 4,
                    bgcolor: "#fff",
                    p: { xs: 2.5, sm: 3 },
                    transition: "border-color 160ms ease, box-shadow 160ms ease",
                    "&:hover": { borderColor: "#D5DDF0", boxShadow: "0 12px 30px -26px rgba(15,27,51,0.5)" },
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: { xs: "column", md: "row" },
                      justifyContent: "space-between",
                      alignItems: { xs: "flex-start", md: "flex-start" },
                      gap: 1.5,
                      mb: 1.25,
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.75 }} flexWrap="wrap" useFlexGap>
                        <Typography
                          sx={{
                            fontSize: 10.5,
                            fontWeight: 700,
                            letterSpacing: "0.1em",
                            color: "#A3AEC6",
                          }}
                        >
                          PHASE {String(index + 1).padStart(2, "0")}
                        </Typography>
                        <Chip
                          label={phase.level}
                          size="small"
                          sx={{ height: 21, fontSize: 10.5, fontWeight: 600, bgcolor: levelStyle.bg, color: levelStyle.color }}
                        />
                        <Chip
                          label={status}
                          size="small"
                          sx={{
                            height: 21,
                            fontSize: 10.5,
                            fontWeight: 600,
                            bgcolor:
                              status === "Completed" ? "#ECFDF5" : status === "In progress" ? tokens.primarySoft : "#F2F5FC",
                            color:
                              status === "Completed" ? "#0B7252" : status === "In progress" ? tokens.primaryDark : "#6B7896",
                          }}
                        />
                      </Stack>
                      <Typography variant="h6" sx={{ fontSize: 17, mb: 0.5 }}>
                        {phase.title}
                      </Typography>
                      <Typography sx={{ fontSize: 13, color: tokens.textMuted, lineHeight: 1.65, maxWidth: 640 }}>
                        {phase.description}
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={0.75} alignItems="center" flexShrink={0}>
                      <Clock3 size={14} color="#8A97B5" />
                      <Typography sx={{ fontSize: 12, color: tokens.textMuted, whiteSpace: "nowrap" }}>
                        {phase.duration}
                      </Typography>
                    </Stack>
                  </Box>

                  <Box sx={{ mt: 2, mb: 1 }}>
                    <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.6 }}>
                      <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>
                        {doneCount} of {phase.topics.length} topics
                      </Typography>
                      <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: tokens.textMuted }}>
                        {phaseProgress}%
                      </Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={phaseProgress}
                      sx={{
                        height: 5,
                        "& .MuiLinearProgress-bar": {
                          bgcolor: status === "Completed" ? tokens.success : tokens.primary,
                        },
                      }}
                    />
                  </Box>

                  <Box sx={{ mt: 2 }}>
                    {phase.topics.map((topic) => (
                      <Stack
                        key={topic.name}
                        direction="row"
                        alignItems="center"
                        spacing={0.5}
                        sx={{
                          borderRadius: 2,
                          px: 0.5,
                          py: 0.25,
                          transition: "background-color 140ms ease",
                          "&:hover": { bgcolor: "#FAFBFE" },
                        }}
                      >
                        <Checkbox
                          checked={topic.done}
                          onChange={() => toggleTopic(phase.id, topic.name)}
                          size="small"
                          inputProps={{ "aria-label": `${topic.done ? "Mark incomplete" : "Mark complete"}: ${topic.name}` }}
                          sx={{
                            color: "#C9D2E5",
                            p: 0.75,
                            "&.Mui-checked": { color: tokens.primary },
                          }}
                        />
                        <Typography
                          sx={{
                            fontSize: 13,
                            color: topic.done ? "#8A97B5" : "#3E4C69",
                            textDecoration: topic.done ? "line-through" : "none",
                          }}
                        >
                          {topic.name}
                        </Typography>
                      </Stack>
                    ))}
                  </Box>

                  <Box
                    sx={{
                      mt: 2,
                      p: 2,
                      borderRadius: 3,
                      bgcolor: "#F8FAFE",
                      border: `1px solid ${tokens.border}`,
                      display: "flex",
                      gap: 1.5,
                      alignItems: "flex-start",
                    }}
                  >
                    <Box
                      aria-hidden
                      sx={{
                        width: 30,
                        height: 30,
                        borderRadius: "9px",
                        bgcolor: "#fff",
                        border: `1px solid ${tokens.border}`,
                        color: tokens.violet,
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0,
                      }}
                    >
                      <FolderGit2 size={15} />
                    </Box>
                    <Box>
                      <Typography sx={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.08em", color: "#8A97B5", textTransform: "uppercase", mb: 0.3 }}>
                        Practical project
                      </Typography>
                      <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#3E4C69", mb: 0.25 }}>
                        {phase.project.title}
                      </Typography>
                      <Typography sx={{ fontSize: 12.5, color: tokens.textMuted, lineHeight: 1.6 }}>
                        {phase.project.detail}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Stack>
      </Box>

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
          <Typography sx={{ fontSize: 13.5, fontWeight: 600 }}>Keep the plan honest</Typography>
          <Typography sx={{ fontSize: 12.5, color: tokens.textMuted }}>
            Re-analyze your resume after each phase to see the score and role match move.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} flexShrink={0}>
          <Button size="small" variant="outlined" startIcon={<Target size={14} />} onClick={() => navigate("/skill-gap")}>
            Skill gap
          </Button>
          <Button size="small" variant="contained" endIcon={<ArrowRight size={14} />} onClick={() => navigate("/resume-upload")}>
            Re-analyze
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}
