import { useState } from 'react';
import { Ship, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Vessel } from '@/types/port';

interface VesselFormProps {
  vessels: Vessel[];
  onAddVessel: (vessel: Omit<Vessel, 'id'>) => void;
}

export default function VesselForm({ vessels, onAddVessel }: VesselFormProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: '',
    imo: '',
    flag: '',
    length: '',
    draft: '',
    agent: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.imo || !formData.flag || !formData.length || !formData.draft) {
      toast({
        title: "Erro no formulário",
        description: "Todos os campos obrigatórios devem ser preenchidos.",
        variant: "destructive"
      });
      return;
    }

    const length = parseFloat(formData.length);
    const draft = parseFloat(formData.draft);

    if (isNaN(length) || isNaN(draft) || length <= 0 || draft <= 0) {
      toast({
        title: "Dados inválidos",
        description: "Comprimento e calado devem ser números positivos.",
        variant: "destructive"
      });
      return;
    }

    // Check for duplicate IMO
    if (vessels.some(v => v.imo === formData.imo)) {
      toast({
        title: "IMO duplicado",
        description: "Já existe uma embarcação cadastrada com este número IMO.",
        variant: "destructive"
      });
      return;
    }

    const newVessel: Omit<Vessel, 'id'> = {
      name: formData.name,
      imo: formData.imo,
      flag: formData.flag,
      length,
      draft,
      agent: formData.agent || undefined
    };

    onAddVessel(newVessel);
    setFormData({ name: '', imo: '', flag: '', length: '', draft: '', agent: '' });
    
    toast({
      title: "Embarcação cadastrada",
      description: `${formData.name} foi adicionada com sucesso.`,
    });
  };

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Plus className="h-5 w-5 text-maritime-blue" />
            <span>Nova Embarcação</span>
          </CardTitle>
          <CardDescription>
            Cadastre uma nova embarcação no sistema portuário
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome da Embarcação *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: MV Atlantic Star"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="imo">Número IMO *</Label>
                <Input
                  id="imo"
                  value={formData.imo}
                  onChange={(e) => setFormData({ ...formData, imo: e.target.value })}
                  placeholder="Ex: 9123456"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="flag">Bandeira *</Label>
                <Input
                  id="flag"
                  value={formData.flag}
                  onChange={(e) => setFormData({ ...formData, flag: e.target.value })}
                  placeholder="Ex: Brasil"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="agent">Agente Marítimo</Label>
                <Input
                  id="agent"
                  value={formData.agent}
                  onChange={(e) => setFormData({ ...formData, agent: e.target.value })}
                  placeholder="Ex: Santos Shipping"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="length">Comprimento (m) *</Label>
                <Input
                  id="length"
                  type="number"
                  step="0.1"
                  min="0"
                  value={formData.length}
                  onChange={(e) => setFormData({ ...formData, length: e.target.value })}
                  placeholder="Ex: 180.5"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="draft">Calado (m) *</Label>
                <Input
                  id="draft"
                  type="number"
                  step="0.1"
                  min="0"
                  value={formData.draft}
                  onChange={(e) => setFormData({ ...formData, draft: e.target.value })}
                  placeholder="Ex: 12.3"
                  required
                />
              </div>
            </div>
            
            <Button type="submit" className="w-full bg-maritime-blue hover:bg-maritime-deep">
              <Ship className="h-4 w-4 mr-2" />
              Cadastrar Embarcação
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Ship className="h-5 w-5 text-maritime-blue" />
            <span>Embarcações Cadastradas</span>
          </CardTitle>
          <CardDescription>
            Lista de todas as embarcações no sistema ({vessels.length} total)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {vessels.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              Nenhuma embarcação cadastrada ainda
            </p>
          ) : (
            <div className="space-y-3">
              {vessels.map((vessel) => (
                <div key={vessel.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <h3 className="font-semibold">{vessel.name}</h3>
                      <Badge variant="outline">{vessel.flag}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      IMO: {vessel.imo} • {vessel.length}m × {vessel.draft}m
                    </p>
                    {vessel.agent && (
                      <p className="text-xs text-muted-foreground">
                        Agente: {vessel.agent}
                      </p>
                    )}
                  </div>
                  <div className="text-right space-y-1">
                    <Badge className="bg-success text-success-foreground">Ativo</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}