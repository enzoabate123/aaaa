import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { 
  Plus, 
  User, 
  Heart, 
  Shield, 
  Zap, 
  Brain,
  Eye,
  Users,
  Target,
  FileText,
  Dna,
  Search,
  Edit,
  Trash2
} from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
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

const Characters = ({ characters, setCharacters, user, socket, currentCampaign, arsenals }) => {
  const [selectedCharacter, setSelectedCharacter] = useState(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newCharacter, setNewCharacter] = useState({
    name: '',
    race: '',
    character_class: '',
    campaign_id: currentCampaign?.id || ''
  });
  const [loading, setLoading] = useState(false);

  const races = [
    'Humano', 'Androide', 'Mutante', 'Cyborg', 'Nephilim', 'Aberração'
  ];

  const classes = [
    'Soldado', 'Especialista', 'Ocultista', 'Combatente', 'Sobrevivente', 'Lider'
  ];

  const userCharacters = characters.filter(c => c.user_id === user?.id);
  const activeCharacter = selectedCharacter || userCharacters[0];

  const createCharacter = async (e) => {
    e.preventDefault();
    if (!newCharacter.name.trim() || !newCharacter.race || !newCharacter.character_class) return;

    if (!currentCampaign) {
      toast.error('ERRO: Selecione uma operação primeiro');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/characters?user_id=${user.id}`, {
        ...newCharacter,
        campaign_id: currentCampaign.id
      });

      setCharacters(prev => [...prev, response.data]);
      setNewCharacter({ name: '', race: '', character_class: '', campaign_id: currentCampaign.id });
      setShowCreateDialog(false);
      toast.success('AGENTE REGISTRADO COM SUCESSO - DADOS SINCRONIZADOS', {
        style: {
          background: 'rgba(0, 0, 0, 0.9)',
          border: '1px solid rgba(255, 97, 0, 0.3)',
          color: '#fff',
          fontFamily: 'monospace',
          textTransform: 'uppercase'
        }
      });
    } catch (error) {
      console.error('Error creating character:', error);
      toast.error('FALHA NO REGISTRO DO AGENTE - ERRO DE SINCRONIZAÇÃO', {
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

  const updateCharacterAttribute = async (characterId, attribute, value) => {
    try {
      const updates = { [`attributes.${attribute}`]: value };
      await axios.put(`${API}/characters/${characterId}`, updates);

      setCharacters(prev => 
        prev.map(char => 
          char.id === characterId 
            ? { ...char, attributes: { ...char.attributes, [attribute]: value } }
            : char
        )
      );

      // Emit real-time update
      if (socket && currentCampaign) {
        const updatedCharacter = characters.find(c => c.id === characterId);
        if (updatedCharacter) {
          socket.emit('update_character', {
            campaign_id: currentCampaign.id,
            character: { ...updatedCharacter, attributes: { ...updatedCharacter.attributes, [attribute]: value } }
          });
        }
      }

      toast.success('Atributo atualizado');
    } catch (error) {
      console.error('Error updating character:', error);
      toast.error('Erro ao atualizar personagem');
    }
  };

  const updateCharacterHP = async (characterId, hp) => {
    try {
      await axios.put(`${API}/characters/${characterId}`, { hp });

      setCharacters(prev => 
        prev.map(char => 
          char.id === characterId ? { ...char, hp } : char
        )
      );

      // Emit real-time update
      if (socket && currentCampaign) {
        const updatedCharacter = characters.find(c => c.id === characterId);
        if (updatedCharacter) {
          socket.emit('update_character', {
            campaign_id: currentCampaign.id,
            character: { ...updatedCharacter, hp }
          });
        }
      }

      toast.success('HP atualizado');
    } catch (error) {
      console.error('Error updating character HP:', error);
      toast.error('Erro ao atualizar HP');
    }
  };

  const AttributeCard = ({ label, value, attribute, character, icon: Icon }) => (
    <Card className="p-4 bg-gray-800 border-gray-700 hover:border-orange-500 transition-colors">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <Icon className="w-4 h-4 text-orange-400" />
          <span className="text-sm font-medium text-gray-300">{label}</span>
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <span className="text-2xl font-bold text-white">{value}</span>
        <div className="flex space-x-1">
          <Button
            size="sm"
            variant="outline"
            onClick={() => updateCharacterAttribute(character.id, attribute, Math.max(1, value - 1))}
            className="w-6 h-6 p-0 border-gray-600 hover:border-red-500 hover:text-red-400"
          >
            -
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => updateCharacterAttribute(character.id, attribute, Math.min(20, value + 1))}
            className="w-6 h-6 p-0 border-gray-600 hover:border-green-500 hover:text-green-400"
          >
            +
          </Button>
        </div>
      </div>
    </Card>
  );

  const getEquippedWeapons = (character) => {
    const userArsenal = arsenals.find(a => a.user_id === user?.id);
    if (!userArsenal) return { primary: null, secondary: null };

    return {
      primary: userArsenal.primary_weapon_id,
      secondary: userArsenal.secondary_weapon_id
    };
  };

  const calculateModifier = (score) => Math.floor((score - 10) / 2);

  return (
    <CodakContainer className="space-y-6 relative">
      {/* Header com estilo militar */}
      <div className="flex items-center justify-between border-b border-orange-500/30 pb-4 mb-6">
        <div className="flex items-center">
          <User className="w-6 h-6 text-orange-500 mr-3" />
          <div>
            <CodakHeading level={1} className="mb-1">REGISTRO DE AGENTES</CodakHeading>
            <p className="text-gray-400 uppercase tracking-wider text-xs">CENTRO DE COMANDO // SISTEMA CODAK</p>
          </div>
        </div>
        
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <CodakButton 
              data-testid="create-character-btn"
              disabled={!currentCampaign}
            >
              <FileText className="w-4 h-4 mr-2" />
              REGISTRAR NOVO AGENTE
            </CodakButton>
          </DialogTrigger>
          <DialogContent className="bg-black/95 border border-orange-500/30 shadow-lg shadow-orange-500/10">
            <DialogHeader>
              <DialogTitle className="text-white uppercase tracking-wider flex items-center">
                <FileText className="w-5 h-5 text-orange-500 mr-2" />
                Registro de Novo Agente
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={createCharacter} className="space-y-4">
              <div>
                <label className="text-gray-300 text-sm font-medium uppercase tracking-wider">Código do Agente</label>
                <CodakInput
                  data-testid="character-name-input"
                  value={newCharacter.name}
                  onChange={(e) => setNewCharacter(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Insira o código do agente"
                  required
                />
              </div>
              
              <div>
                <label className="text-gray-300 text-sm font-medium uppercase tracking-wider">Classificação Genética</label>
                <Select 
                  value={newCharacter.race} 
                  onValueChange={(value) => setNewCharacter(prev => ({ ...prev, race: value }))}
                >
                  <SelectTrigger className="bg-gray-900/80 border border-gray-700 text-white focus:ring-1 focus:ring-orange-500/50 focus:border-orange-500/50">
                    <SelectValue placeholder="SELECIONE A CLASSIFICAÇÃO" />
                  </SelectTrigger>
                  <SelectContent className="bg-black/95 border border-orange-500/30 text-white">
                    {races.map(race => (
                      <SelectItem key={race} value={race} className="hover:bg-orange-500/10">{race.toUpperCase()}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-gray-300 text-sm font-medium uppercase tracking-wider">Especialização</label>
                <Select 
                  value={newCharacter.character_class} 
                  onValueChange={(value) => setNewCharacter(prev => ({ ...prev, character_class: value }))}
                >
                  <SelectTrigger className="bg-gray-900/80 border border-gray-700 text-white focus:ring-1 focus:ring-orange-500/50 focus:border-orange-500/50">
                    <SelectValue placeholder="SELECIONE A ESPECIALIZAÇÃO" />
                  </SelectTrigger>
                  <SelectContent className="bg-black/95 border border-orange-500/30 text-white">
                    {classes.map(cls => (
                      <SelectItem key={cls} value={cls} className="hover:bg-orange-500/10">{cls.toUpperCase()}</SelectItem>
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

      {!currentCampaign ? (
        <div className="text-center py-12">
          <Users className="w-16 h-16 text-orange-500/50 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2 uppercase tracking-wider">SELECIONE UMA OPERAÇÃO</h3>
          <p className="text-gray-400 uppercase tracking-wider text-sm">ENTRE EM UMA OPERAÇÃO PARA GERENCIAR AGENTES</p>
        </div>
      ) : userCharacters.length === 0 ? (
        <div className="text-center py-12">
          <User className="w-16 h-16 text-orange-500/50 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2 uppercase tracking-wider">NENHUM AGENTE REGISTRADO</h3>
          <p className="text-gray-400 mb-6 uppercase tracking-wider text-sm">REGISTRE SEU PRIMEIRO AGENTE PARA INICIAR OPERAÇÃO</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Character Selector */}
          {userCharacters.length > 1 && (
            <Card className="p-4 bg-gray-800 border-gray-700">
              <div className="flex items-center space-x-4">
                <span className="text-white font-medium">Personagem:</span>
                <div className="flex space-x-2">
                  {userCharacters.map((character) => (
                    <Button
                      key={character.id}
                      onClick={() => setSelectedCharacter(character)}
                      data-testid={`select-character-${character.id}`}
                      variant={selectedCharacter?.id === character.id ? "default" : "outline"}
                      className={selectedCharacter?.id === character.id ? 
                        "bg-orange-500 hover:bg-orange-600" : 
                        "border-gray-600 text-gray-300"
                      }
                    >
                      {character.name}
                    </Button>
                  ))}
                </div>
              </div>
            </Card>
          )}

          {activeCharacter && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {/* Character Info */}
              <div className="xl:col-span-2 space-y-6">
                {/* Basic Info */}
                <Card className="p-6 bg-gray-800 border-gray-700">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-white">{activeCharacter.name}</h2>
                      <div className="flex items-center space-x-4 mt-2">
                        <Badge className="bg-blue-600">{activeCharacter.race}</Badge>
                        <Badge className="bg-green-600">{activeCharacter.character_class}</Badge>
                        <Badge variant="outline">Nível {activeCharacter.level}</Badge>
                      </div>
                    </div>
                  </div>

                  {/* HP Bar */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white font-medium flex items-center">
                        <Heart className="w-4 h-4 mr-2 text-red-400" />
                        Pontos de Vida
                      </span>
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateCharacterHP(activeCharacter.id, Math.max(0, activeCharacter.hp - 10))}
                          className="border-red-600 text-red-400 hover:bg-red-600 hover:text-white"
                        >
                          -10
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateCharacterHP(activeCharacter.id, activeCharacter.hp + 10)}
                          className="border-green-600 text-green-400 hover:bg-green-600 hover:text-white"
                        >
                          +10
                        </Button>
                      </div>
                    </div>
                    <div className="hp-bar">
                      <div 
                        className="hp-fill"
                        style={{ width: `${Math.min(100, (activeCharacter.hp / 100) * 100)}%` }}
                      />
                      <div className="hp-text">
                        {activeCharacter.hp} / 100
                      </div>
                    </div>
                  </div>

                  {/* Main Attributes */}
                  <div className="grid grid-cols-3 gap-4">
                    <AttributeCard
                      label="FORÇA" 
                      value={activeCharacter.attributes.strength}
                      attribute="strength"
                      character={activeCharacter}
                      icon={Zap}
                    />
                    <AttributeCard
                      label="DESTREZA" 
                      value={activeCharacter.attributes.dexterity}
                      attribute="dexterity"
                      character={activeCharacter}
                      icon={Target}
                    />
                    <AttributeCard
                      label="CONSTITUIÇÃO" 
                      value={activeCharacter.attributes.constitution}
                      attribute="constitution"
                      character={activeCharacter}
                      icon={Shield}
                    />
                    <AttributeCard
                      label="INTELIGÊNCIA" 
                      value={activeCharacter.attributes.intelligence}
                      attribute="intelligence"
                      character={activeCharacter}
                      icon={Brain}
                    />
                    <AttributeCard
                      label="SABEDORIA" 
                      value={activeCharacter.attributes.wisdom}
                      attribute="wisdom"
                      character={activeCharacter}
                      icon={Eye}
                    />
                    <AttributeCard
                      label="CARISMA" 
                      value={activeCharacter.attributes.charisma}
                      attribute="charisma"
                      character={activeCharacter}
                      icon={Users}
                    />
                  </div>
                </Card>

                {/* Secondary Attributes */}
                <Card className="p-6 bg-gray-800 border-gray-700">
                  <h3 className="text-lg font-semibold text-white mb-4">Atributos Secundários</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-orange-400">{activeCharacter.initiative}</p>
                      <p className="text-sm text-gray-400">Iniciativa</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-blue-400">{activeCharacter.armor}</p>
                      <p className="text-sm text-gray-400">Armadura</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-400">{activeCharacter.speed}</p>
                      <p className="text-sm text-gray-400">Velocidade</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-purple-400">+{activeCharacter.proficiency}</p>
                      <p className="text-sm text-gray-400">Proficiência</p>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Equipment & Features */}
              <div className="space-y-6">
                {/* Sanity */}
                <Card className="p-6 bg-gray-800 border-gray-700">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <Brain className="w-5 h-5 mr-2 text-purple-400" />
                    Sanidade
                  </h3>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-purple-400">{activeCharacter.attributes.sanity}</p>
                    <div className="flex justify-center space-x-2 mt-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateCharacterAttribute(activeCharacter.id, 'sanity', Math.max(0, activeCharacter.attributes.sanity - 5))}
                        className="border-red-600 text-red-400 hover:bg-red-600 hover:text-white"
                      >
                        -5
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateCharacterAttribute(activeCharacter.id, 'sanity', Math.min(100, activeCharacter.attributes.sanity + 5))}
                        className="border-green-600 text-green-400 hover:bg-green-600 hover:text-white"
                      >
                        +5
                      </Button>
                    </div>
                  </div>
                </Card>

                {/* Equipped Weapons */}
                <Card className="p-6 bg-gray-800 border-gray-700">
                  <h3 className="text-lg font-semibold text-white mb-4">Armas Equipadas</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Primária:</span>
                      <span className="text-white">
                        {getEquippedWeapons(activeCharacter).primary || 'Nenhuma'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Secundária:</span>
                      <span className="text-white">
                        {getEquippedWeapons(activeCharacter).secondary || 'Nenhuma'}
                      </span>
                    </div>
                  </div>
                </Card>

                {/* Features & Traits */}
                <Card className="p-6 bg-gray-800 border-gray-700">
                  <h3 className="text-lg font-semibold text-white mb-4">Características</h3>
                  {activeCharacter.features.length === 0 ? (
                    <p className="text-gray-400 text-sm">Nenhuma característica especial</p>
                  ) : (
                    <div className="space-y-2">
                      {activeCharacter.features.map((feature, index) => (
                        <Badge key={index} variant="outline" className="mr-2">
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  )}
                </Card>
              </div>
            </div>
          )}
        </div>
      )}
    </CodakContainer>
  );
};

export default Characters;