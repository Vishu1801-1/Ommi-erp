import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { UserPlus, Shield, Users, Edit, Plus, X } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  ROLES,
  ROLE_CATEGORIES,
  DEPARTMENTS,
  DEPARTMENT_LABELS,
  PRODUCTION_ROLES,
  formatRole,
} from "@shared/permissions";
import type { Employee, Plant, Department } from "@shared/schema";

interface RoleDeptEntry {
  role: string;
  department: string | null;
}

interface UserRecord {
  id: string;
  username: string;
  employeeId: string | null;
  role: string;
  department: string | null;
  roles: RoleDeptEntry[];
  defaultPlantId: string | null;
  isActive: boolean | null;
  lastLogin: string | null;
}

interface UserFormData {
  username: string;
  password: string;
  roles: RoleDeptEntry[];
  employeeId: string;
  defaultPlantId: string;
  isActive: boolean;
}

const emptyForm: UserFormData = {
  username: "",
  password: "",
  roles: [{ role: "OPERATOR", department: null }],
  employeeId: "",
  defaultPlantId: "",
  isActive: true,
};

export default function UserManagementPage() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [form, setForm] = useState<UserFormData>(emptyForm);

  const { data: users, isLoading: usersLoading } = useQuery<UserRecord[]>({
    queryKey: ["/api/users"],
  });

  const { data: employees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: hrDepartments } = useQuery<Department[]>({
    queryKey: ["/api/departments"],
  });

  const { data: plants } = useQuery<Plant[]>({
    queryKey: ["/api/plants"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: UserFormData) => {
      await apiRequest("POST", "/api/users", {
        username: data.username,
        password: data.password,
        roles: data.roles,
        employeeId: data.employeeId || null,
        defaultPlantId: data.defaultPlantId || null,
        isActive: data.isActive,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      setDialogOpen(false);
      toast({ title: "User created successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to create user", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UserFormData }) => {
      const body: Record<string, unknown> = {
        username: data.username,
        roles: data.roles,
        employeeId: data.employeeId || null,
        defaultPlantId: data.defaultPlantId || null,
        isActive: data.isActive,
      };
      if (data.password) {
        body.password = data.password;
      }
      await apiRequest("PATCH", `/api/users/${id}`, body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      setDialogOpen(false);
      toast({ title: "User updated successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to update user", description: error.message, variant: "destructive" });
    },
  });

  const openCreateDialog = () => {
    setEditingUser(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEditDialog = (user: UserRecord) => {
    setEditingUser(user);
    const userRoles = user.roles && user.roles.length > 0
      ? user.roles
      : [{ role: user.role, department: user.department || null }];
    setForm({
      username: user.username,
      password: "",
      roles: userRoles,
      employeeId: user.employeeId || "",
      defaultPlantId: user.defaultPlantId || "",
      isActive: user.isActive ?? true,
    });
    setDialogOpen(true);
  };

  const addRoleRow = () => {
    setForm({ ...form, roles: [...form.roles, { role: "OPERATOR", department: null }] });
  };

  const removeRoleRow = (index: number) => {
    if (form.roles.length <= 1) return;
    setForm({ ...form, roles: form.roles.filter((_, i) => i !== index) });
  };

  const updateRoleRow = (index: number, field: "role" | "department", value: string | null) => {
    const updated = [...form.roles];
    if (field === "role") {
      updated[index] = { role: value || "OPERATOR", department: null };
    } else {
      updated[index] = { ...updated[index], department: value };
    }
    setForm({ ...form, roles: updated });
  };

  const handleSubmit = () => {
    if (!form.username.trim()) {
      toast({ title: "Username is required", variant: "destructive" });
      return;
    }
    if (!editingUser && !form.password.trim()) {
      toast({ title: "Password is required for new users", variant: "destructive" });
      return;
    }
    if (form.roles.length === 0) {
      toast({ title: "At least one role is required", variant: "destructive" });
      return;
    }
    for (const r of form.roles) {
      if (PRODUCTION_ROLES.includes(r.role as any) && !r.department) {
        toast({ title: `Department is required for ${formatRole(r.role)}`, variant: "destructive" });
        return;
      }
    }
    if (editingUser) {
      updateMutation.mutate({ id: editingUser.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const getEmployeeName = (employeeId: string | null) => {
    if (!employeeId || !employees) return "\u2014";
    const emp = employees.find((e) => e.id === employeeId);
    if (!emp) return "\u2014";
    const dept = hrDepartments?.find((d) => d.id === emp.departmentId);
    const parts = [emp.employeeCode, `${emp.firstName} ${emp.lastName}`];
    if (emp.designation) parts.push(emp.designation);
    if (dept) parts.push(dept.name);
    return parts.join(" \u2022 ");
  };

  const groupedUsers = users
    ? (() => {
        const categorized = Object.entries(ROLE_CATEGORIES).map(([key, cat]) => ({
          key,
          label: cat.label,
          users: users.filter((u) => {
            const userRoles = u.roles && u.roles.length > 0 ? u.roles : [{ role: u.role, department: u.department }];
            return userRoles.some((r) => cat.roles.includes(r.role as any));
          }),
        }));
        const allCategorizedIds = new Set(categorized.flatMap((g) => g.users.map((u) => u.id)));
        const uncategorized = users.filter((u) => !allCategorizedIds.has(u.id));
        if (uncategorized.length > 0) {
          categorized.push({ key: "other", label: "Other / Legacy Roles", users: uncategorized });
        }
        return categorized.filter((g) => g.users.length > 0);
      })()
    : [];

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6 p-1">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-page-title">
            User Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage system users, roles, and access permissions
          </p>
        </div>
        <Button onClick={openCreateDialog} data-testid="button-add-user">
          <UserPlus className="w-4 h-4 mr-2" />
          Add User
        </Button>
      </div>

      {usersLoading ? (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        groupedUsers.map((group) => (
          <Card key={group.key}>
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-emerald-500/20">
                  <Users className="w-5 h-5 text-emerald-500" />
                </div>
                <div>
                  <CardTitle className="text-lg">{group.label}</CardTitle>
                  <CardDescription>
                    {group.users.length} user{group.users.length !== 1 ? "s" : ""}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Username</TableHead>
                    <TableHead>Roles</TableHead>
                    <TableHead>Employee</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead className="w-[60px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {group.users.map((user) => {
                    const userRoles = user.roles && user.roles.length > 0
                      ? user.roles
                      : [{ role: user.role, department: user.department || null }];
                    return (
                      <TableRow
                        key={user.id}
                        className="cursor-pointer"
                        onClick={() => openEditDialog(user)}
                        data-testid={`row-user-${user.id}`}
                      >
                        <TableCell className="font-medium" data-testid={`text-username-${user.id}`}>
                          {user.username}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {userRoles.map((r, i) => (
                              <Badge
                                key={`${r.role}-${r.department || i}`}
                                variant="outline"
                                className="bg-amber-500/10 text-amber-400 border-amber-500/30"
                                data-testid={`badge-role-${user.id}-${r.role}`}
                              >
                                <Shield className="w-3 h-3 mr-1" />
                                {formatRole(r.role)}
                                {r.department ? (
                                  <span className="ml-1 text-amber-400/70">
                                    ({DEPARTMENT_LABELS[r.department] || r.department})
                                  </span>
                                ) : null}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell data-testid={`text-employee-${user.id}`}>
                          {getEmployeeName(user.employeeId)}
                        </TableCell>
                        <TableCell>
                          {user.isActive ? (
                            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30" data-testid={`badge-status-${user.id}`}>
                              Active
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-red-500/10 text-red-400 border-red-500/30" data-testid={`badge-status-${user.id}`}>
                              Inactive
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-muted-foreground" data-testid={`text-last-login-${user.id}`}>
                          {user.lastLogin
                            ? new Date(user.lastLogin).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : "Never"}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditDialog(user);
                            }}
                            data-testid={`button-edit-user-${user.id}`}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))
      )}

      {!usersLoading && groupedUsers.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No users found. Click "Add User" to create one.
          </CardContent>
        </Card>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[560px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle data-testid="text-dialog-title">
              {editingUser ? "Edit User" : "Create New User"}
            </DialogTitle>
            <DialogDescription>
              {editingUser
                ? "Update user details and permissions"
                : "Add a new user to the system"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="Enter username"
                data-testid="input-username"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">
                Password {editingUser && <span className="text-muted-foreground text-xs">(leave blank to keep current)</span>}
              </Label>
              <Input
                id="password"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={editingUser ? "Leave blank to keep current" : "Enter password"}
                data-testid="input-password"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <Label>Roles</Label>
                <Button variant="outline" size="sm" onClick={addRoleRow} data-testid="button-add-role">
                  <Plus className="w-3 h-3 mr-1" />
                  Add Role
                </Button>
              </div>

              {form.roles.map((r, index) => {
                const needsDept = PRODUCTION_ROLES.includes(r.role as any);
                return (
                  <div key={index} className="flex items-start gap-2 p-3 rounded-md border bg-muted/30" data-testid={`role-row-${index}`}>
                    <div className="flex-1 space-y-2">
                      <Select
                        value={r.role}
                        onValueChange={(value) => updateRoleRow(index, "role", value)}
                      >
                        <SelectTrigger data-testid={`select-role-${index}`}>
                          <SelectValue placeholder="Select a role" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(ROLE_CATEGORIES).map(([key, cat]) => (
                            <div key={key}>
                              <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">{cat.label}</div>
                              {cat.roles.map((role) => (
                                <SelectItem key={role} value={role} data-testid={`option-role-${role}-${index}`}>
                                  {formatRole(role)}
                                </SelectItem>
                              ))}
                            </div>
                          ))}
                        </SelectContent>
                      </Select>

                      {needsDept && (
                        <Select
                          value={r.department || ""}
                          onValueChange={(value) => updateRoleRow(index, "department", value || null)}
                        >
                          <SelectTrigger data-testid={`select-department-${index}`}>
                            <SelectValue placeholder="Select department" />
                          </SelectTrigger>
                          <SelectContent>
                            {DEPARTMENTS.map((dept) => (
                              <SelectItem key={dept} value={dept} data-testid={`option-dept-${dept}-${index}`}>
                                {DEPARTMENT_LABELS[dept]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                    {form.roles.length > 1 && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeRoleRow(index)}
                        className="mt-0.5 flex-shrink-0"
                        data-testid={`button-remove-role-${index}`}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="space-y-2">
              <Label htmlFor="employee">Employee Link</Label>
              <Select
                value={form.employeeId}
                onValueChange={(value) => setForm({ ...form, employeeId: value === "__none__" ? "" : value })}
              >
                <SelectTrigger data-testid="select-employee">
                  <SelectValue placeholder="Select an employee (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">None</SelectItem>
                  {employees?.map((emp) => {
                    const dept = hrDepartments?.find((d) => d.id === emp.departmentId);
                    return (
                      <SelectItem key={emp.id} value={emp.id} data-testid={`option-employee-${emp.id}`}>
                        {emp.employeeCode} — {emp.firstName} {emp.lastName}{dept ? ` (${dept.name})` : ""}{emp.designation ? ` — ${emp.designation}` : ""}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="plant">Default Plant</Label>
              <Select
                value={form.defaultPlantId}
                onValueChange={(value) => setForm({ ...form, defaultPlantId: value === "__none__" ? "" : value })}
              >
                <SelectTrigger data-testid="select-plant">
                  <SelectValue placeholder="Select a plant (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">None</SelectItem>
                  {plants?.map((plant) => (
                    <SelectItem key={plant.id} value={plant.id} data-testid={`option-plant-${plant.id}`}>
                      {plant.plantName} ({plant.plantCode})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="active">Active</Label>
              <Switch
                id="active"
                checked={form.isActive}
                onCheckedChange={(checked) => setForm({ ...form, isActive: checked })}
                data-testid="switch-active"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={isPending} data-testid="button-submit">
              {isPending ? "Saving..." : editingUser ? "Update User" : "Create User"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
