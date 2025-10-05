import React from 'react';
import { 
  Users, 
  Shield, 
  User, 
  Car, 
  BookOpen, 
  Crown,
  Gamepad2,
  Wifi,
  WifiOff,
  LogOut
} from 'lucide-react';
import { CodakButton, CodakHeading, CodakCard, CodakBadge, Scanlines, HolographicGlobe } from './ui/codak-theme';

const Sidebar = ({ activeSection, setActiveSection, user, currentCampaign }) => {
  const menuItems = [
    { id: 'campaigns', label: 'CAMPAIGN', icon: Users },
    { id: 'arsenals', label: 'ARSENALS', icon: Shield },
    { id: 'characters', label: 'CHARACTERS', icon: User },
    { id: 'vehicles', label: 'VEHICLES', icon: Car },
    { id: 'compendium', label: 'COMPENDIUM', icon: BookOpen },
  ];

  // Função para criar o efeito de scanline
  const Scanlines = () => (
    <div className="scanlines absolute inset-0 pointer-events-none z-10"></div>
  );

  // Função para criar o globo holográfico
  const HolographicGlobe = () => (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
      <div className="holographic-globe w-[500px] h-[500px] opacity-20"></div>
    </div>
  );

  // Informações do usuário e campanha atual
  const UserInfo = () => (
    <div className="absolute top-4 left-4 z-20">
      <div className="flex items-center space-x-3">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
          user?.role === 'mestre' ? 'bg-orange-500' : 'bg-blue-500'
        }`}>
          {user?.role === 'mestre' ? (
            <Crown className="w-4 h-4 text-white" />
          ) : (
            <User className="w-4 h-4 text-white" />
          )}
        </div>
        <div>
          <p className="text-sm font-medium text-white">{user?.username}</p>
          <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
        </div>
      </div>
      
      {currentCampaign && (
        <div className="mt-3 p-2 bg-gray-900 bg-opacity-70 rounded-lg border border-gray-700">
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <Wifi className="w-3 h-3 text-green-400" />
            </div>
            <p className="text-xs text-gray-300">{currentCampaign.name}</p>
          </div>
        </div>
      )}
    </div>
  );

  // Rodapé com informações do sistema
  const Footer = () => (
    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-20">
      <div className="text-center">
        <p className="text-xs text-gray-500">CODAK RPG SYSTEM</p>
        <p className="text-xs text-gray-600">v1.0.0</p>
      </div>
    </div>
  );

  // Painel de controle simulado
  const ControlPanel = () => (
    <div className="absolute bottom-4 left-4 z-20">
      <div className="flex space-x-2">
        {['F1', 'F2', 'F3', 'F4'].map(key => (
          <div key={key} className="w-8 h-8 bg-gray-800 border border-gray-700 rounded flex items-center justify-center">
            <span className="text-xs text-gray-400">{key}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="relative w-full h-full bg-gray-900 overflow-hidden flex flex-col items-center justify-center">
      {/* Efeitos visuais */}
      <Scanlines />
      <HolographicGlobe className="absolute inset-0 flex items-center justify-center w-[500px] h-[500px] opacity-20 z-0" />
      
      {/* Overlay escuro para melhorar contraste */}
      <div className="absolute inset-0 bg-black bg-opacity-50 z-0"></div>
      
      {/* Cabeçalho */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-20">
        <CodakHeading level={1} className="text-orange-500">MAIN MENU</CodakHeading>
      </div>
      
      {/* Informações do usuário */}
      <UserInfo />
      
      {/* Navegação central */}
      <nav className="relative z-20 flex flex-col items-center justify-center">
        <div className="space-y-6">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <CodakButton
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                data-testid={`nav-${item.id}`}
                variant={isActive ? "default" : "ghost"}
                className={`flex flex-col items-center justify-center transition-all duration-300 ${isActive ? 'scale-125 text-shadow-glow' : ''}`}
              >
                <Icon className={`w-6 h-6 mb-1 ${isActive ? 'glow-orange' : ''}`} />
                <span className={`font-medium tracking-wider ${isActive ? 'text-xl' : 'text-base'}`}>{item.label}</span>
                {isActive && (
                  <div className="mt-1 h-0.5 w-full bg-orange-500 glow-orange"></div>
                )}
              </CodakButton>
            );
          })}
          <CodakButton
            variant="ghost"
            className="flex flex-col items-center justify-center mt-8"
          >
            <LogOut className="w-5 h-5 mb-1" />
            <span className="font-medium tracking-wider text-sm">QUIT</span>
          </CodakButton>
        </div>
      </nav>
      
      {/* Painel de controle */}
      <ControlPanel />
      
      {/* Rodapé */}
      <Footer />
      
      {/* Estilo CSS para os efeitos visuais */}
      <style jsx>{`
        .scanlines::before {
          content: '';
          position: absolute;
          width: 100%;
          height: 100%;
          top: 0;
          left: 0;
          background: repeating-linear-gradient(
            to bottom,
            transparent 0%,
            rgba(255, 255, 255, 0.03) 0.5%,
            transparent 1%
          );
          animation: scanlines 0.5s linear infinite;
        }
        
        @keyframes scanlines {
          0% { transform: translateY(0); }
          100% { transform: translateY(3px); }
        }
        
        .holographic-globe {
          background: radial-gradient(circle, rgba(0,212,255,0.1) 0%, rgba(0,212,255,0) 70%);
          border: 1px solid rgba(0, 212, 255, 0.1);
          border-radius: 50%;
          box-shadow: 0 0 30px rgba(0, 212, 255, 0.2);
        }
        
        .holographic-globe::before {
          content: '';
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: linear-gradient(
            to bottom,
            rgba(0, 212, 255, 0.1) 0%,
            transparent 50%,
            rgba(0, 212, 255, 0.1) 100%
          );
          animation: rotate 20s linear infinite;
        }
        
        @keyframes rotate {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .text-shadow-glow {
          text-shadow: 0 0 10px rgba(249, 115, 22, 0.7);
        }
        
        .glow-orange {
          filter: drop-shadow(0 0 5px rgba(249, 115, 22, 0.7));
        }
      `}</style>
    </div>
  );
};

export default Sidebar;