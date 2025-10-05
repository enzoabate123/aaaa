import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  CodakButton as Button,
  CodakInput as Input,
  CodakCard as Card,
  CodakBadge as Badge,
  CodakHeading,
  CodakContainer,
  CodakSection
} from './ui/codak-theme';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  BookOpen, 
  Sword,
  Shield,
  Package,
  Settings,
  Zap,
  FileText,
  Database
} from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Compendium = ({ items, setItems, user }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [newItem, setNewItem] = useState({
    name: '',
    item_type: 'weapon',
    weapon_type: '',
    width: 1,
    height: 1,
    damage: '',
    range: '',
    description: '',
    stats: {}
  });
  const [loading, setLoading] = useState(false);

  const isMaster = user?.role === 'mestre';

  const itemTypes = [
    { value: 'weapon', label: 'Arma', icon: Sword },
    { value: 'armor', label: 'Armadura', icon: Shield },
    { value: 'consumable', label: 'Consumível', icon: Package },
    { value: 'attachment', label: 'Attachment', icon: Settings }
  ];

  const weaponTypes = [
    { value: 'primary', label: 'Primária' },
    { value: 'secondary', label: 'Secundária' }
  ];

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.item_type === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const resetForm = () => {
    setNewItem({
      name: '',
      item_type: 'weapon',
      weapon_type: '',
      width: 1,
      height: 1,
      damage: '',
      range: '',
      description: '',
      stats: {}
    });
    setEditingItem(null);
  };

  const handleCreateOrUpdate = async (e) => {
    e.preventDefault();
    if (!newItem.name.trim()) return;

    setLoading(true);
    try {
      let response;
      
      if (editingItem) {
        // Update existing item
        response = await axios.put(`${API}/items/${editingItem.id}`, newItem);
        setItems(prev => 
          prev.map(item => 
            item.id === editingItem.id ? response.data : item
          )
        );
        toast.success(
        <div className="text-orange-500 uppercase tracking-wider font-bold">[COMPÊNDIO] ITEM ATUALIZADO</div>,
        {
          description: "Dados do item foram sincronizados com sucesso.",
          style: {
            background: "#1a1a1a",
            color: "#FF4500",
            border: "1px solid #FF4500",
            fontFamily: "'Orbitron', sans-serif",
            textTransform: "uppercase",
          },
        }
      );
    } else {
      // Create new item
      const itemData = {
        ...newItem,
        id: `item_${Date.now()}`
      };
      response = await axios.post(`${API}/items`, itemData);
      setItems(prev => [...prev, response.data]);
      toast.success(
        <div className="text-orange-500 uppercase tracking-wider font-bold">[COMPÊNDIO] ITEM CRIADO</div>,
        {
          description: "Novo item adicionado ao compêndio.",
          style: {
            background: "#1a1a1a",
            color: "#FF4500",
            border: "1px solid #FF4500",
            fontFamily: "'Orbitron', sans-serif",
            textTransform: "uppercase",
          },
        }
      );
    }

    resetForm();
    setShowCreateDialog(false);
  } catch (error) {
    console.error('Error saving item:', error);
    toast.error(
      <div className="text-red-500 uppercase tracking-wider font-bold">[ERRO] FALHA NA OPERAÇÃO</div>,
      {
        description: "Não foi possível salvar o item. Verifique a conexão.",
        style: {
          background: "#1a1a1a",
          color: "#EF4444",
          border: "1px solid #EF4444",
          fontFamily: "'Orbitron', sans-serif",
          textTransform: "uppercase",
        },
      }
    );
  } finally {
    setLoading(false);
  }
};

  const handleEdit = (item) => {
    setEditingItem(item);
    setNewItem({
      name: item.name,
      item_type: item.item_type,
      weapon_type: item.weapon_type || '',
      width: item.width,
      height: item.height,
      damage: item.damage || '',
      range: item.range?.toString() || '',
      description: item.description || '',
      stats: item.stats || {}
    });
    setShowCreateDialog(true);
  };

  const handleDelete = async (itemId) => {
    if (!window.confirm('Tem certeza que deseja deletar este item?')) return;

    try {
      await axios.delete(`${API}/items/${itemId}`);
      setItems(prev => prev.filter(item => item.id !== itemId));
      toast.success(
        <div className="text-orange-500 uppercase tracking-wider font-bold">[COMPÊNDIO] ITEM DELETADO</div>,
        {
          description: "Item removido do compêndio com sucesso.",
          style: {
            background: "#1a1a1a",
            color: "#FF4500",
            border: "1px solid #FF4500",
            fontFamily: "'Orbitron', sans-serif",
            textTransform: "uppercase",
          },
        }
      );
    } catch (error) {
      console.error('Error deleting item:', error);
      toast.error(
        <div className="text-red-500 uppercase tracking-wider font-bold">[ERRO] FALHA NA OPERAÇÃO</div>,
        {
          description: "Não foi possível deletar o item. Verifique a conexão.",
          style: {
            background: "#1a1a1a",
            color: "#EF4444",
            border: "1px solid #EF4444",
            fontFamily: "'Orbitron', sans-serif",
            textTransform: "uppercase",
          },
        }
      );
    }
  };

  const getItemIcon = (itemType) => {
    const type = itemTypes.find(t => t.value === itemType);
    return type ? type.icon : BookOpen;
  };

  return (
    <CodakContainer>
      <CodakSection>
        <div className="flex items-center justify-between">
          <div>
            <CodakHeading level={1} className="text-orange-500">COMPÊNDIO</CodakHeading>
            <p className="text-gray-400 uppercase tracking-wider text-sm mt-1">
              {isMaster 
                ? 'BIBLIOTECA DE ITENS DO JOGO - CRIE, EDITE E DELETE ATIVOS'
                : 'BIBLIOTECA DE ITENS DO JOGO - VISUALIZE ATIVOS'
              }
            </p>
          </div>
          
          {isMaster && (
            <Dialog open={showCreateDialog} onOpenChange={(open) => {
              setShowCreateDialog(open);
              if (!open) resetForm();
            }}>
              <DialogTrigger asChild>
                <Button 
                  data-testid="create-item-btn"
                  variant="default"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  NOVO ITEM
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-gray-900 border border-orange-500/50 shadow-lg shadow-orange-500/10 max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="text-orange-500 uppercase tracking-wider">
                    {editingItem ? 'EDITAR ITEM' : 'CRIAR NOVO ITEM'}
                  </DialogTitle>
                </DialogHeader>
                
                <form onSubmit={handleCreateOrUpdate} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-gray-300 text-sm font-medium uppercase tracking-wider">Nome</label>
                      <Input
                        data-testid="item-name-input"
                        value={newItem.name}
                        onChange={(e) => setNewItem(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="NOME DO ITEM"
                        className="bg-gray-800 border-gray-700 text-white mt-1 focus:border-orange-500"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="text-gray-300 text-sm font-medium uppercase tracking-wider">Tipo</label>
                      <Select 
                        value={newItem.item_type} 
                        onValueChange={(value) => setNewItem(prev => ({ ...prev, item_type: value }))}
                      >
                        <SelectTrigger className="bg-gray-800 border-gray-700 text-white mt-1 focus:border-orange-500 uppercase tracking-wider">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-800 border-gray-700 text-white">
                          {itemTypes.map(type => (
                            <SelectItem key={type.value} value={type.value} className="uppercase tracking-wider">
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {newItem.item_type === 'weapon' && (
                    <div>
                      <label className="text-gray-300 text-sm font-medium uppercase tracking-wider">Tipo de Arma</label>
                      <Select 
                        value={newItem.weapon_type} 
                        onValueChange={(value) => setNewItem(prev => ({ ...prev, weapon_type: value }))}
                      >
                        <SelectTrigger className="bg-gray-800 border-gray-700 text-white mt-1 focus:border-orange-500 uppercase tracking-wider">
                          <SelectValue placeholder="SELECIONE O TIPO" />
                        </SelectTrigger>
                        <SelectContent className="bg-gray-800 border-gray-700 text-white">
                          {weaponTypes.map(type => (
                            <SelectItem key={type.value} value={type.value} className="uppercase tracking-wider">
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-gray-300 text-sm font-medium uppercase tracking-wider">Largura (slots)</label>
                      <Input
                        type="number"
                        min="1"
                        max="10"
                        value={newItem.width}
                        onChange={(e) => setNewItem(prev => ({ ...prev, width: parseInt(e.target.value) }))}
                        className="bg-gray-800 border-gray-700 text-white mt-1 focus:border-orange-500"
                      />
                    </div>
                    
                    <div>
                      <label className="text-gray-300 text-sm font-medium uppercase tracking-wider">Altura (slots)</label>
                      <Input
                        type="number"
                        min="1"
                        max="8"
                        value={newItem.height}
                        onChange={(e) => setNewItem(prev => ({ ...prev, height: parseInt(e.target.value) }))}
                        className="bg-gray-800 border-gray-700 text-white mt-1 focus:border-orange-500"
                      />
                    </div>
                  </div>

                  {newItem.item_type === 'weapon' && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-gray-300 text-sm font-medium uppercase tracking-wider">Dano</label>
                        <Input
                          value={newItem.damage}
                          onChange={(e) => setNewItem(prev => ({ ...prev, damage: e.target.value }))}
                          placeholder="EX: 2D6, 1D8+2"
                          className="bg-gray-800 border-gray-700 text-white mt-1 focus:border-orange-500"
                        />
                      </div>
                      
                      <div>
                        <label className="text-gray-300 text-sm font-medium uppercase tracking-wider">Alcance (metros)</label>
                        <Input
                          type="number"
                          value={newItem.range}
                          onChange={(e) => setNewItem(prev => ({ ...prev, range: e.target.value }))}
                          placeholder="EX: 150"
                          className="bg-gray-800 border-gray-700 text-white mt-1 focus:border-orange-500"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="text-gray-300 text-sm font-medium uppercase tracking-wider">Descrição</label>
                    <textarea
                      value={newItem.description}
                      onChange={(e) => setNewItem(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="DESCRIÇÃO DO ITEM"
                      className="flex h-20 w-full rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm ring-offset-background placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 mt-1 text-white"
                    />
                  </div>

                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'SALVANDO...' : editingItem ? 'SALVAR ALTERAÇÕES' : 'CRIAR ITEM'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </CodakSection>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            data-testid="search-items"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar itens..."
            className="pl-10 bg-gray-700 border-gray-600 text-white"
          />
        </div>
        
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
          <TabsList className="bg-gray-800 border-gray-700">
            <TabsTrigger value="all">Todos</TabsTrigger>
            {itemTypes.map(type => (
              <TabsTrigger key={type.value} value={type.value}>
                {type.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredItems.map((item) => {
          const ItemIcon = getItemIcon(item.item_type);
          
          return (
            <Card
              key={item.id}
              data-testid={`item-card-${item.id}`}
              className="p-4 bg-gray-800 border-gray-700 hover:border-orange-500 transition-all hover:shadow-lg"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <ItemIcon className="w-5 h-5 text-orange-400" />
                  <Badge 
                    className={`text-xs ${
                      item.item_type === 'weapon' ? 'bg-red-600' :
                      item.item_type === 'armor' ? 'bg-blue-600' :
                      item.item_type === 'consumable' ? 'bg-green-600' :
                      'bg-purple-600'
                    }`}
                  >
                    {itemTypes.find(t => t.value === item.item_type)?.label}
                  </Badge>
                </div>
                
                {isMaster && (
                  <div className="flex space-x-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEdit(item)}
                      data-testid={`edit-item-${item.id}`}
                      className="w-6 h-6 p-0 hover:bg-gray-700"
                    >
                      <Edit className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(item.id)}
                      data-testid={`delete-item-${item.id}`}
                      className="w-6 h-6 p-0 hover:bg-red-600"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                )}
              </div>

              <h3 className="text-lg font-semibold text-white mb-2">{item.name}</h3>
              
              <div className="space-y-2 text-sm">
                {item.damage && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Dano:</span>
                    <span className="text-white">{item.damage}</span>
                  </div>
                )}
                
                {item.range && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Alcance:</span>
                    <span className="text-white">{item.range}m</span>
                  </div>
                )}
                
                <div className="flex justify-between">
                  <span className="text-gray-400">Tamanho:</span>
                  <span className="text-white">{item.width}x{item.height}</span>
                </div>
                
                {item.weapon_type && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Tipo:</span>
                    <Badge variant="outline" className="text-xs">
                      {weaponTypes.find(t => t.value === item.weapon_type)?.label}
                    </Badge>
                  </div>
                )}
              </div>

              {item.description && (
                <p className="text-gray-400 text-sm mt-3 line-clamp-2">
                  {item.description}
                </p>
              )}

              {item.stats && Object.keys(item.stats).length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-700">
                  <p className="text-xs text-gray-500 mb-2">Estatísticas:</p>
                  <div className="grid grid-cols-2 gap-1 text-xs">
                    {Object.entries(item.stats).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-gray-400 capitalize">{key}:</span>
                        <span className="text-white">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">
            {searchTerm ? 'Nenhum item encontrado' : 'Compêndio vazio'}
          </h3>
          <p className="text-gray-400">
            {searchTerm 
              ? 'Tente ajustar os termos de busca' 
              : isMaster 
                ? 'Crie o primeiro item do compêndio'
                : 'Aguarde o mestre adicionar itens'
            }
          </p>
        </div>
      )}
    </CodakContainer>
  );
};

export default Compendium;