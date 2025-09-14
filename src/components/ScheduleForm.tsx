import { useState, useEffect } from 'react';
import { Calendar, AlertTriangle, CheckCircle, Ship, Anchor } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { Vessel, Berth, Docking } from '@/types/port';
import { checkCompatibility, checkScheduleConflict, formatDateTime } from '@/utils/portValidations';

interface ScheduleFormProps {
  vessels: Vessel[];
  berths: Berth[];
  dockings: Docking[];
  onAddDocking: (docking: Omit<Docking, 'id'>) => void;
}

export default function ScheduleForm({ vessels, berths, dockings, onAddDocking }: ScheduleFormProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    vesselId: '',
    berthId: '',
    startTime: '',
    endTime: ''
  });
  
  const [validationResult, setValidationResult] = useState<{
    compatibility: any;
    conflict: any;
    isValid: boolean;
  } | null>(null);

  const selectedVessel = vessels.find(v => v.id === formData.vesselId);
  const selectedBerth = berths.find(b => b.id === formData.berthId);

  const validateScheduling = () => {
    if (!selectedVessel || !selectedBerth || !formData.startTime || !formData.endTime) {
      setValidationResult(null);
      return;
    }

    const startTime = new Date(formData.startTime);
    const endTime = new Date(formData.endTime);

    if (endTime <= startTime) {
      setValidationResult({
        compatibility: { compatible: false, reasons: ['Data de fim deve ser posterior ao início'] },
        conflict: { hasConflict: false, conflictingDockings: [] },
        isValid: false
      });
      return;
    }

    const compatibility = checkCompatibility(selectedVessel, selectedBerth);
    const conflict = checkScheduleConflict(selectedBerth.id, startTime, endTime, dockings);

    setValidationResult({
      compatibility,
      conflict,
      isValid: compatibility.compatible && !conflict.hasConflict
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedVessel || !selectedBerth || !formData.startTime || !formData.endTime) {
      toast({
        title: "Formulário incompleto",
        description: "Todos os campos devem ser preenchidos.",
        variant: "destructive"
      });
      return;
    }

    if (!validationResult?.isValid) {
      toast({
        title: "Agendamento inválido",
        description: "Verifique os problemas de compatibilidade e conflitos.",
        variant: "destructive"
      });
      return;
    }

    const startTime = new Date(formData.startTime);
    const endTime = new Date(formData.endTime);

    const newDocking: Omit<Docking, 'id'> = {
      vessel: selectedVessel,
      berth: selectedBerth,
      startTime,
      endTime,
      status: 'scheduled'
    };

    onAddDocking(newDocking);
    setFormData({ vesselId: '', berthId: '', startTime: '', endTime: '' });
    setValidationResult(null);
    
    toast({
      title: "Atracação agendada",
      description: `${selectedVessel.name} agendado para o berço ${selectedBerth.code}.`,
    });
  };

  // Update validation when form changes
  useEffect(() => {
    validateScheduling();
  }, [formData.vesselId, formData.berthId, formData.startTime, formData.endTime]);

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="h-5 w-5 text-maritime-blue" />
            <span>Novo Agendamento</span>
          </CardTitle>
          <CardDescription>
            Agende uma nova atracação com validação automática
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="vessel">Embarcação *</Label>
                <Select value={formData.vesselId} onValueChange={(value) => setFormData({ ...formData, vesselId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione uma embarcação" />
                  </SelectTrigger>
                  <SelectContent>
                    {vessels.map((vessel) => (
                      <SelectItem key={vessel.id} value={vessel.id}>
                        <div className="flex items-center space-x-2">
                          <Ship className="h-4 w-4" />
                          <span>{vessel.name} ({vessel.length}m × {vessel.draft}m)</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="berth">Berço *</Label>
                <Select value={formData.berthId} onValueChange={(value) => setFormData({ ...formData, berthId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um berço" />
                  </SelectTrigger>
                  <SelectContent>
                    {berths.map((berth) => (
                      <SelectItem key={berth.id} value={berth.id}>
                        <div className="flex items-center space-x-2">
                          <Anchor className="h-4 w-4" />
                          <span>{berth.code} - {berth.location} ({berth.maxLength}m × {berth.maxDraft}m)</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="startTime">Data/Hora de Início *</Label>
                <Input
                  id="startTime"
                  type="datetime-local"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endTime">Data/Hora de Fim *</Label>
                <Input
                  id="endTime"
                  type="datetime-local"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  required
                />
              </div>
            </div>

            {validationResult && (
              <div className="space-y-3">
                {!validationResult.compatibility.compatible && (
                  <Alert className="border-destructive bg-destructive/10">
                    <AlertTriangle className="h-4 w-4 text-destructive" />
                    <AlertDescription>
                      <strong>Incompatibilidade técnica:</strong>
                      <ul className="mt-1 list-disc list-inside">
                        {validationResult.compatibility.reasons.map((reason: string, idx: number) => (
                          <li key={idx}>{reason}</li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}

                {validationResult.conflict.hasConflict && (
                  <Alert className="border-warning bg-warning/10">
                    <AlertTriangle className="h-4 w-4 text-warning" />
                    <AlertDescription>
                      <strong>Conflito de horário:</strong>
                      <div className="mt-2 space-y-1">
                        {validationResult.conflict.conflictingDockings.map((docking: Docking) => (
                          <div key={docking.id} className="text-sm">
                            {docking.vessel.name} - {formatDateTime(docking.startTime)} até {formatDateTime(docking.endTime)}
                          </div>
                        ))}
                      </div>
                    </AlertDescription>
                  </Alert>
                )}

                {validationResult.isValid && (
                  <Alert className="border-success bg-success/10">
                    <CheckCircle className="h-4 w-4 text-success" />
                    <AlertDescription>
                      <strong>Agendamento válido!</strong> Todos os requisitos foram atendidos.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full bg-maritime-blue hover:bg-maritime-deep"
              disabled={!validationResult?.isValid}
            >
              <Calendar className="h-4 w-4 mr-2" />
              {validationResult?.isValid ? 'Confirmar Agendamento' : 'Verificar Compatibilidade'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="h-5 w-5 text-maritime-blue" />
            <span>Agendamentos Ativos</span>
          </CardTitle>
          <CardDescription>
            Lista de todas as atracações programadas ({dockings.filter(d => d.status !== 'cancelled').length} ativas)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {dockings.filter(d => d.status !== 'cancelled').length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              Nenhum agendamento ativo
            </p>
          ) : (
            <div className="space-y-3">
              {dockings
                .filter(d => d.status !== 'cancelled')
                .sort((a, b) => a.startTime.getTime() - b.startTime.getTime())
                .map((docking) => {
                  const statusColors = {
                    scheduled: 'bg-maritime-blue text-white',
                    active: 'bg-accent text-accent-foreground',
                    completed: 'bg-success text-success-foreground'
                  };

                  return (
                    <div key={docking.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-semibold">{docking.vessel.name}</h3>
                          <Badge variant="outline">Berço {docking.berth.code}</Badge>
                          <Badge className={statusColors[docking.status]}>
                            {docking.status === 'scheduled' ? 'Agendado' : 
                             docking.status === 'active' ? 'Ativo' : 'Concluído'}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <p>
                            <strong>Início:</strong> {formatDateTime(docking.startTime)}
                          </p>
                          <p>
                            <strong>Fim:</strong> {formatDateTime(docking.endTime)}
                          </p>
                          <p>
                            <strong>Local:</strong> {docking.berth.location}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}