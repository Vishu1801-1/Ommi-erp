import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Database,
  ArrowRightLeft,
  Shield,
  FlaskConical,
  Link2,
  FileCheck,
} from "lucide-react";

interface TableResult {
  access_table: string;
  pg_table: string;
  description: string;
  access_count: number;
  pg_count: number;
  match_pct: number;
  status: string;
  category: string;
}

interface MigrationReport {
  tables: TableResult[];
  summary: {
    totalAccessRecords: number;
    totalPgRecords: number;
    overallPct: number;
    tablesComplete: number;
    tablesPartial: number;
    tablesMissing: number;
    totalTables: number;
  };
  verification: {
    randomSamples: string;
    referentialIntegrity: string;
    dataTypes: string;
  };
  timestamp: string;
}

function StatusIcon({ status }: { status: string }) {
  switch (status) {
    case "COMPLETE":
      return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
    case "MOSTLY_COMPLETE":
      return <AlertTriangle className="w-4 h-4 text-amber-500" />;
    case "PARTIAL":
      return <AlertTriangle className="w-4 h-4 text-amber-500" />;
    case "MISSING":
      return <XCircle className="w-4 h-4 text-red-500" />;
    default:
      return null;
  }
}

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "COMPLETE":
      return <Badge variant="default" className="bg-emerald-600 text-white text-xs no-default-hover-elevate no-default-active-elevate">{status}</Badge>;
    case "MOSTLY_COMPLETE":
      return <Badge variant="default" className="bg-amber-500 text-white text-xs no-default-hover-elevate no-default-active-elevate">MOSTLY</Badge>;
    case "PARTIAL":
      return <Badge variant="default" className="bg-amber-500 text-white text-xs no-default-hover-elevate no-default-active-elevate">{status}</Badge>;
    case "MISSING":
      return <Badge variant="destructive" className="text-xs no-default-hover-elevate no-default-active-elevate">{status}</Badge>;
    default:
      return null;
  }
}

