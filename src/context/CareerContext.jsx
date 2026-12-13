import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  analysisResult,
  jobRoles,
  learningRoadmap,
  recentAnalyses,
  userProfile,
} from "../services/mockData";
import {
  USE_MOCK,
  getAnalysis,
  getAnalysisHistory,
  getRoadmap,
  getSkillCatalog,
  getSkillRoles,
  resetRoadmapProgress,
  saveRoadmapProgress,
} from "../services/careerService";
import { useStudentAuth } from "./StudentAuthContext";

const CareerContext = createContext(null);

const clone = (value) => JSON.parse(JSON.stringify(value));

const EMPTY_ROADMAP = {
  id: null,
  roleId: "full-stack",
  role: "",
  totalWeeks: 0,
  summary: "",
  phases: [],
};

function profileFromSession(student) {
  const name = student?.name || "Student";
  return {
    name,
    firstName: student?.firstName || name.split(" ")[0],
    email: student?.email || "",
    role: student?.course || "Student",
    university: student?.university || "",
    graduationYear: student?.graduationYear || "",
    location: student?.location || "",
    initials:
      student?.initials ||
      name
        .split(" ")
        .filter(Boolean)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
    readiness: 0,
  };
}

export function CareerProvider({ children }) {
  const { student, isAuthenticated } = useStudentAuth();

  const [analysis, setAnalysis] = useState(() => (USE_MOCK ? clone(analysisResult) : null));
  const [skills, setSkills] = useState(() => (USE_MOCK ? clone(analysisResult.skills) : []));
  const [roles, setRoles] = useState(() => (USE_MOCK ? clone(jobRoles) : []));
  const [catalog, setCatalog] = useState([]);
  const [roadmap, setRoadmap] = useState(() => (USE_MOCK ? clone(learningRoadmap) : EMPTY_ROADMAP));
  const [activity, setActivity] = useState(() => (USE_MOCK ? clone(recentAnalyses) : []));
  const [loading, setLoading] = useState(!USE_MOCK);
  const [error, setError] = useState("");

  const profile = useMemo(() => {
    if (USE_MOCK) return userProfile;
    return profileFromSession(student);
  }, [student]);

  const load = useCallback(async () => {
    if (USE_MOCK || !isAuthenticated) return;
    setLoading(true);
    setError("");
    try {
      const [latest, roleList, catalogList, roadmapData, history] = await Promise.all([
        getAnalysis(),
        getSkillRoles(),
        getSkillCatalog(),
        getRoadmap("full-stack"),
        getAnalysisHistory(),
      ]);

      setAnalysis(latest);
      setSkills(latest?.skills ?? []);
      setRoles(roleList);
      setCatalog(catalogList);
      setRoadmap(roadmapData || EMPTY_ROADMAP);
      setActivity(history);

      if (latest?.targetRole) {
        const match = roleList.find((role) => role.title === latest.targetRole);
        if (match && match.id !== "full-stack") {
          const targetRoadmap = await getRoadmap(match.id);
          setRoadmap(targetRoadmap || EMPTY_ROADMAP);
        }
      }
    } catch (loadError) {
      setError(loadError.message || "Could not load your saved data.");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    load();
  }, [load]);

  const saveAnalysis = useCallback((result) => {
    setAnalysis(result);
    if (Array.isArray(result.skills) && result.skills.length) {
      setSkills(result.skills);
    }
    setActivity((previous) => [
      {
        id: result.id || `an_${Date.now()}`,
        title: result.fileName?.replace(/\.pdf$/i, "") || "Resume analysis",
        fileName: result.fileName,
        type: "Resume analysis",
        score: result.score,
        date: result.analyzedAt || new Date().toISOString(),
        status: "completed",
      },
      ...previous.filter((item) => item.id !== result.id),
    ].slice(0, 5));
  }, []);

  const addSkill = useCallback((name) => {
    const trimmed = String(name || "").trim();
    if (!trimmed) return;
    setSkills((previous) =>
      previous.some((skill) => skill.name.toLowerCase() === trimmed.toLowerCase())
        ? previous
        : [...previous, { name: trimmed, level: 50, category: "Added", required: false }]
    );
  }, []);

  const removeSkill = useCallback((name) => {
    setSkills((previous) =>
      previous.filter((skill) => skill.name.toLowerCase() !== String(name).toLowerCase())
    );
  }, []);

  const toggleTopic = useCallback(
    (phaseId, topicName) => {
      const currentTopic = roadmap.phases
        .find((phase) => phase.id === phaseId)
        ?.topics.find((topic) => topic.name === topicName);
      const nextDone = !currentTopic?.done;

      setRoadmap((previous) => ({
        ...previous,
        phases: previous.phases.map((phase) => {
          if (phase.id !== phaseId) return phase;
          return {
            ...phase,
            topics: phase.topics.map((topic) =>
              topic.name === topicName ? { ...topic, done: nextDone } : topic
            ),
          };
        }),
      }));

      if (!USE_MOCK && roadmap.roleId) {
        saveRoadmapProgress(roadmap.roleId, phaseId, topicName, nextDone).catch((saveError) => {
          setError(saveError.message || "Progress did not save. Try again.");
          load();
        });
      }
    },
    [roadmap.roleId, load]
  );

  const resetRoadmap = useCallback(() => {
    if (!USE_MOCK && roadmap.roleId) {
      resetRoadmapProgress(roadmap.roleId, roadmap)
        .then((updated) => {
          if (updated) setRoadmap(updated);
        })
        .catch((resetError) => setError(resetError.message || "Could not reset progress."));
      return;
    }
    setRoadmap(clone(learningRoadmap));
  }, [roadmap]);

  const roadmapProgress = useMemo(() => {
    const topics = roadmap.phases.flatMap((phase) => phase.topics);
    if (!topics.length) return 0;
    return Math.round((topics.filter((topic) => topic.done).length / topics.length) * 100);
  }, [roadmap]);

  const value = useMemo(
    () => ({
      profile,
      analysis,
      skills,
      roles,
      catalog,
      roadmap,
      roadmapProgress,
      activity,
      loading,
      error,
      reload: load,
      saveAnalysis,
      addSkill,
      removeSkill,
      toggleTopic,
      resetRoadmap,
    }),
    [
      profile,
      analysis,
      skills,
      roles,
      catalog,
      roadmap,
      roadmapProgress,
      activity,
      loading,
      error,
      load,
      saveAnalysis,
      addSkill,
      removeSkill,
      toggleTopic,
      resetRoadmap,
    ]
  );

  return <CareerContext.Provider value={value}>{children}</CareerContext.Provider>;
}

export function useCareer() {
  const context = useContext(CareerContext);
  if (!context) throw new Error("useCareer must be used inside CareerProvider");
  return context;
}
