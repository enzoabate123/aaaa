import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { 
  Plus, 
  Car, 
  Settings, 
  Zap, 
  Shield, 
  Gauge,
  Wrench,
  Fuel,
  Rocket,
  Cpu
} from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

// Importando componentes personalizados do tema Codak
import { 
  CodakButton, 
  CodakHeading, 
  CodakInput, 
  CodakCard, 
  CodakBadge, 
  CodakContainer, 
  CodakSection 
} from './ui/codak-theme';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Vehicles = ({ vehicles, setVehicles, user }) => {
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showCustomizeDialog, setShowCustomizeDialog] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    name: '',
    vehicle_type: ''
  });
  const [loading, setLoading] = useState(false);

  const vehicleTypes = [
    'Motocicleta', 'Carro', 'Caminhão', 'Tank', 'Aeronave', 'Drone'
  ];

  const vehicleParts = {
    'Motor': ['V6 Básico', 'V8 Turbo', 'Motor Elétrico', 'Reator de Fusão'],
    'Blindagem': ['Sem Proteção', 'Kevlar Leve', 'Aço Reforçado', 'Blindagem Cerâmica'],
    'Pneus': ['Padrão', 'Off-Road', 'Racing', 'Anti-Perfuro'],
    'Sistemas': ['Básico', 'GPS Avançado', 'Sistema de Guerra', 'IA Assistente']
  };

  const userVehicles = vehicles.filter(v => v.user_id === user?.id);

  const createVehicle = async (e) => {
    e.preventDefault();
    if (!newVehicle.name.trim() || !newVehicle.vehicle_type) return;

    setLoading(true);
    try {
      const response = await axios.post(`${API}/vehicles?user_id=${user.id}`, {
        name: newVehicle.name,
        vehicle_type: newVehicle.vehicle_type
      });

      setVehicles(prev => [...prev, response.data]);
      setNewVehicle({ name: '', vehicle_type: '' });
      setShowCreateDialog(false);
      toast.success('Veículo criado com sucesso!');
    } catch (error) {
      console.error('Error creating vehicle:', error);
      toast.error('Erro ao criar veículo');
    } finally {
      setLoading(false);
    }
  };

  const updateVehiclePart = async (vehicleId, partType, partName) => {
    try {
      const vehicle = vehicles.find(v => v.id === vehicleId);
      const updatedParts = { ...vehicle.parts, [partType]: partName };
      
      await axios.put(`${API}/vehicles/${vehicleId}`, { parts: updatedParts });

      setVehicles(prev => 
        prev.map(v => 
          v.id === vehicleId ? { ...v, parts: updatedParts } : v
        )
      );

      toast.success(`${partType} atualizado`);
    } catch (error) {
      console.error('Error updating vehicle:', error);
      toast.error('Erro ao atualizar veículo');
    }
  };

  const getVehicleStats = (vehicle) => {
    const baseStats = {
      speed: 50,
      armor: 10,
      fuel: 100,
      handling: 70
    };

    // Modify stats based on parts
    if (vehicle.parts?.Motor === 'V8 Turbo') baseStats.speed += 30;
    if (vehicle.parts?.Motor === 'Reator de Fusão') baseStats.speed += 50;
    if (vehicle.parts?.Blindagem === 'Aço Reforçado') baseStats.armor += 20;
    if (vehicle.parts?.Blindagem === 'Blindagem Cerâmica') baseStats.armor += 40;
    if (vehicle.parts?.Pneus === 'Racing') baseStats.handling += 20;

    return baseStats;
  };

  const StatBar = ({ label, value, maxValue = 100, color = "orange" }) => (
    <div className="mb-4">
      <div className="flex justify-between mb-1">
        <span className="text-sm font-medium text-gray-400 uppercase tracking-wider">{label}</span>
        <span className="text-sm text-white">{value}</span>
      </div>
      <div className="w-full bg-gray-900/70 rounded-sm h-2 border border-gray-800">
        <div 
          className={`bg-${color}-500 h-full rounded-sm transition-all duration-300`}
          style={{ width: `${(value / maxValue) * 100}%` }}
        ></div>
      </div>
    </div>
  );

  return (
    <CodakContainer className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <CodakHeading level={1} className="mb-2">VEÍCULOS</CodakHeading>
          <p className="text-gray-400 uppercase tracking-wider text-sm">GERENCIE SUA GARAGEM E CUSTOMIZE SEUS VEÍCULOS</p>
        </div>
        
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <CodakButton 
              data-testid="create-vehicle-btn"
            >
              <Plus className="w-4 h-4 mr-2" />
              NOVO VEÍCULO
            </CodakButton>
          </DialogTrigger>
          <DialogContent className="bg-black/95 border border-orange-500/30 shadow-lg shadow-orange-500/10">
            <DialogHeader>
              <DialogTitle className="text-white uppercase tracking-wider flex items-center">
                <Rocket className="w-5 h-5 text-orange-500 mr-2" />
                ADICIONAR NOVO VEÍCULO
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={createVehicle} className="space-y-4">
              <div>
                <label className="text-gray-300 text-sm font-medium uppercase tracking-wider">DESIGNAÇÃO</label>
                <CodakInput
                  data-testid="vehicle-name-input"
                  value={newVehicle.name}
                  onChange={(e) => setNewVehicle(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="NOME DO VEÍCULO"
                  className="mt-1"
                  required
                />
              </div>
              
              <div>
                <label className="text-gray-300 text-sm font-medium uppercase tracking-wider">CLASSIFICAÇÃO</label>
                <Select 
                  value={newVehicle.vehicle_type} 
                  onValueChange={(value) => setNewVehicle(prev => ({ ...prev, vehicle_type: value }))}
                >
                  <SelectTrigger className="bg-gray-900/80 border border-gray-700 text-white mt-1 focus:ring-1 focus:ring-orange-500/50 focus:border-orange-500/50">
                    <SelectValue placeholder="SELECIONE O TIPO" />
                  </SelectTrigger>
                  <SelectContent className="bg-black/95 border border-orange-500/30 text-white">
                    {vehicleTypes.map(type => (
                      <SelectItem key={type} value={type} className="uppercase hover:bg-orange-500/10">{type.toUpperCase()}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex justify-end space-x-2 pt-4">
                <CodakButton 
                  type="button" 
                  variant="outline"
                  onClick={() => setShowCreateDialog(false)}
                >
                  CANCELAR
                </CodakButton>
                <CodakButton 
                  type="submit"
                  disabled={loading}
                >
                  {loading ? 'PROCESSANDO...' : 'REGISTRAR'}
                </CodakButton>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {userVehicles.length === 0 ? (
        <CodakSection className="text-center py-12">
          <Car className="w-16 h-16 text-orange-500/50 mx-auto mb-4" />
          <CodakHeading level={3} className="mb-2">GARAGEM VAZIA</CodakHeading>
          <p className="text-gray-400 uppercase tracking-wider mb-6">ADICIONE SEU PRIMEIRO VEÍCULO À GARAGEM</p>
        </CodakSection>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {userVehicles.map((vehicle) => {
            const stats = getVehicleStats(vehicle);
            
            return (
              <CodakCard
                key={vehicle.id}
                data-testid={`vehicle-card-${vehicle.id}`}
                className="p-6 hover:border-orange-500 transition-all hover:shadow-lg cursor-pointer"
                onClick={() => setSelectedVehicle(vehicle)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <CodakHeading level={3} className="mb-1">{vehicle.name}</CodakHeading>
                    <CodakBadge variant="outline" className="border-blue-500/30 text-blue-500">{vehicle.vehicle_type.toUpperCase()}</CodakBadge>
                  </div>
                  <CodakButton
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedVehicle(vehicle);
                      setShowCustomizeDialog(true);
                    }}
                    data-testid={`customize-vehicle-${vehicle.id}`}
                  >
                    <Settings className="w-4 h-4 mr-1" />
                    MODIFICAR
                  </CodakButton>
                </div>

                <div className="space-y-3">
                  <StatBar label="VELOCIDADE" value={stats.speed} color="green" />
                  <StatBar label="BLINDAGEM" value={stats.armor} color="blue" />
                  <StatBar label="COMBUSTÍVEL" value={stats.fuel} color="yellow" />
                  <StatBar label="MANOBRABILIDADE" value={stats.handling} color="purple" />
                </div>

                <div className="mt-4 pt-4 border-t border-orange-500/20">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400 uppercase tracking-wider">MOTOR:</span>
                    <span className="text-orange-500 uppercase">{vehicle.parts?.Motor || 'BÁSICO'}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400 uppercase tracking-wider">BLINDAGEM:</span>
                    <span className="text-orange-500 uppercase">{vehicle.parts?.Blindagem || 'SEM PROTEÇÃO'}</span>
                  </div>
                </div>
              </CodakCard>
            );
          })}
        </div>
      )}

      {/* Vehicle Customization Dialog */}
      <Dialog open={showCustomizeDialog} onOpenChange={setShowCustomizeDialog}>
        <DialogContent className="bg-black/95 border border-orange-500/30 shadow-lg shadow-orange-500/10 max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-white uppercase tracking-wider flex items-center">
              <Wrench className="w-5 h-5 text-orange-500 mr-2" />
              CUSTOMIZAÇÃO DE VEÍCULO - {selectedVehicle?.name}
            </DialogTitle>
          </DialogHeader>
          
          {selectedVehicle && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Parts Customization */}
              <div className="space-y-4">
                <CodakHeading level={4} className="mb-4">PEÇAS E COMPONENTES</CodakHeading>
                
                {Object.entries(vehicleParts).map(([partType, partOptions]) => (
                  <div key={partType}>
                    <label className="text-gray-300 text-sm font-medium uppercase tracking-wider mb-2 block">
                      {partType}
                    </label>
                    <Select 
                      value={selectedVehicle.parts?.[partType] || partOptions[0]}
                      onValueChange={(value) => updateVehiclePart(selectedVehicle.id, partType, value)}
                    >
                      <SelectTrigger className="bg-gray-900/80 border border-gray-700 text-white focus:ring-1 focus:ring-orange-500/50 focus:border-orange-500/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-black/95 border border-orange-500/30 text-white">
                        {partOptions.map(option => (
                          <SelectItem key={option} value={option} className="uppercase hover:bg-orange-500/10">{option.toUpperCase()}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>

              {/* Stats Display */}
              <div className="space-y-4">
                <CodakHeading level={4} className="mb-4">ESTATÍSTICAS</CodakHeading>
                
                <CodakCard className="p-4 bg-gray-900/60 border border-orange-500/20">
                  <div className="space-y-4">
                    {(() => {
                      const stats = getVehicleStats(selectedVehicle);
                      return (
                        <>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <Gauge className="w-4 h-4 text-green-500" />
                              <span className="text-gray-300 uppercase tracking-wider">VELOCIDADE</span>
                            </div>
                            <span className="text-2xl font-bold text-green-500 font-mono">{stats.speed}</span>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <Shield className="w-4 h-4 text-blue-500" />
                              <span className="text-gray-300 uppercase tracking-wider">BLINDAGEM</span>
                            </div>
                            <span className="text-2xl font-bold text-blue-500 font-mono">{stats.armor}</span>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <Fuel className="w-4 h-4 text-yellow-500" />
                              <span className="text-gray-300 uppercase tracking-wider">COMBUSTÍVEL</span>
                            </div>
                            <span className="text-2xl font-bold text-yellow-500 font-mono">{stats.fuel}</span>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <Zap className="w-4 h-4 text-purple-500" />
                              <span className="text-gray-300 uppercase tracking-wider">MANOBRABILIDADE</span>
                            </div>
                            <span className="text-2xl font-bold text-purple-500 font-mono">{stats.handling}</span>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </CodakCard>

                <div className="text-sm text-gray-400 bg-gray-900/60 p-4 rounded-lg border border-orange-500/20">
                  <p className="mb-2 uppercase tracking-wider"><strong>DICAS DE CUSTOMIZAÇÃO:</strong></p>
                  <ul className="space-y-1">
                    <li>• Motores mais potentes aumentam velocidade</li>
                    <li>• Blindagem reduz velocidade mas aumenta proteção</li>
                    <li>• Pneus racing melhoram manobrabilidade</li>
                    <li>• Sistemas avançados oferecem bonuses especiais</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-2 pt-6 border-t border-orange-500/20">
            <CodakButton 
              variant="outline"
              onClick={() => setShowCustomizeDialog(false)}
            >
              FECHAR
            </CodakButton>
            <CodakButton 
              onClick={() => {
                setShowCustomizeDialog(false);
                toast.success('Configurações salvas!');
              }}
            >
              SALVAR CONFIGURAÇÕES
            </CodakButton>
          </div>
        </DialogContent>
      </Dialog>
    </CodakContainer>
  );
};

export default Vehicles;