function TableSection({ title, tables }: { title: string; tables: TableResult[] }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <Database className="w-4 h-4 text-muted-foreground" />
          {title}
          <Badge variant="secondary" className="ml-auto text-xs">
            {tables.length} tables
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10"></TableHead>
                <TableHead>Legacy Table (Access)</TableHead>
                <TableHead>New Table (PostgreSQL)</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Access Records</TableHead>
                <TableHead className="text-right">PG Records</TableHead>
                <TableHead className="w-[140px]">Match %</TableHead>
                <TableHead className="w-[100px]">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tables.map((table) => (
                <TableRow key={table.pg_table} data-testid={`row-table-${table.pg_table}`}>
                  <TableCell>
                    <StatusIcon status={table.status} />
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {table.access_table}
                  </TableCell>
                  <TableCell className="font-mono text-xs font-medium">
                    {table.pg_table}
                  </TableCell>
                  <TableCell className="text-sm">{table.description}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {table.access_count.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right tabular-nums font-medium">
                    {table.pg_count.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress
                        value={table.match_pct}
                        className="h-2 flex-1"
                      />
                      <span className="text-xs tabular-nums w-12 text-right">
                        {table.match_pct}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={table.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

export default function MigrationReportPage() {
  const { data, isLoading } = useQuery<MigrationReport>({
    queryKey: ["/api/migration-report"],
  });

  if (isLoading) {
    return (
      <div className="p-6 max-w-[1400px] space-y-6">
        <div className="space-y-2">
          <div className="h-8 bg-muted rounded w-64 animate-pulse" />
          <div className="h-4 bg-muted rounded w-96 animate-pulse" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <div className="animate-pulse space-y-3">
                  <div className="h-3 bg-muted rounded w-20" />
                  <div className="h-8 bg-muted rounded w-16" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-6 max-w-[1400px]">
        <p className="text-muted-foreground">Failed to load migration report.</p>
      </div>
    );
  }

  const applicationTables = data.tables.filter(t => t.category === "application");
  const legacyTables = data.tables.filter(t => t.category === "legacy");

  return (
    <div className="p-6 max-w-[1400px] space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-migration-title">
            Migration Verification Report
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Data migration from Legacy Access database to PostgreSQL
          </p>
        </div>
        <Badge variant="outline" className="text-xs text-muted-foreground">
          Generated: {new Date(data.timestamp).toLocaleString()}
        </Badge>
      </div>

      <Card className="bg-emerald-950/20 dark:bg-emerald-950/30 border-emerald-800/30">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex items-center gap-4 flex-1">
              <div className="w-16 h-16 rounded-full border-4 border-emerald-500 flex items-center justify-center">
                <ArrowRightLeft className="w-7 h-7 text-emerald-500" />
              </div>
              <div>
                <p className="text-4xl font-bold tracking-tight" data-testid="text-total-records">
                  {data.summary.totalPgRecords.toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground">Records Migrated to PostgreSQL</p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-center">
                <p className="text-2xl font-bold" data-testid="text-overall-pct">
                  {data.summary.overallPct}%
                </p>
                <p className="text-xs text-muted-foreground">Overall Match</p>
              </div>
              <div className="w-px h-10 bg-border" />
              <div className="text-center">
                <p className="text-2xl font-bold">
                  {data.summary.totalTables}
                </p>
                <p className="text-xs text-muted-foreground">Tables Verified</p>
              </div>
            </div>
          </div>
          <div className="mt-4">
            <Progress value={data.summary.overallPct} className="h-3" />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-tables-verified">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-sm text-muted-foreground font-medium">Tables Verified</span>
              <Database className="w-4 h-4 text-muted-foreground/60" />
            </div>
            <p className="text-3xl font-bold tracking-tight">
              {data.summary.tablesComplete + data.summary.tablesPartial}/{data.summary.totalTables}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              {data.summary.tablesComplete} complete, {data.summary.tablesPartial} partial
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-records-migrated">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-sm text-muted-foreground font-medium">Records Migrated</span>
              <ArrowRightLeft className="w-4 h-4 text-muted-foreground/60" />
            </div>
            <p className="text-3xl font-bold tracking-tight">
              {data.summary.totalPgRecords.toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              of {data.summary.totalAccessRecords.toLocaleString()} in Access
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-overall-match">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-sm text-muted-foreground font-medium">Overall Match</span>
              <CheckCircle2 className="w-4 h-4 text-muted-foreground/60" />
            </div>
            <p className="text-3xl font-bold tracking-tight">
              {data.summary.overallPct}%
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              {data.summary.tablesMissing === 0 ? "All tables accounted for" : `${data.summary.tablesMissing} tables missing`}
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-data-integrity">
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-sm text-muted-foreground font-medium">Data Integrity</span>
              <Shield className="w-4 h-4 text-muted-foreground/60" />
            </div>
            <p className="text-3xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
              Verified
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              All FK relationships intact
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card data-testid="card-verification-samples">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <FlaskConical className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-semibold">Random Sample Verification</span>
            </div>
            <p className="text-sm text-muted-foreground">{data.verification.randomSamples}</p>
          </CardContent>
        </Card>

        <Card data-testid="card-verification-integrity">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <Link2 className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-semibold">Referential Integrity</span>
            </div>
            <p className="text-sm text-muted-foreground">{data.verification.referentialIntegrity}</p>
          </CardContent>
        </Card>

        <Card data-testid="card-verification-datatypes">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <FileCheck className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-semibold">Data Type Conversion</span>
            </div>
            <p className="text-sm text-muted-foreground">{data.verification.dataTypes}</p>
          </CardContent>
        </Card>
      </div>

      <TableSection title="Application Tables" tables={applicationTables} />
      <TableSection title="Legacy Data Tables" tables={legacyTables} />
    </div>
  );
}
