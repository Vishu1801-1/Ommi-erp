import { useState } from "react";
import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import type { Employee, Department } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Shield,
  Building2,
  User,
  Calendar,
  Briefcase,
  CreditCard,
  Heart,
  Users,
  Eye,
  EyeOff,
} from "lucide-react";

function maskValue(value: string | null | undefined): string {
  if (!value) return "\u2014";
  if (value.length <= 4) return "\u2022".repeat(value.length);
  return "\u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 " + value.slice(-4);
}

function maskPan(value: string | null | undefined): string {
  if (!value) return "\u2014";
  if (value.length <= 4) return "\u2022".repeat(value.length);
  return value.slice(0, 2) + "\u2022".repeat(Math.max(0, value.length - 4)) + value.slice(-2);
}

function maskIfsc(value: string | null | undefined): string {
  if (!value) return "\u2014";
  if (value.length <= 4) return value;
  return value.slice(0, 4) + "\u2022\u2022\u2022\u2022" + value.slice(-2);
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "\u2014";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function DetailItem({ label, value, icon: Icon }: { label: string; value: string; icon?: typeof User }) {
  return (
    <div className="flex items-start gap-3 p-4">
      {Icon && (
        <div className="mt-0.5 text-muted-foreground">
          <Icon className="w-4 h-4" />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium" data-testid={`text-detail-${label.toLowerCase().replace(/\s+/g, "-")}`}>
          {value || "\u2014"}
        </p>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6 p-1">
      <Skeleton className="h-8 w-32" />
      <Card>
        <CardHeader>
          <div className="space-y-3">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-48" />
            <div className="flex gap-2 flex-wrap">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-6 w-24" />
            </div>
          </div>
        </CardHeader>
      </Card>
      <Skeleton className="h-10 w-96" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[...Array(8)].map((_, i) => (
          <Card key={i}>
            <CardContent className="pt-4">
              <Skeleton className="h-12 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [showStatutory, setShowStatutory] = useState(false);
  const [showBank, setShowBank] = useState(false);

  const { data: employee, isLoading: employeeLoading } = useQuery<Employee>({
    queryKey: ["/api/employees", id],
    enabled: !!id,
  });

  const { data: departments } = useQuery<Department[]>({
    queryKey: ["/api/departments"],
  });

  const { data: allEmployees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: directReports } = useQuery<Employee[]>({
    queryKey: ["/api/employees", id, "direct-reports"],
    enabled: !!id,
  });

  if (employeeLoading) {
    return <LoadingSkeleton />;
  }

  if (!employee) {
    return (
      <div className="space-y-6 p-1">
        <Link href="/employees">
          <Button variant="ghost" size="sm" data-testid="button-back">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Employees
          </Button>
        </Link>
        <Card>
          <CardContent className="py-12 text-center">
            <User className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-lg font-semibold" data-testid="text-not-found">Employee Not Found</h2>
            <p className="text-muted-foreground mt-1">
              The employee you are looking for does not exist or has been removed.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const departmentName = departments?.find((d) => d.id === employee.departmentId)?.name ?? "\u2014";
  const reportingManager = allEmployees?.find((e) => e.id === employee.reportingTo);
  const reportingManagerName = reportingManager
    ? `${reportingManager.firstName} ${reportingManager.lastName}`
    : "\u2014";
  const fullName = [employee.firstName, employee.middleName, employee.lastName].filter(Boolean).join(" ");

  const statusVariant = employee.status === "ACTIVE" ? "default" : employee.status === "TERMINATED" ? "destructive" : "secondary";
  const statusColors =
    employee.status === "ACTIVE"
      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
      : employee.status === "TERMINATED"
        ? "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30"
        : "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30";

  return (
    <div className="space-y-6 p-1">
      <Link href="/employees">
        <Button variant="ghost" size="sm" data-testid="button-back">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Employees
        </Button>
      </Link>

      <Card data-testid="card-employee-header">
        <CardHeader>
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div className="space-y-1">
              <CardTitle className="text-2xl" data-testid="text-employee-name">{fullName}</CardTitle>
              <p className="text-sm text-muted-foreground" data-testid="text-employee-code">
                {employee.employeeCode}
              </p>
              <p className="text-sm text-muted-foreground">
                {employee.designation ?? "\u2014"} &middot; {departmentName}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className={statusColors} data-testid="badge-status">
                {employee.status ?? "ACTIVE"}
              </Badge>
              {employee.category && (
                <Badge variant="outline" data-testid="badge-category">
                  {employee.category}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      <Tabs defaultValue="overview" data-testid="tabs-employee">
        <TabsList data-testid="tabs-list">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="personal" data-testid="tab-personal">Personal</TabsTrigger>
          <TabsTrigger value="employment" data-testid="tab-employment">Employment</TabsTrigger>
          <TabsTrigger value="statutory" data-testid="tab-statutory">Statutory & Bank</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardContent className="pt-4">
                  <DetailItem label="Employee Code" value={employee.employeeCode} icon={Shield} />
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <DetailItem label="Department" value={departmentName} icon={Building2} />
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <DetailItem label="Designation" value={employee.designation ?? "\u2014"} icon={Briefcase} />
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <DetailItem label="Category" value={employee.category ?? "\u2014"} icon={User} />
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <DetailItem label="Date of Joining" value={formatDate(employee.dateOfJoining)} icon={Calendar} />
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <DetailItem label="Reporting Manager" value={reportingManagerName} icon={Users} />
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <DetailItem label="Shift Pattern" value={employee.shiftPattern ?? "\u2014"} icon={Calendar} />
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <DetailItem label="Status" value={employee.status ?? "ACTIVE"} icon={Shield} />
                </CardContent>
              </Card>
            </div>

            {directReports && directReports.length > 0 && (
              <Card data-testid="card-direct-reports">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Direct Reports ({directReports.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Code</TableHead>
                        <TableHead>Designation</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {directReports.map((report) => (
                        <TableRow key={report.id} data-testid={`row-direct-report-${report.id}`}>
                          <TableCell className="font-medium">
                            <Link href={`/employees/${report.id}`} className="text-foreground">
                              {report.firstName} {report.lastName}
                            </Link>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{report.employeeCode}</TableCell>
                          <TableCell className="text-muted-foreground">{report.designation ?? "\u2014"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}

            {directReports && directReports.length === 0 && (
              <Card data-testid="card-direct-reports">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Direct Reports
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">No direct reports</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="personal">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Basic Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <DetailItem label="Gender" value={employee.gender ?? "\u2014"} />
                  <DetailItem label="Date of Birth" value={formatDate(employee.dateOfBirth)} />
                  <DetailItem label="Blood Group" value={employee.bloodGroup ?? "\u2014"} icon={Heart} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Mail className="w-5 h-5" />
                  Contact Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <DetailItem label="Work Email" value={employee.email ?? "\u2014"} icon={Mail} />
                  <DetailItem label="Personal Email" value={employee.personalEmail ?? "\u2014"} icon={Mail} />
                  <DetailItem label="Phone" value={employee.phone ?? "\u2014"} icon={Phone} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Phone className="w-5 h-5" />
                  Emergency Contact
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <DetailItem label="Emergency Contact Name" value={employee.emergencyContactName ?? "\u2014"} icon={User} />
                  <DetailItem label="Emergency Contact Phone" value={employee.emergencyContactPhone ?? "\u2014"} icon={Phone} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Address
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <DetailItem label="Address" value={employee.address ?? "\u2014"} icon={MapPin} />
                  <DetailItem label="City" value={employee.city ?? "\u2014"} />
                  <DetailItem label="State" value={employee.state ?? "\u2014"} />
                  <DetailItem label="Pincode" value={employee.pincode ?? "\u2014"} />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="employment">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  Position Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <DetailItem label="Department" value={departmentName} icon={Building2} />
                  <DetailItem label="Designation" value={employee.designation ?? "\u2014"} icon={Briefcase} />
                  <DetailItem label="Category" value={employee.category ?? "\u2014"} icon={User} />
                  <DetailItem label="Plant ID" value={employee.plantId ?? "\u2014"} icon={Building2} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Dates & Tenure
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <DetailItem label="Date of Joining" value={formatDate(employee.dateOfJoining)} icon={Calendar} />
                  <DetailItem label="Date of Leaving" value={formatDate(employee.dateOfLeaving)} icon={Calendar} />
                  <DetailItem label="Leaving Reason" value={employee.leavingReason ?? "\u2014"} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Briefcase className="w-5 h-5" />
                  Work Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <DetailItem label="Shift Pattern" value={employee.shiftPattern ?? "\u2014"} icon={Calendar} />
                  <div className="px-4">
                    <p className="text-xs text-muted-foreground mb-2">Skills</p>
                    <div className="flex flex-wrap gap-2" data-testid="skills-list">
                      {employee.skills && employee.skills.length > 0 ? (
                        employee.skills.map((skill, i) => (
                          <Badge key={i} variant="outline" data-testid={`badge-skill-${i}`}>
                            {skill}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-sm text-muted-foreground">{"\u2014"}</span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="statutory">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Statutory Details
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowStatutory(!showStatutory)}
                    data-testid="button-toggle-statutory"
                  >
                    {showStatutory ? (
                      <><EyeOff className="w-4 h-4 mr-2" />Hide</>
                    ) : (
                      <><Eye className="w-4 h-4 mr-2" />Reveal</>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <DetailItem
                    label="Aadhar Number"
                    value={showStatutory ? (employee.aadharNumber ?? "\u2014") : maskValue(employee.aadharNumber)}
                    icon={Shield}
                  />
                  <DetailItem
                    label="PAN Number"
                    value={showStatutory ? (employee.panNumber ?? "\u2014") : maskPan(employee.panNumber)}
                    icon={Shield}
                  />
                  <DetailItem
                    label="UAN Number"
                    value={showStatutory ? (employee.uanNumber ?? "\u2014") : maskValue(employee.uanNumber)}
                    icon={Shield}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    Bank Details
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowBank(!showBank)}
                    data-testid="button-toggle-bank"
                  >
                    {showBank ? (
                      <><EyeOff className="w-4 h-4 mr-2" />Hide</>
                    ) : (
                      <><Eye className="w-4 h-4 mr-2" />Reveal</>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <DetailItem
                    label="Bank Name"
                    value={showBank ? (employee.bankName ?? "\u2014") : (employee.bankName ? employee.bankName.charAt(0) + "\u2022".repeat(Math.max(0, employee.bankName.length - 2)) + employee.bankName.slice(-1) : "\u2014")}
                    icon={Building2}
                  />
                  <DetailItem
                    label="Account Number"
                    value={showBank ? (employee.bankAccountNumber ?? "\u2014") : maskValue(employee.bankAccountNumber)}
                    icon={CreditCard}
                  />
                  <DetailItem
                    label="IFSC Code"
                    value={showBank ? (employee.bankIfscCode ?? "\u2014") : maskIfsc(employee.bankIfscCode)}
                    icon={Shield}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
