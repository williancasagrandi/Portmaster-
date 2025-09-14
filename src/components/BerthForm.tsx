import { useState } from 'react';
import { Anchor, Plus, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Berth, Docking } from '@/types/port';
import { isCurrentlyDocked } from '@/utils/portValidations';

interface BerthFormProps {
  berths: Berth[];
  dockings: Docking[];
  onAddBerth: (berth: Omit<Berth, 'id'>) => void;
}

export default function BerthForm({ berths, dockings, onAddBerth }: BerthFormProps) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    code: '',
    maxLength: '',
    maxDraft: '',
    location: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.code || !formData.maxLength || !formData.maxDraft || !formData.location) {
      toast({
        title: "Erro no formulário",
        description: "Todos os campos devem ser preenchidos.",
        variant: "destructive"
      });
      return;
    }

    const maxLength = parseFloat(formData.maxLength);
    const maxDraft = parseFloat(formData.maxDraft);

    if (isNaN(maxLength) || isNaN(maxDraft) || maxLength <= 0 || maxDraft <= 0) {
      toast({
        title: "Dados inválidos",
        description: "Comprimento e calado máximos devem ser números positivos.",
        variant: "destructive"
      });
      return;
    }

    // Check for duplicate code
    if (berths.some(b => b.code.toLowerCase() === formData.code.toLowerCase())) {
      toast({
        title: "Código duplicado",
        description: "Já existe um berço cadastrado com este código.",
        variant: "destructive"
      });
      return;
    }

    const newBerth: Omit<Berth, 'id'> = {
      code: formData.code.toUpperCase(),
      maxLength,
      maxDraft,
      location: formData.location
    };

    onAddBerth(newBerth);
    setFormData({ code: '', maxLength: '', maxDraft: '', location: '' });
    
    toast({
      title: "Berço cadastrado",
      description: `Berço ${formData.code.toUpperCase()} foi adicionado com sucesso.`,
    });
  };

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Plus className="h-5 w-5 text-maritime-blue" />
            <span>Novo Berço</span>
          </CardTitle>
          <CardDescription>
            Cadastre um novo berço de atracação
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="code">Código do Berço *</Label>
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="Ex: B-01"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="location">Localização *</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Ex: Cais Sul"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="maxLength">Comprimento Máximo (m) *</Label>
                <Input
                  id="maxLength"
                  type="number"
                  step="0.1"
                  min="0"
                  value={formData.maxLength}
                  onChange={(e) => setFormData({ ...formData, maxLength: e.target.value })}
                  placeholder="Ex: 350.0"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="maxDraft">Calado Máximo (m) *</Label>
                <Input
                  id="maxDraft"
                  type="number"
                  step="0.1"
                  min="0"
                  value={formData.maxDraft}
                  onChange={(e) => setFormData({ ...formData, maxDraft: e.target.value })}
                  placeholder="Ex: 15.0"
                  required
                />
              </div>
            </div>
            
            <Button type="submit" className="w-full bg-maritime-blue hover:bg-maritime-deep">
              <Anchor className="h-4 w-4 mr-2" />
              Cadastrar Berço
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Anchor className="h-5 w-5 text-maritime-blue" />
            <span>Berços Cadastrados</span>
          </CardTitle>
          <CardDescription>
            Lista de todos os berços do porto ({berths.length} total)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {berths.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              Nenhum berço cadastrado ainda
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {berths.map((berth) => {
                const activeDocking = dockings.find(d => 
                  d.berth.id === berth.id && isCurrentlyDocked(d)
                );
                
                return (
                  <div key={berth.id} className="p-4 rounded-lg bg-muted/50 border space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold text-lg">Berço {berth.code}</h3>
                        {activeDocking ? (
                          <Badge className="bg-accent text-accent-foreground">Ocupado</Badge>
                        ) : (
                          <Badge variant="outline" className="text-success border-success">Livre</Badge>
                        )}
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{berth.location}</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Compr. máx:</span>
                          <span className="font-medium ml-1">{berth.maxLength}m</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Calado máx:</span>
                          <span className="font-medium ml-1">{berth.maxDraft}m</span>
                        </div>
                      </div>
                      
                      {activeDocking && (
                        <div className="mt-2 p-2 bg-accent/10 rounded text-sm">
                          <span className="text-muted-foreground">Ocupado por:</span>
                          <span className="font-medium ml-1">{activeDocking.vessel.name}</span>
                        </div>
                      )}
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