import { Ship, Anchor, Calendar, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PortMasterNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function PortMasterNav({ activeTab, onTabChange }: PortMasterNavProps) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'vessels', label: 'Embarcações', icon: Ship },
    { id: 'berths', label: 'Berços', icon: Anchor },
    { id: 'schedule', label: 'Agendamentos', icon: Calendar },
  ];

  return (
    <nav className="bg-gradient-to-r from-maritime-deep to-maritime-blue shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <Ship className="h-8 w-8 text-white" />
            <h1 className="text-2xl font-bold text-white">PortMaster</h1>
          </div>
          
          <div className="flex space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Button
                  key={item.id}
                  variant={activeTab === item.id ? "secondary" : "ghost"}
                  className={`text-white hover:bg-white/10 ${
                    activeTab === item.id ? 'bg-white/20' : ''
                  }`}
                  onClick={() => onTabChange(item.id)}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {item.label}
                </Button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}