import { useMemo, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { Eye, Power, Search, UserCheck, UserX, Users } from "lucide-react";
import { tokens } from "../../theme";
import AdminPageHeader from "../components/AdminPageHeader";
import AdminTable from "../components/AdminTable";
import StatCard from "../components/StatCard";
import useAdminData from "../hooks/useAdminData";
import useAdminToast from "../components/AdminToast";
import { getStudents, updateStudentStatus } from "../services/adminService";
import { formatDate } from "../../utils/matching";

const STATUS_STYLES = {
  active: { label: "Active", bg: "#ECFDF5", color: "#0B7252" },
  inactive: { label: "Inactive", bg: "#F4F6FC", color: "#5A6685" },
  pending: { label: "Pending", bg: "#FFF7ED", color: "#9A5B12" },
};

const STATUS_FILTERS = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "pending", label: "Pending" },
];

function StatusChip({ status }) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.inactive;
  return (
    <Chip
      label={style.label}
      size="small"
      sx={{ height: 22, fontSize: 11, fontWeight: 600, bgcolor: style.bg, color: style.color }}
    />
  );
}

export default function StudentManagement() {
  const { data, loading, error, reload } = useAdminData(getStudents, []);
  const { notify, toastElement } = useAdminToast();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(8);
  const [overrides, setOverrides] = useState({});
  const [selected, setSelected] = useState(null);

  const students = useMemo(
    () =>
      (data ?? []).map((student) => ({
        ...student,
        status: overrides[student.id] ?? student.status,
      })),
    [data, overrides]
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return students.filter((student) => {
      const matchesStatus = status === "all" || student.status === status;
      const matchesTerm =
        !term ||
        [student.name, student.email, student.course, student.university, student.targetRole]
          .join(" ")
          .toLowerCase()
          .includes(term);
      return matchesStatus && matchesTerm;
    });
  }, [students, search, status]);

  const paged = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const counts = useMemo(
    () => ({
      total: students.length,
      active: students.filter((student) => student.status === "active").length,
      inactive: students.filter((student) => student.status === "inactive").length,
      pending: students.filter((student) => student.status === "pending").length,
    }),
    [students]
  );

  const toggleStatus = async (student) => {
    const next = student.status === "active" ? "inactive" : "active";
    try {
      await updateStudentStatus(student.id, next);
      setOverrides((current) => ({ ...current, [student.id]: next }));
      setSelected((current) => (current?.id === student.id ? { ...current, status: next } : current));
      notify(
        `${student.name} is now ${next === "active" ? "active" : "deactivated"}`,
        next === "active" ? "success" : "info"
      );
    } catch (error) {
      notify(error.message || "Could not update the account", "error");
    }
  };

  const columns = [
    {
      key: "student",
      label: "Student",
      skeletonWidth: "80%",
      render: (row) => (
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Avatar
            sx={{ width: 32, height: 32, bgcolor: tokens.navy, color: "#fff", fontSize: 11, fontWeight: 700 }}
          >
            {row.initials}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#2C3A57" }} noWrap>
              {row.name}
            </Typography>
            <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }} noWrap>
              {row.email}
            </Typography>
          </Box>
        </Stack>
      ),
    },
    {
      key: "course",
      label: "Course / University",
      skeletonWidth: "70%",
      render: (row) => (
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: 12.5, color: "#3E4C69" }} noWrap>
            {row.course}
          </Typography>
          <Typography sx={{ fontSize: 11.5, color: tokens.textMuted }} noWrap>
            {row.university}
          </Typography>
        </Box>
      ),
    },
    {
      key: "registeredAt",
      label: "Registered",
      render: (row) => (
        <Typography sx={{ fontSize: 12.5, whiteSpace: "nowrap" }}>{formatDate(row.registeredAt)}</Typography>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <StatusChip status={row.status} />,
    },
    {
      key: "analyses",
      label: "Analyses",
      align: "center",
      render: (row) => <Typography sx={{ fontSize: 12.5, fontWeight: 600 }}>{row.analyses}</Typography>,
    },
    {
      key: "targetRole",
      label: "Target role",
      render: (row) => (
        <Typography sx={{ fontSize: 12.5 }} noWrap>
          {row.targetRole}
        </Typography>
      ),
    },
    {
      key: "actions",
      label: "",
      align: "right",
      render: (row) => (
        <Stack direction="row" spacing={0.25} justifyContent="flex-end">
          <Tooltip title="View student details">
            <IconButton size="small" aria-label={`View ${row.name}`} onClick={() => setSelected(row)}>
              <Eye size={16} />
            </IconButton>
          </Tooltip>
          <Tooltip title={row.status === "active" ? "Deactivate account" : "Activate account"}>
            <IconButton
              size="small"
              aria-label={row.status === "active" ? "Deactivate account" : "Activate account"}
              onClick={() => toggleStatus(row)}
              sx={{ color: row.status === "active" ? tokens.textMuted : tokens.success }}
            >
              <Power size={16} />
            </IconButton>
          </Tooltip>
        </Stack>
      ),
    },
  ];

  return (
    <Stack spacing={3}>
      <AdminPageHeader
        title="Student management"
        subtitle="Search, filter and review registered students. Status changes update the real account."
      />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", lg: "repeat(4, minmax(0,1fr))" },
          gap: 2,
        }}
      >
        <StatCard label="Registered students" value={counts.total} icon={Users} loading={loading} />
        <StatCard label="Active accounts" value={counts.active} icon={UserCheck} accent="#0F8A63" loading={loading} />
        <StatCard label="Inactive accounts" value={counts.inactive} icon={UserX} accent="#5A6685" loading={loading} />
        <StatCard label="Pending approval" value={counts.pending} icon={Users} accent="#C2771E" loading={loading} />
      </Box>

      <Box
        sx={{
          bgcolor: "#fff",
          border: `1px solid ${tokens.border}`,
          borderRadius: 3.5,
          p: { xs: 2, sm: 2.5 },
        }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={1.5}
          alignItems={{ xs: "stretch", md: "center" }}
          justifyContent="space-between"
        >
          <TextField
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
            }}
            placeholder="Search by name, email, course or role"
            size="small"
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={16} color="#8A97B5" />
                </InputAdornment>
              ),
            }}
            sx={{ maxWidth: { md: 420 } }}
            inputProps={{ "aria-label": "Search students" }}
          />
          <Stack direction="row" spacing={1.5} alignItems="center">
            <TextField
              select
              size="small"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(0);
              }}
              label="Status"
              sx={{ minWidth: 170 }}
              SelectProps={{ displayEmpty: true }}
            >
              {STATUS_FILTERS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
            <Typography sx={{ fontSize: 12, color: tokens.textMuted, whiteSpace: "nowrap" }}>
              {filtered.length} result{filtered.length === 1 ? "" : "s"}
            </Typography>
          </Stack>
        </Stack>
      </Box>

      <AdminTable
        columns={columns}
        rows={paged}
        total={filtered.length}
        loading={loading}
        error={error}
        onRetry={reload}
        page={page}
        rowsPerPage={rowsPerPage}
        onPageChange={setPage}
        onRowsPerPageChange={(value) => {
          setRowsPerPage(value);
          setPage(0);
        }}
        emptyTitle="No students match your filters"
        emptyDescription="Try a different search term or reset the status filter."
        emptyIcon={<Users size={20} />}
        minWidth={980}
      />

      <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} maxWidth="sm" fullWidth>
        {selected && (
          <>
            <DialogTitle sx={{ pb: 1 }}>
              <Stack direction="row" spacing={1.75} alignItems="center">
                <Avatar sx={{ width: 46, height: 46, bgcolor: tokens.navy, fontSize: 15, fontWeight: 700 }}>
                  {selected.initials}
                </Avatar>
                <Box>
                  <Typography sx={{ fontSize: 17, fontWeight: 700 }}>{selected.name}</Typography>
                  <Typography sx={{ fontSize: 12.5, color: tokens.textMuted }}>{selected.email}</Typography>
                </Box>
              </Stack>
            </DialogTitle>
            <DialogContent>
              <Stack direction="row" spacing={1} sx={{ mb: 2.5 }}>
                <StatusChip status={selected.status} />
                <Chip
                  label={`${selected.analyses} analyses`}
                  size="small"
                  sx={{ height: 22, fontSize: 11, bgcolor: "#F2F5FC", color: "#4B5875" }}
                />
              </Stack>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 2,
                  mb: 2.5,
                }}
              >
                {[
                  ["Student ID", selected.id],
                  ["Course", selected.course],
                  ["University", selected.university],
                  ["Target role", selected.targetRole],
                  ["Registered", formatDate(selected.registeredAt)],
                  ["Last active", formatDate(selected.lastActive)],
                ].map(([label, value]) => (
                  <Box key={label}>
                    <Typography sx={{ fontSize: 11, color: "#8A97B5", letterSpacing: "0.04em", textTransform: "uppercase", fontWeight: 600 }}>
                      {label}
                    </Typography>
                    <Typography sx={{ fontSize: 13, color: "#3E4C69", mt: 0.35 }}>{value}</Typography>
                  </Box>
                ))}
              </Box>

              <Divider sx={{ mb: 2 }} />
              <Typography sx={{ fontSize: 12, color: tokens.textMuted, lineHeight: 1.65 }}>
This change updates the real account. A student with an inactive account cannot sign in.
              </Typography>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button onClick={() => setSelected(null)}>Close</Button>
              <Button
                variant="contained"
                onClick={() => toggleStatus(selected)}
                color={selected.status === "active" ? "inherit" : "success"}
                sx={
                  selected.status === "active"
                    ? { color: tokens.danger, bgcolor: "#FDF2F2", "&:hover": { bgcolor: "#FBE6E6" } }
                    : undefined
                }
                startIcon={<Power size={15} />}
              >
                {selected.status === "active" ? "Deactivate account" : "Activate account"}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {toastElement}
    </Stack>
  );
}
