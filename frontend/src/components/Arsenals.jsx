import React, { useState, useCallback, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Plus, 
  Settings, 
  Trash2, 
  Target, 
  Crosshair,
  Wrench,
  Package,
  Shield,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import { CodakButton, CodakHeading, CodakInput, CodakCard, CodakBadge, CodakContainer, CodakSection } from './ui/codak-theme';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const GRID_SIZE = { width: 10, height: 8 };

const Arsenals = ({ arsenals, setArsenals, items, user, socket, currentCampaign }) => {
  const [activeArsenal, setActiveArsenal] = useState(0);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showCustomizeDialog, setShowCustomizeDialog] = useState(false);
  const [newArsenalName, setNewArsenalName] = useState('');
  const [customizeWeapon, setCustomizeWeapon] = useState(null);
  const [draggedItem, setDraggedItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const gridRef = useRef(null);

  const currentArsenal = arsenals[activeArsenal] || null;

  const weapons = items.filter(item => item.item_type === 'weapon');
  const attachments = items.filter(item => item.item_type === 'attachment');
  const equipment = items.filter(item => ['armor', 'consumable'].includes(item.item_type));

  const createArsenal = async (e) => {
    e.preventDefault();
    if (!newArsenalName.trim()) return;

    setLoading(true);
    try {
      const response = await axios.post(`${API}/arsenals?user_id=${user.id}`, {
        name: newArsenalName
      });

      setArsenals(prev => [...prev, response.data]);
      setNewArsenalName('');
      setShowCreateDialog(false);
      toast.success('ARSENAL REGISTRADO COM SUCESSO', {
        style: {
          background: 'rgba(0, 0, 0, 0.9)',
          border: '1px solid rgba(255, 97, 0, 0.3)',
          color: '#fff',
          fontFamily: 'monospace',
          textTransform: 'uppercase'
        }
      });
    } catch (error) {
      console.error('Error creating arsenal:', error);
      toast.error('FALHA NO REGISTRO DO ARSENAL', {
        style: {
          background: 'rgba(0, 0, 0, 0.9)',
          border: '1px solid rgba(255, 0, 0, 0.5)',
          color: '#ff3333',
          fontFamily: 'monospace',
          textTransform: 'uppercase'
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const updateArsenal = async (arsenalId, updates) => {
    try {
      const response = await axios.put(`${API}/arsenals/${arsenalId}`, updates);
      
      setArsenals(prev => 
        prev.map(arsenal => 
          arsenal.id === arsenalId ? response.data : arsenal
        )
      );

      // Emit real-time update
      if (socket && currentCampaign) {
        socket.emit('update_arsenal', {
          campaign_id: currentCampaign.id,
          arsenal: response.data
        });
      }
    } catch (error) {
      console.error('Error updating arsenal:', error);
      toast.error('Erro ao atualizar arsenal');
    }
  };

  const canPlaceItem = useCallback((item, x, y, existingItems = []) => {
    // Check bounds
    if (x + item.width > GRID_SIZE.width || y + item.height > GRID_SIZE.height) {
      return false;
    }

    // Check collision with existing items
    for (let dx = 0; dx < item.width; dx++) {
      for (let dy = 0; dy < item.height; dy++) {
        const checkX = x + dx;
        const checkY = y + dy;
        
        if (existingItems.some(existing => 
          existing.x <= checkX && checkX < existing.x + existing.width &&
          existing.y <= checkY && checkY < existing.y + existing.height
        )) {
          return false;
        }
      }
    }

    return true;
  }, []);

  const handleDragStart = (e, item) => {
    setDraggedItem(item);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (!draggedItem || !currentArsenal) return;

    const rect = gridRef.current.getBoundingClientRect();
    const cellWidth = rect.width / GRID_SIZE.width;
    const cellHeight = rect.height / GRID_SIZE.height;
    
    const x = Math.floor((e.clientX - rect.left) / cellWidth);
    const y = Math.floor((e.clientY - rect.top) / cellHeight);

    if (canPlaceItem(draggedItem, x, y, currentArsenal.items)) {
      const newItem = {
        item_id: draggedItem.id,
        x,
        y,
        width: draggedItem.width,
        height: draggedItem.height,
        rotation: 0
      };

      const updatedItems = [...currentArsenal.items, newItem];
      updateArsenal(currentArsenal.id, { items: updatedItems });
      toast.success(`${draggedItem.name} adicionado ao arsenal`);
    } else {
      toast.error('Não é possível colocar o item nesta posição');
    }

    setDraggedItem(null);
  };

  const removeItemFromGrid = (itemIndex) => {
    if (!currentArsenal) return;

    const updatedItems = currentArsenal.items.filter((_, index) => index !== itemIndex);
    updateArsenal(currentArsenal.id, { items: updatedItems });
    toast.success('Item removido do arsenal');
  };

  const equipWeapon = (item, slot) => {
    if (!currentArsenal) return;

    const updateField = slot === 'primary' ? 'primary_weapon_id' : 'secondary_weapon_id';
    updateArsenal(currentArsenal.id, { [updateField]: item.id });
    toast.success(`${item.name} equipado como arma ${slot === 'primary' ? 'primária' : 'secundária'}`);
  };

  const openCustomize = (weaponId) => {
    const weapon = weapons.find(w => w.id === weaponId);
    if (weapon) {
      setCustomizeWeapon(weapon);
      setShowCustomizeDialog(true);
    }
  };

  const renderGrid = () => {
    const grid = [];
    
    // Create empty grid
    for (let y = 0; y < GRID_SIZE.height; y++) {
      for (let x = 0; x < GRID_SIZE.width; x++) {
        grid.push(
          <div
            key={`${x}-${y}`}
            className="inventory-slot"
            style={{
              gridColumn: x + 1,
              gridRow: y + 1
            }}
          >
            <span className="opacity-30">{x},{y}</span>
          </div>
        );
      }
    }

    // Add items
    currentArsenal?.items.forEach((arsenalItem, index) => {
      const item = items.find(i => i.id === arsenalItem.item_id);
      if (!item) return;

      grid.push(
        <div
          key={`item-${index}`}
          className={`inventory-item ${item.weapon_type ? `weapon-${item.weapon_type}` : ''}`}
          style={{
            gridColumn: `${arsenalItem.x + 1} / span ${arsenalItem.width}`,
            gridRow: `${arsenalItem.y + 1} / span ${arsenalItem.height}`,
            zIndex: 10
          }}
          onClick={() => removeItemFromGrid(index)}
          title={`${item.name} - Clique para remover`}
        >
          <span className="text-xs font-bold truncate px-1">{item.name}</span>
        </div>
      );
    });

    return grid;
  };

  const getEquippedWeapon = (slot) => {
    if (!currentArsenal) return null;
    const weaponId = slot === 'primary' ? currentArsenal.primary_weapon_id : currentArsenal.secondary_weapon_id;
    return weapons.find(w => w.id === weaponId);
  };

  return (
    <CodakContainer className="space-y-6 relative">
      {/* Header com estilo militar */}
      <div className="flex items-center justify-between border-b border-orange-500/30 pb-4 mb-6">
        <div className="flex items-center">
          <Target className="w-6 h-6 text-orange-500 mr-3" />
          <div>
            <CodakHeading level={1} className="mb-1">SISTEMA DE ARSENAIS</CodakHeading>
            <p className="text-gray-400 uppercase tracking-wider text-xs">CENTRO DE COMANDO // ARMAMENTO TÁTICO</p>
          </div>
        </div>
        
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <CodakButton 
              data-testid="create-arsenal-btn"
            >
              <Plus className="w-4 h-4 mr-2" />
              NOVO ARSENAL
            </CodakButton>
          </DialogTrigger>
          <DialogContent className="bg-black/95 border border-orange-500/30 shadow-lg shadow-orange-500/10">
            <DialogHeader>
              <DialogTitle className="text-white uppercase tracking-wider flex items-center">
                <Target className="w-5 h-5 text-orange-500 mr-2" />
                Registro de Novo Arsenal
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={createArsenal} className="space-y-4">
              <div>
                <label className="text-gray-300 text-sm font-medium uppercase tracking-wider">Designação do Arsenal</label>
                <CodakInput
                  data-testid="arsenal-name-input"
                  value={newArsenalName}
                  onChange={(e) => setNewArsenalName(e.target.value)}
                  placeholder="INSIRA A DESIGNAÇÃO DO ARSENAL"
                  required
                />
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

      {arsenals.length === 0 ? (
        <CodakSection className="text-center py-12">
          <Target className="w-16 h-16 text-orange-500/50 mx-auto mb-4" />
          <CodakHeading level={2} className="mb-2">NENHUM ARSENAL REGISTRADO</CodakHeading>
          <p className="text-gray-400 uppercase tracking-wider text-sm">REGISTRE UM NOVO ARSENAL PARA INICIAR CONFIGURAÇÃO</p>
        </CodakSection>
      ) : (
        <div className="space-y-6">
          {/* Arsenal Tabs */}
          <Tabs value={String(activeArsenal)} onValueChange={(value) => setActiveArsenal(Number(value))}>
            <TabsList className="bg-gray-900/80 border border-orange-500/20">
              {arsenals.map((arsenal, index) => (
                <TabsTrigger 
                  key={arsenal.id}
                  value={String(index)}
                  data-testid={`arsenal-tab-${index}`}
                  className="data-[state=active]:bg-orange-500/20 data-[state=active]:text-orange-500 uppercase tracking-wider"
                >
                  {arsenal.name}
                </TabsTrigger>
              ))}
            </TabsList>

            {arsenals.map((arsenal, index) => (
              <TabsContent key={arsenal.id} value={String(index)} className="space-y-6">
                
                {/* Weapon Slots */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Primary Weapon */}
                  <Card className="p-6 bg-gray-800 border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-white flex items-center">
                        <Target className="w-5 h-5 mr-2 text-orange-400" />
                        Arma Primária
                      </h3>
                    </div>
                    <div className="weapon-slot primary">
                      {getEquippedWeapon('primary') ? (
                        <div className="flex items-center justify-between w-full">
                          <div>
                            <p className="font-semibold text-white">{getEquippedWeapon('primary').name}</p>
                            <p className="text-sm text-gray-400">{getEquippedWeapon('primary').damage}</p>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => openCustomize(getEquippedWeapon('primary').id)}
                            data-testid="customize-primary"
                            className="bg-gray-700 hover:bg-gray-600"
                          >
                            <Settings className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <p className="text-gray-400">Arraste uma arma primária aqui</p>
                      )}
                    </div>
                  </Card>

                  {/* Secondary Weapon */}
                  <Card className="p-6 bg-gray-800 border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-white flex items-center">
                        <Crosshair className="w-5 h-5 mr-2 text-yellow-400" />
                        Arma Secundária
                      </h3>
                    </div>
                    <div className="weapon-slot secondary">
                      {getEquippedWeapon('secondary') ? (
                        <div className="flex items-center justify-between w-full">
                          <div>
                            <p className="font-semibold text-white">{getEquippedWeapon('secondary').name}</p>
                            <p className="text-sm text-gray-400">{getEquippedWeapon('secondary').damage}</p>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => openCustomize(getEquippedWeapon('secondary').id)}
                            data-testid="customize-secondary"
                            className="bg-gray-700 hover:bg-gray-600"
                          >
                            <Settings className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <p className="text-gray-400">Arraste uma arma secundária aqui</p>
                      )}
                    </div>
                  </Card>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                  {/* Inventory Grid */}
                  <div className="xl:col-span-2">
                    <Card className="p-6 bg-gray-800 border-gray-700">
                      <h3 className="text-lg font-semibold text-white mb-4">Inventário ({GRID_SIZE.width}x{GRID_SIZE.height})</h3>
                      <div 
                        ref={gridRef}
                        className="inventory-grid"
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                        data-testid="inventory-grid"
                      >
                        {renderGrid()}
                      </div>
                      <p className="text-sm text-gray-400 mt-4">
                        Arraste itens da biblioteca para o inventário. Clique em itens para removê-los.
                      </p>
                    </Card>
                  </div>

                  {/* Item Library */}
                  <div className="space-y-4">
                    <Card className="p-4 bg-gray-800 border-gray-700">
                      <h4 className="font-semibold text-white mb-3">Armas</h4>
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {weapons.map((weapon) => (
                          <div
                            key={weapon.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, weapon)}
                            data-testid={`weapon-${weapon.id}`}
                            className="p-2 bg-gray-700 rounded cursor-move hover:bg-gray-600 transition-colors"
                            onClick={() => weapon.weapon_type && equipWeapon(weapon, weapon.weapon_type)}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm font-medium text-white">{weapon.name}</p>
                                <p className="text-xs text-gray-400">{weapon.width}x{weapon.height}</p>
                              </div>
                              <Badge 
                                variant="secondary" 
                                className={weapon.weapon_type === 'primary' ? 'bg-orange-500' : 'bg-yellow-500'}
                              >
                                {weapon.weapon_type}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>

                    <Card className="p-4 bg-gray-800 border-gray-700">
                      <h4 className="font-semibold text-white mb-3">Equipamentos</h4>
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {equipment.map((item) => (
                          <div
                            key={item.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, item)}
                            data-testid={`equipment-${item.id}`}
                            className="p-2 bg-gray-700 rounded cursor-move hover:bg-gray-600 transition-colors"
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm font-medium text-white">{item.name}</p>
                                <p className="text-xs text-gray-400">{item.width}x{item.height}</p>
                              </div>
                              <Badge variant="outline">
                                {item.item_type}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>
                  </div>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      )}

      {/* Weapon Customization Dialog */}
      <Dialog open={showCustomizeDialog} onOpenChange={setShowCustomizeDialog}>
        <DialogContent className="bg-black/95 border border-orange-500/30 shadow-lg shadow-orange-500/10 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-white uppercase tracking-wider flex items-center">
              <Wrench className="w-5 h-5 text-orange-500 mr-2" />
              CUSTOMIZAÇÃO DE ARMAMENTO - {customizeWeapon?.name}
            </DialogTitle>
          </DialogHeader>
          
          {customizeWeapon && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold text-white uppercase tracking-wider mb-2">ESTATÍSTICAS BASE</h4>
                  <div className="space-y-2 bg-gray-900/60 border border-orange-500/20 p-3 rounded">
                    <div className="flex justify-between">
                      <span className="text-gray-400 uppercase">DANO:</span>
                      <span className="text-orange-500">{customizeWeapon.damage}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400 uppercase">ALCANCE:</span>
                      <span className="text-orange-500">{customizeWeapon.range}m</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400 uppercase">PRECISÃO:</span>
                      <span className="text-orange-500">{customizeWeapon.stats?.accuracy || 0}%</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold text-white uppercase tracking-wider mb-2">ACESSÓRIOS</h4>
                  <div className="space-y-2 max-h-40 overflow-y-auto bg-gray-900/60 border border-orange-500/20 p-3 rounded">
                    {attachments.map((attachment) => (
                      <div
                        key={attachment.id}
                        className="p-2 bg-gray-900/80 border border-gray-800 rounded cursor-pointer hover:border-orange-500/30 transition-colors"
                      >
                        <p className="text-sm font-medium text-white uppercase tracking-wider">{attachment.name}</p>
                        <p className="text-xs text-gray-400">{attachment.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t border-orange-500/20">
                <CodakButton 
                  variant="outline"
                  onClick={() => setShowCustomizeDialog(false)}
                >
                  CANCELAR
                </CodakButton>
                <CodakButton>
                  SALVAR CONFIGURAÇÃO
                </CodakButton>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </CodakContainer>
  );
};

export default Arsenals;