import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { Crown, User, Gamepad2 } from 'lucide-react';

const AuthDialog = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('jogador');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    
    setLoading(true);
    try {
      await onLogin(username.trim(), role);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <Card className="p-8 bg-gray-800 border-gray-700 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-orange-500 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Gamepad2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">CODAK VTT</h1>
          <p className="text-gray-400">Entre no sistema de RPG virtual</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="username" className="text-gray-300 mb-2 block">
              Nome do Usuário
            </Label>
            <Input
              id="username"
              data-testid="username-input"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Digite seu nome"
              className="bg-gray-700 border-gray-600 text-white placeholder-gray-400"
              required
            />
          </div>

          <div>
            <Label className="text-gray-300 mb-3 block">Função</Label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setRole('jogador')}
                data-testid="role-jogador"
                className={`p-4 rounded-lg border-2 transition-all ${
                  role === 'jogador'
                    ? 'border-blue-500 bg-blue-500/20 text-blue-400'
                    : 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                }`}
              >
                <User className="w-6 h-6 mx-auto mb-2" />
                <span className="text-sm font-medium">Jogador</span>
              </button>

              <button
                type="button"
                onClick={() => setRole('mestre')}
                data-testid="role-mestre"
                className={`p-4 rounded-lg border-2 transition-all ${
                  role === 'mestre'
                    ? 'border-orange-500 bg-orange-500/20 text-orange-400'
                    : 'border-gray-600 bg-gray-700 text-gray-300 hover:border-gray-500'
                }`}
              >
                <Crown className="w-6 h-6 mx-auto mb-2" />
                <span className="text-sm font-medium">Mestre</span>
              </button>
            </div>
          </div>

          <Button
            type="submit"
            data-testid="login-submit"
            disabled={loading || !username.trim()}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-medium py-3"
          >
            {loading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Entrando...</span>
              </div>
            ) : (
              'Entrar no Sistema'
            )}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-gray-700">
          <p className="text-xs text-gray-500 text-center">
            Sistema baseado em sessão - não é necessário criar conta
          </p>
        </div>
      </Card>
    </div>
  );
};

export default AuthDialog;