import { Ship, Anchor, Clock, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Docking, Berth } from '@/types/port';
import { isToday, isCurrentlyDocked, formatDateTime } from '@/utils/portValidations';

interface DashboardProps {
  dockings: Docking[];
  berths: Berth[];
}

export default function Dashboard({ dockings, berths }: DashboardProps) {
  const today = new Date();
  
  const scheduledToday = dockings.filter(d => 
    isToday(d.startTime) && d.status !== 'cancelled'
  ).length;
  
  const occupiedBerths = dockings.filter(d => 
    isCurrentlyDocked(d)
  ).length;
  
  const upcomingDockings = dockings
    .filter(d => d.startTime > today && d.status === 'scheduled')
    .sort((a, b) => a.startTime.getTime() - b.startTime.getTime())
    .slice(0, 5);

  const stats = [
    {
      title: "Navios Agendados Hoje",
      value: scheduledToday,
      icon: Ship,
      description: "Atracações programadas",
      color: "text-maritime-blue"
    },
    {
      title: "Berços Ocupados",
      value: `${occupiedBerths}/${berths.length}`,
      icon: Anchor,
      description: "Ocupação atual",
      color: "text-accent"
    },
    {
      title: "Próximas Atracações",
      value: upcomingDockings.length,
      icon: Clock,
      description: "Nas próximas 24h",
      color: "text-success"
    },
    {
      title: "Taxa de Ocupação",
      value: `${berths.length > 0 ? Math.round((occupiedBerths / berths.length) * 100) : 0}%`,
      icon: TrendingUp,
      description: "Eficiência portuária",
      color: "text-warning"
    }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="border-0 shadow-md bg-card/50 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-maritime-blue" />
              <span>Próximas Atracações</span>
            </CardTitle>
            <CardDescription>
              Agendamentos programados em ordem cronológica
            </CardDescription>
          </CardHeader>
          <CardContent>
            {upcomingDockings.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                Nenhuma atracação agendada
              </p>
            ) : (
              <div className="space-y-3">
                {upcomingDockings.map((docking) => (
                  <div key={docking.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="space-y-1">
                      <p className="font-medium">{docking.vessel.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Berço {docking.berth.code} • {formatDateTime(docking.startTime)}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-maritime-blue border-maritime-blue">
                      {docking.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Anchor className="h-5 w-5 text-accent" />
              <span>Status dos Berços</span>
            </CardTitle>
            <CardDescription>
              Ocupação atual por berço
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {berths.map((berth) => {
                const activeDocking = dockings.find(d => 
                  d.berth.id === berth.id && isCurrentlyDocked(d)
                );
                
                return (
                  <div key={berth.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="space-y-1">
                      <p className="font-medium">Berço {berth.code}</p>
                      <p className="text-sm text-muted-foreground">
                        {berth.location} • {berth.maxLength}m × {berth.maxDraft}m
                      </p>
                    </div>
                    <div className="text-right">
                      {activeDocking ? (
                        <div>
                          <Badge className="bg-accent text-accent-foreground">Ocupado</Badge>
                          <p className="text-xs text-muted-foreground mt-1">
                            {activeDocking.vessel.name}
                          </p>
                        </div>
                      ) : (
                        <Badge variant="outline" className="text-success border-success">
                          Disponível
                        </Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}