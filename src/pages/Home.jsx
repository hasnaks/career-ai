import {
  Box,
  Button,
  Chip,
  Container,
  Divider,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import {
  ArrowRight,
  Check,
  Compass,
  FileSearch,
  Route as RouteIcon,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ScoreRing from "../components/ScoreRing";
import { tokens } from "../theme";

const FEATURES = [
  {
    icon: FileSearch,
    title: "Resume Analysis",
    description:
      "Get an honest read on structure, skills and evidence — with specific fixes rather than generic advice.",
    to: "/resume-upload",
    action: "Analyze a resume",
  },
  {
    icon: Target,
    title: "Skill Gap Analysis",
    description:
      "Compare what you know against a target role and see exactly which skills are blocking your match.",
    to: "/skill-gap",
    action: "Check a role",
  },
  {
    icon: Compass,
    title: "Career Recommendations",
    description:
      "Explore roles ranked by how well your current skills fit, with the gaps you'd need to close.",
    to: "/career-recommendations",
    action: "See matches",
  },
  {
    icon: RouteIcon,
    title: "Learning Roadmaps",
    description:
      "Turn gaps into a sequenced plan with realistic durations, practical projects and progress tracking.",
    to: "/learning-roadmap",
    action: "View roadmap",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Upload your resume",
    description:
      "Drop in a PDF resume. CareerAI extracts your skills, projects and the evidence behind them.",
  },
  {
    number: "02",
    title: "See where you stand",
    description:
      "Review an indicative score, strengths and gaps mapped against real target roles.",
  },
  {
    number: "03",
    title: "Follow the plan",
    description:
      "Move through a personalised roadmap, close the highest-impact gaps and re-check your match.",
  },
];

const HERO_SKILLS = [
  { name: "React", level: 78 },
  { name: "Node.js", level: 64 },
  { name: "SQL", level: 46 },
];

const CHECKS = [
  "Role-specific feedback, not generic resume tips",
  "Clear view of matched and missing skills",
  "A roadmap sequenced by impact, not hype",
];

export default function Home() {
  const navigate = useNavigate();

  return (
    <Box sx={{ bgcolor: "#FFFFFF" }}>
      <Navbar />

      {/* Hero */}
      <Box className="hero-surface" sx={{ pt: { xs: 7, md: 10 }, pb: { xs: 7, md: 11 } }}>
        <Box className="hero-grid-lines" />
        <Container maxWidth="lg" sx={{ position: "relative" }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1.05fr) minmax(0, 1fr)" },
              gap: { xs: 6, md: 7 },
              alignItems: "center",
            }}
          >
            <Box className="rise-in">
              <Chip
                icon={<Sparkles size={13} style={{ marginLeft: 8 }} />}
                label="AI career intelligence for students"
                sx={{
                  bgcolor: "#FFFFFF",
                  border: `1px solid ${tokens.border}`,
                  fontSize: 12,
                  fontWeight: 500,
                  color: "#3E4C69",
                  mb: 3,
                  height: 30,
                  "& .MuiChip-icon": { color: tokens.primary },
                }}
              />
              <Typography
                variant="h1"
                sx={{ fontSize: { xs: 38, sm: 48, md: 54 }, color: tokens.navy, mb: 2.5 }}
              >
                Your Career Journey,
                <Box component="span" sx={{ display: "block", color: tokens.primary }}>
                  Powered by AI
                </Box>
              </Typography>
              <Typography
                sx={{
                  fontSize: { xs: 15.5, md: 16.5 },
                  color: tokens.textMuted,
                  lineHeight: 1.7,
                  maxWidth: 520,
                  mb: 3.5,
                }}
              >
                CareerAI reads your resume, maps your technical skills against real job roles and
                gives you a clear plan to close the gaps — so you apply with evidence, not guesswork.
              </Typography>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ mb: 3 }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => navigate("/login")}
                  endIcon={<ArrowRight size={17} />}
                >
                  Get started
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  component="a"
                  href="#features"
                  sx={{ bgcolor: "#fff" }}
                >
                  Explore features
                </Button>
              </Stack>

              <Stack direction="row" spacing={2.5} flexWrap="wrap" useFlexGap>
                {[
                  { icon: ShieldCheck, label: "No credit card" },
                  { icon: FileSearch, label: "PDF in, report out" },
                  { icon: Target, label: "5 career tracks" },
                ].map(({ icon: Icon, label }) => (
                  <Stack key={label} direction="row" spacing={0.75} alignItems="center">
                    <Icon size={14} color="#7C89A6" />
                    <Typography sx={{ fontSize: 12.5, color: tokens.textMuted, fontWeight: 500 }}>
                      {label}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Box>

            {/* Product preview */}
            <Box className="rise-in" sx={{ animationDelay: "80ms", position: "relative" }}>
              <Box className="hero-app-frame" sx={{ p: 2.25 }}>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{ px: 1, pb: 1.75 }}
                >
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Box
                      sx={{
                        width: 26,
                        height: 26,
                        borderRadius: "8px",
                        background: "linear-gradient(140deg,#2447F0,#7A5AF8)",
                      }}
                    />
                    <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: "#3E4C69" }}>
                      Career readiness
                    </Typography>
                  </Stack>
                  <Chip
                    label="Sample report"
                    size="small"
                    sx={{ fontSize: 10.5, height: 22, bgcolor: "#F2F5FC", color: "#6B7896" }}
                  />
                </Stack>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "auto minmax(0,1fr)",
                    gap: 2.5,
                    alignItems: "center",
                    bgcolor: "#FBFCFE",
                    border: `1px solid ${tokens.border}`,
                    borderRadius: 3,
                    p: 2.25,
                  }}
                >
                  <ScoreRing value={78} size={112} label="Score" color={tokens.primary} />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontSize: 12, fontWeight: 600, color: tokens.textMuted, mb: 1.25 }}>
                      Technical skills
                    </Typography>
                    <Stack spacing={1.1}>
                      {HERO_SKILLS.map((skill) => (
                        <Box key={skill.name}>
                          <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.4 }}>
                            <Typography sx={{ fontSize: 11.5, color: "#3E4C69", fontWeight: 500 }}>
                              {skill.name}
                            </Typography>
                            <Typography sx={{ fontSize: 11.5, color: "#8A97B5" }}>
                              {skill.level}%
                            </Typography>
                          </Stack>
                          <LinearProgress
                            variant="determinate"
                            value={skill.level}
                            sx={{
                              height: 5,
                              "& .MuiLinearProgress-bar": {
                                bgcolor: skill.level > 70 ? tokens.primary : skill.level > 50 ? "#5B76F5" : "#B9A7FF",
                              },
                            }}
                          />
                        </Box>
                      ))}
                    </Stack>
                  </Box>
                </Box>

                <Box
                  sx={{
                    mt: 1.75,
                    border: `1px solid ${tokens.border}`,
                    borderRadius: 3,
                    p: 2,
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.25 }}>
                    <Typography sx={{ fontSize: 12, fontWeight: 600, color: tokens.textMuted }}>
                      Top role match
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: tokens.success }}>
                      70% fit
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.25 }}>
                    <Box
                      sx={{
                        width: 30,
                        height: 30,
                        borderRadius: "9px",
                        bgcolor: tokens.primarySoft,
                        color: tokens.primary,
                        display: "grid",
                        placeItems: "center",
                      }}
                    >
                      <Compass size={15} />
                    </Box>
                    <Box>
                      <Typography sx={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3 }}>
                        Full Stack Developer
                      </Typography>
                      <Typography sx={{ fontSize: 11, color: tokens.textMuted }}>
                        Missing: Testing · TypeScript depth
                      </Typography>
                    </Box>
                  </Stack>
                  <Divider sx={{ my: 1.25 }} />
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    {["React", "JavaScript", "Node.js", "REST APIs"].map((skill) => (
                      <Chip
                        key={skill}
                        label={skill}
                        size="small"
                        sx={{ bgcolor: "#F4F6FC", fontSize: 10.5, height: 22, color: "#55617D" }}
                      />
                    ))}
                  </Stack>
                </Box>
              </Box>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Feature strip */}
      <Box id="features" sx={{ py: { xs: 8, md: 10 }, scrollMarginTop: 84 }}>
        <Container maxWidth="lg">
          <Box sx={{ maxWidth: 640, mb: { xs: 5, md: 6 } }}>
            <Typography variant="overline" sx={{ color: tokens.primary }}>
              The toolkit
            </Typography>
            <Typography variant="h2" sx={{ fontSize: { xs: 28, sm: 34 }, mt: 1, mb: 1.5 }}>
              Everything between “I have a resume” and “I know what to do next”
            </Typography>
            <Typography sx={{ fontSize: 15, color: tokens.textMuted, lineHeight: 1.7 }}>
              Four connected tools that share one view of your skills — so your resume, target role
              and learning plan stay aligned.
            </Typography>
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 2.5,
            }}
          >
            {FEATURES.map(({ icon: Icon, title, description, to, action }) => (
              <Box
                key={title}
                sx={{
                  border: `1px solid ${tokens.border}`,
                  borderRadius: 4,
                  p: { xs: 3, sm: 3.5 },
                  bgcolor: "#fff",
                  display: "flex",
                  flexDirection: "column",
                  transition: "border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease",
                  "&:hover": {
                    borderColor: "#D5DDF0",
                    boxShadow: "0 18px 40px -32px rgba(15,27,51,0.5)",
                    transform: "translateY(-2px)",
                  },
                }}
              >
                <Box
                  aria-hidden
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: "12px",
                    bgcolor: tokens.primarySoft,
                    color: tokens.primary,
                    display: "grid",
                    placeItems: "center",
                    mb: 2.25,
                  }}
                >
                  <Icon size={20} strokeWidth={1.9} />
                </Box>
                <Typography variant="h6" sx={{ fontSize: 17, mb: 0.75 }}>
                  {title}
                </Typography>
                <Typography sx={{ fontSize: 13.5, color: tokens.textMuted, lineHeight: 1.7, mb: 2.5 }}>
                  {description}
                </Typography>
                <RouterLink
                  to={to}
                  style={{
                    marginTop: "auto",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 13,
                    fontWeight: 600,
                    color: tokens.primary,
                  }}
                >
                  {action}
                  <ArrowRight size={14} />
                </RouterLink>
              </Box>
            ))}
          </Box>
        </Container>
      </Box>

      {/* How it works */}
      <Box
        id="how-it-works"
        sx={{
          bgcolor: "#F8FAFE",
          borderTop: `1px solid ${tokens.border}`,
          borderBottom: `1px solid ${tokens.border}`,
          py: { xs: 8, md: 10 },
          scrollMarginTop: 84,
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ maxWidth: 600, mb: { xs: 5, md: 6 } }}>
            <Typography variant="overline" sx={{ color: tokens.primary }}>
              How it works
            </Typography>
            <Typography variant="h2" sx={{ fontSize: { xs: 28, sm: 34 }, mt: 1, mb: 1.5 }}>
              Three steps from resume to a plan
            </Typography>
            <Typography sx={{ fontSize: 15, color: tokens.textMuted, lineHeight: 1.7 }}>
              No long onboarding, no vague personality quizzes. Just a structured read of where you
              are and what moves the needle.
            </Typography>
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "repeat(3, minmax(0,1fr))" },
              gap: 3,
            }}
          >
            {STEPS.map((step, index) => (
              <Box key={step.number} sx={{ position: "relative" }}>
                <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
                  <Box
                    sx={{
                      width: 34,
                      height: 34,
                      borderRadius: "50%",
                      border: `1px solid ${tokens.border}`,
                      bgcolor: "#fff",
                      display: "grid",
                      placeItems: "center",
                      fontSize: 12,
                      fontWeight: 700,
                      color: tokens.primary,
                    }}
                  >
                    {step.number}
                  </Box>
                  {index < STEPS.length - 1 && (
                    <Box
                      sx={{
                        flexGrow: 1,
                        height: 1,
                        bgcolor: "#E1E7F3",
                        display: { xs: "none", md: "block" },
                      }}
                    />
                  )}
                </Stack>
                <Typography variant="h6" sx={{ fontSize: 17, mb: 0.75 }}>
                  {step.title}
                </Typography>
                <Typography sx={{ fontSize: 13.5, color: tokens.textMuted, lineHeight: 1.7 }}>
                  {step.description}
                </Typography>
              </Box>
            ))}
          </Box>
        </Container>
      </Box>

      {/* Why */}
      <Box id="why-careerai" sx={{ py: { xs: 8, md: 10 }, scrollMarginTop: 84 }}>
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: { xs: 5, md: 7 },
              alignItems: "center",
            }}
          >
            <Box>
              <Typography variant="overline" sx={{ color: tokens.primary }}>
                Why CareerAI
              </Typography>
              <Typography variant="h2" sx={{ fontSize: { xs: 28, sm: 34 }, mt: 1, mb: 2 }}>
                Advice you can act on this week
              </Typography>
              <Typography sx={{ fontSize: 15, color: tokens.textMuted, lineHeight: 1.75, mb: 3 }}>
                Most resume feedback stops at “add more metrics”. CareerAI connects the dots:
                what your resume proves, which roles that unlocks and what to learn next.
              </Typography>
              <Stack spacing={1.5}>
                {CHECKS.map((item) => (
                  <Stack key={item} direction="row" spacing={1.25} alignItems="flex-start">
                    <Box
                      aria-hidden
                      sx={{
                        width: 20,
                        height: 20,
                        borderRadius: "50%",
                        bgcolor: "#E9F7F1",
                        color: tokens.success,
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0,
                        mt: 0.2,
                      }}
                    >
                      <Check size={12} strokeWidth={3} />
                    </Box>
                    <Typography sx={{ fontSize: 14, color: "#3E4C69" }}>{item}</Typography>
                  </Stack>
                ))}
              </Stack>
              <Button
                variant="contained"
                sx={{ mt: 4 }}
                onClick={() => navigate("/login")}
                endIcon={<ArrowRight size={16} />}
              >
                Open your dashboard
              </Button>
            </Box>

            <Box
              sx={{
                border: `1px solid ${tokens.border}`,
                borderRadius: 4,
                bgcolor: "#fff",
                p: 3,
                boxShadow: "0 24px 50px -42px rgba(15,27,51,0.55)",
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2.5 }}>
                <Box>
                  <Typography sx={{ fontSize: 13.5, fontWeight: 700 }}>Skill gap · Full Stack</Typography>
                  <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>
                    Indicative comparison
                  </Typography>
                </Box>
                <Chip label="70% matched" size="small" sx={{ bgcolor: "#EDF5FF", color: "#2462B8", fontSize: 11 }} />
              </Stack>

              {[
                { name: "JavaScript", have: 82, need: 95 },
                { name: "React", have: 78, need: 90 },
                { name: "Node.js", have: 64, need: 90 },
                { name: "SQL", have: 46, need: 70 },
                { name: "TypeScript", have: 38, need: 65 },
              ].map((row) => (
                <Box key={row.name} sx={{ mb: 1.9 }}>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.6 }}>
                    <Typography sx={{ fontSize: 12.5, color: "#3E4C69", fontWeight: 500 }}>
                      {row.name}
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>
                      {row.have}% of {row.need}% target
                    </Typography>
                  </Stack>
                  <Box sx={{ position: "relative" }}>
                    <LinearProgress
                      variant="determinate"
                      value={row.have}
                      sx={{
                        height: 7,
                        bgcolor: "#F0F3FA",
                        "& .MuiLinearProgress-bar": {
                          bgcolor: row.have >= row.need ? tokens.success : row.have > 50 ? tokens.primary : "#F0A65A",
                        },
                      }}
                    />
                    <Box
                      aria-hidden
                      sx={{
                        position: "absolute",
                        top: -2,
                        bottom: -2,
                        left: `${row.need}%`,
                        width: 2,
                        bgcolor: "#B7C2D8",
                        borderRadius: 1,
                      }}
                    />
                  </Box>
                </Box>
              ))}
              <Typography sx={{ fontSize: 11, color: "#8A97B5", mt: 0.5 }}>
                Marker shows the level expected for this role.
              </Typography>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* CTA */}
      <Container maxWidth="lg" sx={{ pb: { xs: 8, md: 10 } }}>
        <Box
          sx={{
            position: "relative",
            overflow: "hidden",
            borderRadius: 5,
            bgcolor: tokens.navy,
            px: { xs: 3, sm: 6 },
            py: { xs: 5, sm: 7 },
            textAlign: "center",
          }}
        >
          <Box
            aria-hidden
            sx={{
              position: "absolute",
              width: 420,
              height: 420,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(122,90,248,0.35), transparent 65%)",
              top: -180,
              right: -80,
              pointerEvents: "none",
            }}
          />
          <Box sx={{ position: "relative" }}>
            <Typography
              variant="h2"
              sx={{ fontSize: { xs: 26, sm: 34 }, color: "#fff", mb: 1.5, maxWidth: 620, mx: "auto" }}
            >
              Know your next move before your next application
            </Typography>
            <Typography sx={{ fontSize: 14.5, color: "#B9C5DE", mb: 3.5, maxWidth: 520, mx: "auto", lineHeight: 1.7 }}>
              Start with a resume analysis, then work through the gaps that matter for the roles you
              actually want.
            </Typography>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} justifyContent="center">
              <Button
                size="large"
                onClick={() => navigate("/resume-upload")}
                endIcon={<ArrowRight size={17} />}
                sx={{ bgcolor: "#fff", color: tokens.navy, "&:hover": { bgcolor: "#EEF2FF" } }}
              >
                Analyze my resume
              </Button>
              <Button
                size="large"
                component={RouterLink}
                to="/login"
                sx={{ color: "#DCE4F7", border: "1px solid rgba(255,255,255,0.18)" }}
              >
                Explore the dashboard
              </Button>
            </Stack>
          </Box>
        </Box>
      </Container>

      <Footer />
    </Box>
  );
}
