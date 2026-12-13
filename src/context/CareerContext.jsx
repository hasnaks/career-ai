import { createContext, useCallback, useContext, useMemo, useState } from "react";
import {
  analysisResult,
  learningRoadmap,
  recentAnalyses,
  userProfile,
} from "../services/mockData";

const CareerContext = createContext(null);

const clone = (value) => JSON.parse(JSON.stringify(value));

export function CareerProvider({ children }) {
  const [profile] = useState(userProfile);
  const [analysis, setAnalysis] = useState(() => clone(analysisResult));
  const [skills, setSkills] = useState(() => clone(analysisResult.skills));
  const [roadmap, setRoadmap] = useState(() => clone(learningRoadmap));
  const [activity, setActivity] = useState(() => clone(recentAnalyses));

  const saveAnalysis = useCallback((result) => {
    setAnalysis(result);
    if (Array.isArray(result.skills) && result.skills.length) {
      setSkills(result.skills);
    }
    setActivity((previous) => [
      {
        id: `an_${Date.now()}`,
        title: result.fileName?.replace(/\.pdf$/i, "") || "Resume analysis",
        fileName: result.fileName,
        type: "Resume analysis",
        score: result.score,
        date: new Date().toISOString(),
        status: "completed",
      },
      ...previous,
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

  const toggleTopic = useCallback((phaseId, topicName) => {
    setRoadmap((previous) => ({
      ...previous,
      phases: previous.phases.map((phase) =>
        phase.id === phaseId
          ? {
              ...phase,
              topics: phase.topics.map((topic) =>
                topic.name === topicName ? { ...topic, done: !topic.done } : topic
              ),
            }
          : phase
      ),
    }));
  }, []);

  const resetRoadmap = useCallback(() => {
    setRoadmap(clone(learningRoadmap));
  }, []);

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
      roadmap,
      roadmapProgress,
      activity,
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
      roadmap,
      roadmapProgress,
      activity,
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
