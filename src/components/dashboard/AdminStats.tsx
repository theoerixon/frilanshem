import { useMemo } from "react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
  Legend
} from "recharts";
import { FileText, Users, Briefcase, TrendingUp, Clock, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface FreelancerRequest {
  id: string;
  status: string;
  category: string;
  created_at: string;
}

interface FreelancerProfile {
  id: string;
  is_verified: boolean;
  created_at: string;
}

interface Assignment {
  id: string;
  status: string;
  created_at: string;
}

interface AdminStatsProps {
  requests: FreelancerRequest[];
  freelancers: FreelancerProfile[];
  assignments: Assignment[];
}

const STATUS_COLORS: Record<string, string> = {
  new: "#3b82f6",
  contacted: "#f59e0b",
  in_progress: "#8b5cf6",
  completed: "#22c55e",
  cancelled: "#ef4444",
};

const STATUS_LABELS: Record<string, string> = {
  new: "Nya",
  contacted: "Kontaktade",
  in_progress: "Pågående",
  completed: "Klara",
  cancelled: "Avbrutna",
};

const CATEGORY_LABELS: Record<string, string> = {
  webdev: "Webbutveckling",
  design: "Design",
  marketing: "Marknadsföring",
  copywriting: "Copywriting",
  video: "Video",
  photo: "Foto",
  consulting: "Konsulting",
  other: "Övrigt",
};

export default function AdminStats({ requests, freelancers, assignments }: AdminStatsProps) {
  // Calculate statistics
  const stats = useMemo(() => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const recentRequests = requests.filter(r => new Date(r.created_at) >= thirtyDaysAgo);
    const weekRequests = requests.filter(r => new Date(r.created_at) >= sevenDaysAgo);

    return {
      totalRequests: requests.length,
      newRequests: requests.filter(r => r.status === "new").length,
      completedRequests: requests.filter(r => r.status === "completed").length,
      requestsLast30Days: recentRequests.length,
      requestsLast7Days: weekRequests.length,
      totalFreelancers: freelancers.length,
      verifiedFreelancers: freelancers.filter(f => f.is_verified).length,
      totalAssignments: assignments.length,
      pendingAssignments: assignments.filter(a => a.status === "pending").length,
    };
  }, [requests, freelancers, assignments]);

  // Requests over time (last 30 days)
  const requestsOverTime = useMemo(() => {
    const days: Record<string, number> = {};
    const now = new Date();
    
    // Initialize last 30 days
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const key = date.toISOString().split("T")[0];
      days[key] = 0;
    }

    // Count requests per day
    requests.forEach(req => {
      const date = new Date(req.created_at).toISOString().split("T")[0];
      if (days[date] !== undefined) {
        days[date]++;
      }
    });

    return Object.entries(days).map(([date, count]) => ({
      date: new Date(date).toLocaleDateString("sv-SE", { day: "numeric", month: "short" }),
      fullDate: date,
      requests: count,
    }));
  }, [requests]);

  // Requests by status
  const requestsByStatus = useMemo(() => {
    const counts: Record<string, number> = {};
    requests.forEach(req => {
      counts[req.status] = (counts[req.status] || 0) + 1;
    });
    return Object.entries(counts).map(([status, count]) => ({
      name: STATUS_LABELS[status] || status,
      value: count,
      color: STATUS_COLORS[status] || "#9ca3af",
    }));
  }, [requests]);

  // Requests by category
  const requestsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    requests.forEach(req => {
      counts[req.category] = (counts[req.category] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([category, count]) => ({
        name: CATEGORY_LABELS[category] || category,
        value: count,
      }))
      .sort((a, b) => b.value - a.value);
  }, [requests]);

  // Conversion rate
  const conversionRate = useMemo(() => {
    if (requests.length === 0) return 0;
    return Math.round((stats.completedRequests / requests.length) * 100);
  }, [requests, stats.completedRequests]);

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Totalt förfrågningar</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalRequests}</div>
            <p className="text-xs text-muted-foreground">
              {stats.requestsLast7Days} senaste 7 dagarna
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Nya förfrågningar</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.newRequests}</div>
            <p className="text-xs text-muted-foreground">
              Väntar på hantering
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Konverteringsgrad</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{conversionRate}%</div>
            <p className="text-xs text-muted-foreground">
              {stats.completedRequests} slutförda
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Frilansare</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalFreelancers}</div>
            <p className="text-xs text-muted-foreground">
              {stats.verifiedFreelancers} verifierade
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Requests Over Time Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Förfrågningar senaste 30 dagarna
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={requestsOverTime} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--background))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                  labelFormatter={(value) => `Datum: ${value}`}
                  formatter={(value: number) => [`${value} förfrågningar`, "Antal"]}
                />
                <Area 
                  type="monotone" 
                  dataKey="requests" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorRequests)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Status and Category Distribution */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* By Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5" />
              Förfrågningar per status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={requestsByStatus}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {requestsByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number, name: string) => [`${value} st`, name]}
                    contentStyle={{ 
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* By Category */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5" />
              Förfrågningar per kategori
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={requestsByCategory} 
                  layout="vertical" 
                  margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis 
                    type="category" 
                    dataKey="name" 
                    tick={{ fontSize: 12 }}
                    width={75}
                  />
                  <Tooltip 
                    formatter={(value: number) => [`${value} förfrågningar`]}
                    contentStyle={{ 
                      backgroundColor: "hsl(var(--background))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar 
                    dataKey="value" 
                    fill="hsl(var(--primary))" 
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Summary Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Sammanfattning</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-muted-foreground">Senaste 30 dagarna</p>
              <p className="text-xl font-bold">{stats.requestsLast30Days}</p>
              <p className="text-xs text-muted-foreground">förfrågningar</p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-muted-foreground">Aktiva uppdrag</p>
              <p className="text-xl font-bold">{stats.pendingAssignments}</p>
              <p className="text-xs text-muted-foreground">väntar på acceptans</p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-muted-foreground">Totalt uppdrag</p>
              <p className="text-xl font-bold">{stats.totalAssignments}</p>
              <p className="text-xs text-muted-foreground">skapade</p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-muted-foreground">Obekräftade frilansare</p>
              <p className="text-xl font-bold">{stats.totalFreelancers - stats.verifiedFreelancers}</p>
              <p className="text-xs text-muted-foreground">väntar på granskning</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
