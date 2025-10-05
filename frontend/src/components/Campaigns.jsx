import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Badge } from './ui/badge';
import { Plus, Users, Crown, User, Database, Wifi, Shield, Target } from 'lucide-react';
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

const Campaigns = ({ 
  campaigns, 
  setCampaigns, 
  user, 
  currentCampaign, 
  setCurrentCampaign,
  initializeSampleData 
}) => {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newCampaign, setNewCampaign] = useState({
    name: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);

  const handleCreateCampaign = async (e) => {
    e.preventDefault();
    if (!newCampaign.name.trim()) return;

    setLoading(true);
    try {
      const response = await axios.post(`${API}/campaigns?master_id=${user.id}`, {
        name: newCampaign.name,
        description: newCampaign.description
      });

      setCampaigns(prev => [...prev, response.data]);
      setNewCampaign({ name: '', description: '' });
      setShowCreateDialog(false);
      toast.success('Campanha criada com sucesso!');
    } catch (error) {
      console.error('Error creating campaign:', error);
      toast.error('Erro ao criar campanha');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinCampaign = async (campaign) => {
    try {
      await axios.post(`${API}/campaigns/${campaign.id}/join?user_id=${user.id}`);
      
      // Update local state
      setCampaigns(prev => 
        prev.map(c => 
          c.id === campaign.id 
            ? { ...c, players: [...c.players, user.id] }
            : c
        )
      );
      
      setCurrentCampaign(campaign);
      toast.success(`Entrou na campanha: ${campaign.name}`);
    } catch (error) {
      console.error('Error joining campaign:', error);
      toast.error('Erro ao entrar na campanha');
    }
  };

  const isMaster = user?.role === 'mestre';
  const userCampaigns = campaigns.filter(c => 
    c.master_id === user?.id || c.players.includes(user?.id)
  );

  return (
    <CodakContainer className="space-y-6 relative">
      {/* Header com estilo militar */}
      <div className="flex items-center justify-between border-b border-orange-500/30 pb-4 mb-6">
        <div className="flex items-center">
          <Shield className="w-6 h-6 text-orange-500 mr-3" />
          <div>
            <CodakHeading level={1} className="mb-1">OPERAÇÕES ATIVAS</CodakHeading>
            <p className="text-gray-400 uppercase tracking-wider text-xs">CENTRO DE COMANDO // SISTEMA CODAK</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          {campaigns.length === 0 && (
            <CodakButton
              onClick={initializeSampleData}
              data-testid="load-sample-data"
              variant="outline"
            >
              <Database className="w-4 h-4 mr-2" />
              INICIALIZAR DADOS
            </CodakButton>
          )}
          
          {isMaster && (
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <CodakButton 
                  data-testid="create-campaign-btn"
                >
                  <Target className="w-4 h-4 mr-2" />
                  NOVA OPERAÇÃO
                </CodakButton>
              </DialogTrigger>
              <DialogContent className="bg-black/95 border border-orange-500/30 shadow-lg shadow-orange-500/10">
                <DialogHeader>
                  <DialogTitle className="text-white uppercase tracking-wider flex items-center">
                    <Target className="w-5 h-5 text-orange-500 mr-2" />
                    Iniciar Nova Operação
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateCampaign} className="space-y-4">
                  <div>
                    <label className="text-gray-300 text-sm font-medium uppercase tracking-wider">Código da Operação</label>
                    <CodakInput
                      data-testid="campaign-name-input"
                      value={newCampaign.name}
                      onChange={(e) => setNewCampaign(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Insira o código da operação"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-gray-300 text-sm font-medium uppercase tracking-wider">Briefing</label>
                    <CodakInput
                      data-testid="campaign-description-input"
                      value={newCampaign.description}
                      onChange={(e) => setNewCampaign(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Detalhes da operação"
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
                      data-testid="campaign-create-submit"
                      disabled={loading}
                    >
                      {loading ? 'PROCESSANDO...' : 'INICIAR OPERAÇÃO'}
                    </CodakButton>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      {/* Current Campaign */}
      {currentCampaign && (
        <CodakCard className="p-6 border-orange-500 border-2 relative overflow-hidden">
          <div className="absolute top-0 right-0 h-1 w-full bg-gradient-to-r from-transparent via-orange-500/50 to-transparent"></div>
          <div className="flex items-center space-x-3 mb-4">
            <Wifi className="w-5 h-5 text-green-400" />
            <h3 className="text-lg font-semibold text-white uppercase tracking-wider">OPERAÇÃO ATIVA</h3>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xl font-bold text-orange-400 uppercase tracking-wider">{currentCampaign.name}</h4>
              <p className="text-gray-400 mt-1 border-l-2 border-orange-500/30 pl-2">{currentCampaign.description}</p>
              <CodakBadge variant="secondary" className="mt-2">
                NÍVEL {currentCampaign.level}
              </CodakBadge>
            </div>
            <div className="text-right border-l border-orange-500/30 pl-4">
              <p className="text-sm text-gray-400 uppercase tracking-wider">AGENTES ATIVOS</p>
              <p className="text-2xl font-bold text-white">{currentCampaign.players?.length || 0}</p>
            </div>
          </div>
        </CodakCard>
      )}

      {/* Empty State */}
      {campaigns.length === 0 ? (
        <CodakCard className="p-12 flex flex-col items-center justify-center">
          <Target className="w-16 h-16 text-orange-500/50 mb-4" />
          <h3 className="text-xl font-semibold text-white uppercase tracking-wider mb-2">NENHUMA OPERAÇÃO ENCONTRADA</h3>
          <p className="text-gray-400 mb-6 uppercase text-sm tracking-wider">
            {isMaster 
              ? 'INICIE UMA NOVA OPERAÇÃO OU CARREGUE DADOS DE EXEMPLO'
              : 'AGUARDE AUTORIZAÇÃO DE COMANDO PARA ACESSO'
            }
          </p>
        </CodakCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((campaign) => {
            const isUserInCampaign = campaign.master_id === user?.id || 
                                   campaign.players.includes(user?.id);
            const isCurrentCampaign = currentCampaign?.id === campaign.id;
            
            return (
              <CodakCard
                key={campaign.id}
                data-testid={`campaign-card-${campaign.id}`}
                className={`p-6 cursor-pointer transition-all hover:shadow-lg relative overflow-hidden ${
                  isCurrentCampaign 
                    ? 'border-orange-500 border-2' 
                    : 'border-gray-700 hover:border-orange-500/50'
                }`}
                onClick={() => {
                  if (isUserInCampaign) {
                    setCurrentCampaign(campaign);
                  }
                }}
              >
                <div className="absolute top-0 right-0 h-1 w-full bg-gradient-to-r from-transparent via-orange-500/50 to-transparent"></div>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center">
                      <div className="w-2 h-2 bg-orange-500 mr-2 animate-pulse"></div>
                      <h3 className="text-lg font-semibold text-white uppercase tracking-wider mb-1">
                        {campaign.name}
                      </h3>
                    </div>
                    <p className="text-sm text-gray-400 mb-3 border-l-2 border-orange-500/30 pl-2">
                      {campaign.description || 'SEM INFORMAÇÕES'}
                    </p>
                    <CodakBadge variant="secondary" className="text-xs">
                      NÍVEL {campaign.level}
                    </CodakBadge>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-gray-700/50 pt-3">
                  <div className="flex items-center space-x-4 text-sm text-gray-400">
                    <div className="flex items-center space-x-1">
                      <Crown className="w-4 h-4 text-orange-500" />
                      <span className="uppercase tracking-wider text-xs">COMANDO</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Users className="w-4 h-4 text-orange-500" />
                      <span className="uppercase tracking-wider text-xs">{campaign.players?.length || 0} AGENTES</span>
                    </div>
                  </div>
                </div>

                {!isUserInCampaign && (
                  <div className="mt-4">
                    <CodakButton
                      onClick={(e) => {
                        e.stopPropagation();
                        handleJoinCampaign(campaign);
                      }}
                      data-testid={`join-campaign-${campaign.id}`}
                      size="sm"
                      className="w-full"
                    >
                      JUNTAR-SE À OPERAÇÃO
                    </CodakButton>
                  </div>
                )}

                {isCurrentCampaign && (
                  <div className="mt-4 flex items-center justify-center">
                    <CodakBadge className="bg-green-600/20 text-green-400 border border-green-500/30">
                      <Wifi className="w-3 h-3 mr-1" />
                      CONECTADO
                    </CodakBadge>
                  </div>
                )}
              </CodakCard>
            );
          })}
        </div>
      )}
    </CodakContainer>
  );
};

export default Campaigns;