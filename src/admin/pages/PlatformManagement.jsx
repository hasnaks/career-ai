import { useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  Switch,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import { BookOpen, FolderPlus, Layers, Plus, Route as RouteIcon, Target } from "lucide-react";
import { tokens } from "../../theme";
import AdminPageHeader from "../components/AdminPageHeader";
import AdminTable from "../components/AdminTable";
import useAdminData from "../hooks/useAdminData";
import useAdminToast from "../components/AdminToast";
import { getPlatformContent, savePlatformItem } from "../services/adminService";
import { formatDate } from "../../utils/matching";

const TABS = ["Career categories", "Job roles", "Roadmaps", "Resources"];

const RESOURCE_TYPES = ["Guide", "Course", "Workshop", "Practice set"];

function StatusChip({ status }) {
  const published = status === "Published";
  return (
    <Chip
      label={status}
      size="small"
      sx={{
        height: 22,
        fontSize: 11,
        fontWeight: 600,
        bgcolor: published ? "#ECFDF5" : "#FFF7ED",
        color: published ? "#0B7252" : "#9A5B12",
      }}
    />
  );
}

export default function PlatformManagement() {
  const { data, loading, error, reload, setData } = useAdminData(getPlatformContent, []);
  const { notify, toastElement } = useAdminToast();
  const [tab, setTab] = useState(0);
  const [categoryDialog, setCategoryDialog] = useState(false);
  const [resourceDialog, setResourceDialog] = useState(false);
  const [roleDialog, setRoleDialog] = useState(null);
  const [saving, setSaving] = useState(false);
  const [categoryForm, setCategoryForm] = useState({ name: "", description: "" });
  const [resourceForm, setResourceForm] = useState({ title: "", type: "Guide", duration: "", skill: "" });

  const categories = data?.categories ?? [];
  const roles = data?.roles ?? [];
  const roadmaps = data?.roadmaps ?? [];
  const resources = data?.resources ?? [];

  const update = (entity, id, patch) => {
    setData((current) => ({
      ...current,
      [entity]: current[entity].map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const togglePublish = async (entity, item, label) => {
    const nextStatus = item.status === "Published" ? "Draft" : "Published";
    update(entity, item.id, { status: nextStatus });
    notify(`${label} set to ${nextStatus.toLowerCase()} · demo action`, nextStatus === "Published" ? "success" : "info");
    try {
      await savePlatformItem(entity, { ...item, status: nextStatus });
    } catch {
      /* mock mode never fails; API errors are surfaced on the next reload */
    }
  };

  const submitCategory = async (event) => {
    event.preventDefault();
    if (!categoryForm.name.trim()) return;
    setSaving(true);
    const payload = {
      name: categoryForm.name.trim(),
      description: categoryForm.description.trim() || "No description yet.",
      roles: 0,
      status: "Draft",
    };
    try {
      const saved = await savePlatformItem("categories", payload);
      setData((current) => ({ ...current, categories: [{ ...payload, id: saved.id }, ...current.categories] }));
      notify("Career category added · demo data");
      setCategoryForm({ name: "", description: "" });
      setCategoryDialog(false);
    } catch (err) {
      notify(err.message || "Could not add the category", "error");
    } finally {
      setSaving(false);
    }
  };

  const submitResource = async (event) => {
    event.preventDefault();
    if (!resourceForm.title.trim()) return;
    setSaving(true);
    const payload = {
      title: resourceForm.title.trim(),
      type: resourceForm.type,
      duration: resourceForm.duration.trim() || "Self-paced",
      skill: resourceForm.skill.trim() || "General",
      status: "Draft",
    };
    try {
      const saved = await savePlatformItem("resources", payload);
      setData((current) => ({ ...current, resources: [{ ...payload, id: saved.id }, ...current.resources] }));
      notify("Learning resource added · demo data");
      setResourceForm({ title: "", type: "Guide", duration: "", skill: "" });
      setResourceDialog(false);
    } catch (err) {
      notify(err.message || "Could not add the resource", "error");
    } finally {
      setSaving(false);
    }
  };

  const submitRole = async (event) => {
    event.preventDefault();
    if (!roleDialog?.title?.trim()) return;
    setSaving(true);
    const skills = roleDialog.skillsText
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);
    const payload = {
      ...roleDialog,
      title: roleDialog.title.trim(),
      skills,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    delete payload.skillsText;
    try {
      await savePlatformItem("roles", payload);
      setData((current) => ({
        ...current,
        roles: current.roles.map((item) => (item.id === payload.id ? payload : item)),
      }));
      notify(`${payload.title} updated · demo action`);
      setRoleDialog(null);
    } catch (err) {
      notify(err.message || "Could not update the role", "error");
    } finally {
      setSaving(false);
    }
  };

  const categoryCards = useMemo(
    () =>
      categories.map((category) => (
        <Box
          key={category.id}
          sx={{
            border: `1px solid ${tokens.border}`,
            borderRadius: 3,
            p: 2.25,
            bgcolor: "#fff",
            display: "flex",
            flexDirection: "column",
            gap: 1.25,
            transition: "border-color 160ms ease, box-shadow 160ms ease",
            "&:hover": { borderColor: "#D5DDF0", boxShadow: "0 14px 28px -26px rgba(15,27,51,0.5)" },
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
            <Box
              aria-hidden
              sx={{
                width: 34,
                height: 34,
                borderRadius: "10px",
                bgcolor: tokens.violetSoft,
                color: tokens.violet,
                display: "grid",
                placeItems: "center",
              }}
            >
              <Layers size={16} />
            </Box>
            <StatusChip status={category.status} />
          </Stack>
          <Box>
            <Typography sx={{ fontSize: 14.5, fontWeight: 700 }}>{category.name}</Typography>
            <Typography sx={{ fontSize: 12.5, color: tokens.textMuted, lineHeight: 1.6, mt: 0.5 }}>
              {category.description}
            </Typography>
          </Box>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: "auto" }}>
            <Typography sx={{ fontSize: 11.5, color: "#8A97B5" }}>
              {category.roles} role{category.roles === 1 ? "" : "s"}
            </Typography>
            <Stack direction="row" alignItems="center" spacing={0.5}>
              <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>Live</Typography>
              <Switch
                size="small"
                checked={category.status === "Published"}
                onChange={() => togglePublish("categories", category, category.name)}
                inputProps={{ "aria-label": `Toggle ${category.name}` }}
              />
            </Stack>
          </Stack>
        </Box>
      )),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [categories]
  );

  const roleColumns = [
    { key: "title", label: "Job role" },
    { key: "category", label: "Category" },
    { key: "demand", label: "Demand" },
    {
      key: "skills",
      label: "Required skills",
      render: (row) => (
        <Typography sx={{ fontSize: 12.5 }}>{row.skills.length} skills</Typography>
      ),
    },
    { key: "updatedAt", label: "Updated", render: (row) => formatDate(row.updatedAt) },
    { key: "status", label: "Status", render: (row) => <StatusChip status={row.status} /> },
    {
      key: "actions",
      label: "",
      align: "right",
      render: (row) => (
        <Button
          size="small"
          sx={{ fontSize: 12.5 }}
          onClick={() => setRoleDialog({ ...row, skillsText: row.skills.join(", ") })}
        >
          Edit
        </Button>
      ),
    },
  ];

  const roadmapColumns = [
    { key: "role", label: "Roadmap" },
    { key: "weeks", label: "Weeks", render: (row) => `${row.weeks} weeks` },
    { key: "phases", label: "Phases" },
    { key: "topics", label: "Topics" },
    { key: "updatedAt", label: "Updated", render: (row) => formatDate(row.updatedAt) },
    { key: "status", label: "Status", render: (row) => <StatusChip status={row.status} /> },
    {
      key: "actions",
      label: "",
      align: "right",
      render: (row) => (
        <Button size="small" sx={{ fontSize: 12.5 }} onClick={() => togglePublish("roadmaps", row, row.role)}>
          {row.status === "Published" ? "Unpublish" : "Publish"}
        </Button>
      ),
    },
  ];

  const resourceColumns = [
    { key: "title", label: "Resource" },
    { key: "type", label: "Type" },
    { key: "duration", label: "Duration" },
    {
      key: "skill",
      label: "Skill",
      render: (row) => (
        <Chip label={row.skill} size="small" sx={{ height: 22, fontSize: 11, bgcolor: "#F2F5FC", color: "#4B5875" }} />
      ),
    },
    { key: "status", label: "Status", render: (row) => <StatusChip status={row.status} /> },
    {
      key: "actions",
      label: "",
      align: "right",
      render: (row) => (
        <Button size="small" sx={{ fontSize: 12.5 }} onClick={() => togglePublish("resources", row, row.title)}>
          {row.status === "Published" ? "Unpublish" : "Publish"}
        </Button>
      ),
    },
  ];

  const isError = Boolean(error);

  return (
    <Stack spacing={3}>
      <AdminPageHeader
        title="Platform management"
        subtitle="Maintain the career categories, role profiles, learning roadmaps and resources that power student recommendations. Changes are demo-only."
        actions={
          <Button
            variant="contained"
            startIcon={<Plus size={15} />}
            onClick={() => (tab === 0 ? setCategoryDialog(true) : tab === 3 ? setResourceDialog(true) : null)}
            disabled={tab === 1 || tab === 2}
          >
            {tab === 0 ? "Add category" : tab === 3 ? "Add resource" : "Add"}
          </Button>
        }
      />

      <Box sx={{ borderBottom: `1px solid ${tokens.border}` }}>
        <Tabs
          value={tab}
          onChange={(_, value) => setTab(value)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            minHeight: 44,
            "& .MuiTab-root": { textTransform: "none", fontSize: 13.5, fontWeight: 500, minHeight: 44, px: 1.75 },
            "& .Mui-selected": { fontWeight: 600 },
            "& .MuiTabs-indicator": { height: 2.5, borderRadius: 2, bgcolor: tokens.primary },
          }}
        >
          {TABS.map((label) => (
            <Tab key={label} label={label} />
          ))}
        </Tabs>
      </Box>

      {tab === 0 && (
        <>
          <Grid4>
            {loading
              ? Array.from({ length: 4 }).map((_, index) => (
                  <Box key={index} sx={{ height: 190, borderRadius: 3, bgcolor: "#fff", border: `1px solid ${tokens.border}` }} />
                ))
              : categoryCards}
          </Grid4>
          <Typography sx={{ fontSize: 12, color: tokens.textMuted }}>
            {categories.length} categories · {categories.filter((item) => item.status === "Published").length} published
          </Typography>
        </>
      )}

      {tab === 1 && (
        <>
          {isError && <Box sx={{ p: 2, borderRadius: 3, bgcolor: "#FDF2F2", color: "#B33A3A", fontSize: 13 }}>{error}</Box>}
          <AdminTable
            columns={roleColumns}
            rows={roles}
            loading={loading}
            emptyTitle="No job roles yet"
            emptyDescription="Add a role profile to make it available for recommendations."
            emptyIcon={<Target size={20} />}
            minWidth={900}
          />
        </>
      )}

      {tab === 2 && (
        <>
          {isError && <Box sx={{ p: 2, borderRadius: 3, bgcolor: "#FDF2F2", color: "#B33A3A", fontSize: 13 }}>{error}</Box>}
          <AdminTable
            columns={roadmapColumns}
            rows={roadmaps}
            loading={loading}
            emptyTitle="No roadmaps yet"
            emptyDescription="Publish a roadmap so students can follow a plan."
            emptyIcon={<RouteIcon size={20} />}
            minWidth={820}
          />
        </>
      )}

      {tab === 3 && (
        <>
          {isError && <Box sx={{ p: 2, borderRadius: 3, bgcolor: "#FDF2F2", color: "#B33A3A", fontSize: 13 }}>{error}</Box>}
          <AdminTable
            columns={resourceColumns}
            rows={resources}
            loading={loading}
            emptyTitle="No learning resources"
            emptyDescription="Add a guide, course or practice set for students."
            emptyIcon={<BookOpen size={20} />}
            minWidth={820}
          />
        </>
      )}

      {/* Add category */}
      <Dialog open={categoryDialog} onClose={() => setCategoryDialog(false)} maxWidth="xs" fullWidth>
        <Box component="form" onSubmit={submitCategory}>
          <DialogTitle sx={{ fontSize: 18 }}>Add career category</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 0.5 }}>
              <TextField
                label="Category name"
                size="small"
                value={categoryForm.name}
                onChange={(event) => setCategoryForm((form) => ({ ...form, name: event.target.value }))}
                required
                autoFocus
              />
              <TextField
                label="Description"
                size="small"
                multiline
                minRows={2}
                value={categoryForm.description}
                onChange={(event) => setCategoryForm((form) => ({ ...form, description: event.target.value }))}
              />
              <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }}>
                New categories start as drafts. This saves to local state only.
              </Typography>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setCategoryDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving} startIcon={<FolderPlus size={15} />}>
              {saving ? "Saving…" : "Add category"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Add resource */}
      <Dialog open={resourceDialog} onClose={() => setResourceDialog(false)} maxWidth="xs" fullWidth>
        <Box component="form" onSubmit={submitResource}>
          <DialogTitle sx={{ fontSize: 18 }}>Add learning resource</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 0.5 }}>
              <TextField
                label="Resource title"
                size="small"
                value={resourceForm.title}
                onChange={(event) => setResourceForm((form) => ({ ...form, title: event.target.value }))}
                required
                autoFocus
              />
              <Stack direction="row" spacing={1.5}>
                <TextField
                  select
                  label="Type"
                  size="small"
                  value={resourceForm.type}
                  onChange={(event) => setResourceForm((form) => ({ ...form, type: event.target.value }))}
                  sx={{ flex: 1 }}
                >
                  {RESOURCE_TYPES.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  label="Duration"
                  size="small"
                  value={resourceForm.duration}
                  onChange={(event) => setResourceForm((form) => ({ ...form, duration: event.target.value }))}
                  placeholder="2 hours"
                  sx={{ flex: 1 }}
                />
              </Stack>
              <TextField
                label="Skill"
                size="small"
                value={resourceForm.skill}
                onChange={(event) => setResourceForm((form) => ({ ...form, skill: event.target.value }))}
                placeholder="Testing"
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setResourceDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? "Saving…" : "Add resource"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Edit role */}
      <Dialog open={Boolean(roleDialog)} onClose={() => setRoleDialog(null)} maxWidth="sm" fullWidth>
        {roleDialog && (
          <Box component="form" onSubmit={submitRole}>
            <DialogTitle sx={{ fontSize: 18 }}>Edit job role</DialogTitle>
            <DialogContent>
              <Stack spacing={2} sx={{ mt: 0.5 }}>
                <TextField
                  label="Role title"
                  size="small"
                  value={roleDialog.title}
                  onChange={(event) => setRoleDialog((role) => ({ ...role, title: event.target.value }))}
                  required
                />
                <TextField
                  select
                  label="Category"
                  size="small"
                  value={roleDialog.category}
                  onChange={(event) => setRoleDialog((role) => ({ ...role, category: event.target.value }))}
                >
                  {categories.map((category) => (
                    <MenuItem key={category.id} value={category.name}>
                      {category.name}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  select
                  label="Demand"
                  size="small"
                  value={roleDialog.demand}
                  onChange={(event) => setRoleDialog((role) => ({ ...role, demand: event.target.value }))}
                >
                  {["High demand", "Steady demand", "Rising demand"].map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  label="Required skills"
                  size="small"
                  value={roleDialog.skillsText}
                  onChange={(event) => setRoleDialog((role) => ({ ...role, skillsText: event.target.value }))}
                  helperText="Separate skills with commas."
                  multiline
                  minRows={2}
                />
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button onClick={() => setRoleDialog(null)}>Cancel</Button>
              <Button type="submit" variant="contained" disabled={saving}>
                {saving ? "Saving…" : "Save changes"}
              </Button>
            </DialogActions>
          </Box>
        )}
      </Dialog>

      {toastElement}
    </Stack>
  );
}

function Grid4({ children }) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", xl: "repeat(4, minmax(0,1fr))" },
        gap: 2.5,
      }}
    >
      {children}
    </Box>
  );
}
