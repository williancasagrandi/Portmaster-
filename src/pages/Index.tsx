import { useState } from 'react';
import PortMasterNav from '@/components/PortMasterNav';
import Dashboard from '@/components/Dashboard';
import VesselForm from '@/components/VesselForm';
import BerthForm from '@/components/BerthForm';
import ScheduleForm from '@/components/ScheduleForm';
import { Vessel, Berth, Docking } from '@/types/port';

const Index = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Sample data - in a real app this would come from a database
  const [vessels, setVessels] = useState<Vessel[]>([
    {
      id: '1',
      name: 'MV Atlantic Star',
      imo: '9123456',
      flag: 'Brasil',
      length: 180.5,
      draft: 12.3,
      agent: 'Santos Shipping'
    },
    {
      id: '2',
      name: 'MSC Aurora',
      imo: '9234567',
      flag: 'Libéria',
      length: 340.0,
      draft: 14.2,
      agent: 'MSC Brasil'
    }
  ]);

  const [berths, setBerths] = useState<Berth[]>([
    {
      id: '1',
      code: 'B-01',
      maxLength: 350.0,
      maxDraft: 15.0,
      location: 'Cais Sul'
    },
    {
      id: '2',
      code: 'B-02',
      maxLength: 250.0,
      maxDraft: 12.0,
      location: 'Cais Norte'
    }
  ]);

  const [dockings, setDockings] = useState<Docking[]>([
    {
      id: '1',
      vessel: vessels[0],
      berth: berths[0],
      startTime: new Date('2025-01-15T08:00'),
      endTime: new Date('2025-01-15T18:00'),
      status: 'scheduled'
    }
  ]);

  const addVessel = (vesselData: Omit<Vessel, 'id'>) => {
    const newVessel: Vessel = {
      ...vesselData,
      id: Math.random().toString(36).substr(2, 9)
    };
    setVessels([...vessels, newVessel]);
  };

  const addBerth = (berthData: Omit<Berth, 'id'>) => {
    const newBerth: Berth = {
      ...berthData,
      id: Math.random().toString(36).substr(2, 9)
    };
    setBerths([...berths, newBerth]);
  };

  const addDocking = (dockingData: Omit<Docking, 'id'>) => {
    const newDocking: Docking = {
      ...dockingData,
      id: Math.random().toString(36).substr(2, 9)
    };
    setDockings([...dockings, newDocking]);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard dockings={dockings} berths={berths} />;
      case 'vessels':
        return <VesselForm vessels={vessels} onAddVessel={addVessel} />;
      case 'berths':
        return <BerthForm berths={berths} dockings={dockings} onAddBerth={addBerth} />;
      case 'schedule':
        return <ScheduleForm vessels={vessels} berths={berths} dockings={dockings} onAddDocking={addDocking} />;
      default:
        return <Dashboard dockings={dockings} berths={berths} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-maritime-light/20">
      <PortMasterNav activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="container mx-auto px-4 py-8">
        {renderContent()}
      </main>
    </div>
  );
};

export default Index;
