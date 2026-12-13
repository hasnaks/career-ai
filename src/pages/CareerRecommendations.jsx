import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Compass,
  X,
  XCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import DashboardCard from "../components/DashboardCard";
import { CardSkeleton } from "../components/LoadingSpinner";
import EmptyState from "../components/EmptyState";
import { getRecommendations } from "../services/careerService";
import { useCareer } from "../context/CareerContext";
import { tokens } from "../theme";

const FILTERS = [
  { id: "all", label: "All roles" },
  { id: "strong", label: "Strong match · 70%+" },
  { id: "explore", label: "Worth exploring" },
];

export default function CareerRecommendations() {
  const navigate = useNavigate();
  const { skills } = useCareer();
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    getRecommendations(skills)
      .then((result) => {
        if (!cancelled) setRoles(result);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Could not load recommendations.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [skills, reloadKey]);

  const visibleRoles = roles.filter((role) => {
    if (filter === "strong") return role.match >= 70;
    if (filter === "explore") return role.match < 70;
    return true;
  });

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
            Career recommendations
          </Typography>
          <Typography sx={{ fontSize: 14, color: tokens.textMuted, maxWidth: 600 }}>
            Roles ranked by fit with the {skills.length} skills on your profile. Open a role to see
            exactly what you already match and what is missing.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
          {FILTERS.map((item) => (
            <Chip
              key={item.id}
              label={item.label}
              onClick={() => setFilter(item.id)}
              variant={filter === item.id ? "filled" : "outlined"}
              sx={{
                bgcolor: filter === item.id ? tokens.primary : "#fff",
                color: filter === item.id ? "#fff" : "#55617D",
                borderColor: filter === item.id ? tokens.primary : tokens.border,
                fontWeight: 500,
                fontSize: 12,
                height: 30,
                "&:hover": { bgcolor: filter === item.id ? tokens.primaryDark : "#F7F9FE" },
              }}
            />
          ))}
        </Stack>
      </Box>

      {error && (
        <Box
          sx={{
            border: "1px solid #F7D6D6",
            bgcolor: "#FEF5F5",
            borderRadius: 3,
            p: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Typography sx={{ fontSize: 12.5, color: "#8F2C2C" }}>{error}</Typography>
          <Button size="small" onClick={() => setReloadKey((key) => key + 1)} sx={{ flexShrink: 0 }}>
            Retry
          </Button>
        </Box>
      )}

      {loading ? (
        <Box
          sx={{
            display: "grid",
            gap: 3,
            gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0,1fr))", xl: "repeat(3, minmax(0,1fr))" },
          }}
        >
          {[0, 1, 2].map((key) => (
            <CardSkeleton key={key} height={150} />
          ))}
        </Box>
      ) : visibleRoles.length === 0 ? (
        <EmptyState
          icon={<Compass size={22} />}
          title="No roles match this filter"
          description="Try a different filter, or add skills in the skill gap analyzer to improve your coverage."
          action={
            <Button
              variant="contained"
              onClick={() => {
                setFilter("all");
              }}
            >
              Show all roles
            </Button>
          }
        />
      ) : (
        <Box
          sx={{
            display: "grid",
            gap: 3,
            gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0,1fr))", xl: "repeat(3, minmax(0,1fr))" },
            alignItems: "stretch",
          }}
        >
          {visibleRoles.map((role) => (
            <DashboardCard key={role.id} noPadding sx={{ overflow: "visible" }}>
              <Box sx={{ p: 2.75, display: "flex", flexDirection: "column", height: "100%" }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1.5 }}>
                  <Box
                    aria-hidden
                    sx={{
                      width: 38,
                      height: 38,
                      borderRadius: "11px",
                      bgcolor: role.match >= 70 ? "#ECFDF5" : tokens.primarySoft,
                      color: role.match >= 70 ? "#0B7252" : tokens.primary,
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Briefcase size={18} />
                  </Box>
                  <Chip
                    label={`${role.match}% match`}
                    size="small"
                    sx={{
                      bgcolor: role.match >= 70 ? "#ECFDF5" : "#FFF7ED",
                      color: role.match >= 70 ? "#0B7252" : "#9A5B12",
                      fontWeight: 700,
                      fontSize: 11,
                      height: 24,
                    }}
                  />
                </Stack>

                <Typography sx={{ fontSize: 16, fontWeight: 700, mb: 0.75, letterSpacing: "-0.01em" }}>
                  {role.title}
                </Typography>
                <Typography sx={{ fontSize: 12.5, color: tokens.textMuted, lineHeight: 1.65, mb: 2, flexGrow: 1 }}>
                  {role.description}
                </Typography>

                <LinearProgress
                  variant="determinate"
                  value={role.match}
                  sx={{
                    height: 5,
                    mb: 2.25,
                    "& .MuiLinearProgress-bar": {
                      bgcolor: role.match >= 70 ? tokens.success : "#E0A458",
                    },
                  }}
                />

                <Typography sx={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.08em", color: "#8A97B5", textTransform: "uppercase", mb: 0.9 }}>
                  Matching skills
                </Typography>
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                  {role.matchedSkills.slice(0, 4).map((skill) => (
                    <Chip
                      key={skill}
                      label={skill}
                      size="small"
                      sx={{ height: 23, fontSize: 11, bgcolor: "#F1F6F4", color: "#2E6653" }}
                    />
                  ))}
                  {role.matchedSkills.length > 4 && (
                    <Chip
                      label={`+${role.matchedSkills.length - 4}`}
                      size="small"
                      sx={{ height: 23, fontSize: 11, bgcolor: "#F2F5FC", color: "#55617D" }}
                    />
                  )}
                  {role.matchedSkills.length === 0 && (
                    <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>
                      No overlap yet — this is a growth path.
                    </Typography>
                  )}
                </Stack>

                {role.missingSkills.length > 0 && (
                  <>
                    <Typography sx={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.08em", color: "#8A97B5", textTransform: "uppercase", mb: 0.9 }}>
                      To close · {role.missingSkills.length}
                    </Typography>
                    <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 2.25 }}>
                      {role.missingSkills.slice(0, 3).map((skill) => (
                        <Chip
                          key={skill}
                          label={skill}
                          size="small"
                          sx={{
                            height: 23,
                            fontSize: 11,
                            bgcolor: "#FFF9F2",
                            color: "#8A4F12",
                            border: "1px solid #F3E2CD",
                          }}
                        />
                      ))}
                      {role.missingSkills.length > 3 && (
                        <Chip
                          label={`+${role.missingSkills.length - 3}`}
                          size="small"
                          sx={{ height: 23, fontSize: 11, bgcolor: "#F2F5FC", color: "#55617D" }}
                        />
                      )}
                    </Stack>
                  </>
                )}

                <Divider sx={{ mb: 2 }} />
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>{role.growth}</Typography>
                  <Button
                    size="small"
                    endIcon={<ArrowRight size={13} />}
                    onClick={() => setSelected(role)}
                    sx={{ fontSize: 12.5 }}
                  >
                    View details
                  </Button>
                </Stack>
              </Box>
            </DashboardCard>
          ))}
        </Box>
      )}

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
          <Typography sx={{ fontSize: 13.5, fontWeight: 600 }}>Want better recommendations?</Typography>
          <Typography sx={{ fontSize: 12.5, color: tokens.textMuted }}>
            Add skills you have used in projects, internships or coursework.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          size="small"
          onClick={() => navigate("/skill-gap")}
          endIcon={<ArrowRight size={14} />}
          sx={{ flexShrink: 0 }}
        >
          Update my skills
        </Button>
      </Box>

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} maxWidth="sm" fullWidth>
        {selected && (
          <>
            <DialogTitle sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 2, pb: 1 }}>
              <Box>
                <Typography variant="h6" sx={{ fontSize: 19 }}>
                  {selected.title}
                </Typography>
                <Typography sx={{ fontSize: 12.5, color: tokens.textMuted, mt: 0.5 }}>
                  {selected.match}% indicative match · {selected.demand}
                </Typography>
              </Box>
              <IconButton onClick={() => setSelected(null)} aria-label="Close role details" size="small">
                <X size={18} />
              </IconButton>
            </DialogTitle>
            <DialogContent>
              <Typography sx={{ fontSize: 13.5, color: "#3E4C69", lineHeight: 1.7, mb: 2.5 }}>
                {selected.description}
              </Typography>
              <Box sx={{ mb: 2.5 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 700 }}>Why this role fits</Typography>
                  <Chip
                    size="small"
                    label={selected.recommendationSource === "ai" ? "AI-assisted" : "Rule-based"}
                    sx={{ height: 23, fontSize: 10.5, bgcolor: "#F2F5FC", color: "#55617D" }}
                  />
                </Stack>
                <Typography sx={{ fontSize: 12.5, color: tokens.textMuted, lineHeight: 1.65 }}>
                  {selected.explanation}
                </Typography>
                <Typography sx={{ fontSize: 12.5, color: "#3E4C69", lineHeight: 1.65, mt: 1 }}>
                  {selected.suitability || selected.explanation}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={selected.match}
                sx={{
                  height: 6,
                  mb: 2.5,
                  "& .MuiLinearProgress-bar": { bgcolor: selected.match >= 70 ? tokens.success : "#E0A458" },
                }}
              />

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 2.5,
                }}
              >
                <Box>
                  <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 1.25 }}>
                    <CheckCircle2 size={15} color={tokens.success} />
                    <Typography sx={{ fontSize: 12.5, fontWeight: 600 }}>You match</Typography>
                  </Stack>
                  <Stack spacing={0.75}>
                    {selected.matchedSkills.length ? (
                      selected.matchedSkills.map((skill) => (
                        <Typography key={skill} sx={{ fontSize: 12.5, color: tokens.textMuted }}>
                          {skill}
                        </Typography>
                      ))
                    ) : (
                      <Typography sx={{ fontSize: 12.5, color: tokens.textMuted }}>
                        No overlapping skills yet.
                      </Typography>
                    )}
                  </Stack>
                </Box>
                <Box>
                  <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 1.25 }}>
                    <XCircle size={15} color="#C2771E" />
                    <Typography sx={{ fontSize: 12.5, fontWeight: 600 }}>Still to close</Typography>
                  </Stack>
                  <Stack spacing={0.75}>
                    {selected.missingSkills.length ? (
                      selected.missingSkills.map((skill) => (
                        <Typography key={skill} sx={{ fontSize: 12.5, color: tokens.textMuted }}>
                          {skill}
                        </Typography>
                      ))
                    ) : (
                      <Typography sx={{ fontSize: 12.5, color: tokens.success }}>
                        All core skills covered.
                      </Typography>
                    )}
                  </Stack>
                </Box>
              </Box>

              <Box sx={{ mt: 2.5, p: 2, bgcolor: "#F8FAFE", borderRadius: 2.5 }}>
                <Typography sx={{ fontSize: 12, color: tokens.textMuted, mb: 0.5 }}>
                  Indicative salary · {selected.growth}
                </Typography>
                <Typography sx={{ fontSize: 13.5, fontWeight: 600 }}>{selected.salary}</Typography>
              </Box>

              <Box sx={{ mt: 2.5 }}>
                <Typography sx={{ fontSize: 12.5, fontWeight: 600, mb: 1 }}>Practical next steps</Typography>
                <Stack spacing={0.75}>
                  {(selected.nextSteps || []).map((step, index) => (
                    <Typography key={`${index}-${step}`} sx={{ fontSize: 12.5, color: tokens.textMuted, lineHeight: 1.6 }}>
                      {index + 1}. {step}
                    </Typography>
                  ))}
                </Stack>
              </Box>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5, pt: 1 }}>
              <Button onClick={() => setSelected(null)} sx={{ color: tokens.textMuted }}>
                Close
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate("/learning-roadmap")}
              >
                View roadmap
              </Button>
              <Button
                variant="contained"
                onClick={() => navigate("/skill-gap")}
                endIcon={<ArrowRight size={14} />}
              >
                Analyze gap
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
