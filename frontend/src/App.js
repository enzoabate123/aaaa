import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import io from 'socket.io-client';
import axios from 'axios';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner';

// Import components
import Sidebar from './components/Sidebar';
import Campaigns from './components/Campaigns';
import Arsenals from './components/Arsenals';
import Characters from './components/Characters';
import Vehicles from './components/Vehicles';
import Compendium from './components/Compendium';
import AuthDialog from './components/AuthDialog';

import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [socket, setSocket] = useState(null);
  const [user, setUser] = useState(null);
  const [currentCampaign, setCurrentCampaign] = useState(null);
  const [showAuth, setShowAuth] = useState(true);
  const [activeSection, setActiveSection] = useState('campaigns');
  const [campaigns, setCampaigns] = useState([]);
  const [characters, setCharacters] = useState([]);
  const [arsenals, setArsenals] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [items, setItems] = useState([]);

  // Initialize socket connection
  useEffect(() => {
    if (user && !socket) {
      const newSocket = io(BACKEND_URL);
      
      newSocket.on('connect', () => {
        console.log('Connected to server');
        toast.success('Connected to server');
      });

      newSocket.on('disconnect', () => {
        console.log('Disconnected from server');
        toast.error('Disconnected from server');
      });

      newSocket.on('user_joined', (data) => {
        toast.info(`${data.user_id} joined the campaign`);
      });

      newSocket.on('character_updated', (data) => {
        setCharacters(prev => 
          prev.map(char => 
            char.id === data.character.id ? data.character : char
          )
        );
        toast.info('Character updated');
      });

      newSocket.on('arsenal_updated', (data) => {
        setArsenals(prev => 
          prev.map(arsenal => 
            arsenal.id === data.arsenal.id ? data.arsenal : arsenal
          )
        );
        toast.info('Arsenal updated');
      });

      setSocket(newSocket);

      return () => newSocket.close();
    }
  }, [user, BACKEND_URL]);

  // Join campaign room when current campaign changes
  useEffect(() => {
    if (socket && currentCampaign && user) {
      socket.emit('join_campaign', {
        campaign_id: currentCampaign.id,
        user_id: user.id
      });
    }
  }, [socket, currentCampaign, user]);

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      if (!user) return;

      try {
        // Load campaigns
        const campaignsRes = await axios.get(`${API}/campaigns`);
        setCampaigns(campaignsRes.data);

        // Load user's characters
        const charactersRes = await axios.get(`${API}/characters/user/${user.id}`);
        setCharacters(charactersRes.data);

        // Load user's arsenals
        const arsenalsRes = await axios.get(`${API}/arsenals/user/${user.id}`);
        setArsenals(arsenalsRes.data);

        // Load user's vehicles
        const vehiclesRes = await axios.get(`${API}/vehicles/user/${user.id}`);
        setVehicles(vehiclesRes.data);

        // Load items
        const itemsRes = await axios.get(`${API}/items`);
        setItems(itemsRes.data);

      } catch (error) {
        console.error('Error loading data:', error);
        toast.error('Failed to load data');
      }
    };

    loadData();
  }, [user, API]);

  const handleLogin = async (username, role) => {
    try {
      const response = await axios.post(`${API}/users`, {
        username,
        role
      });
      
      setUser(response.data);
      setShowAuth(false);
      toast.success(`Welcome, ${username}!`);
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Failed to login');
    }
  };

  const initializeSampleData = async () => {
    try {
      await axios.post(`${API}/init-sample-data`);
      toast.success('Sample data loaded!');
      
      // Reload items
      const itemsRes = await axios.get(`${API}/items`);
      setItems(itemsRes.data);
      
      // Reload campaigns  
      const campaignsRes = await axios.get(`${API}/campaigns`);
      setCampaigns(campaignsRes.data);
      
    } catch (error) {
      console.error('Error initializing sample data:', error);
      toast.error('Failed to load sample data');
    }
  };

  if (showAuth) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <AuthDialog onLogin={handleLogin} />
        <Toaster />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="App">
        <div className="h-screen w-screen app-background overflow-hidden">
          <div className="relative h-full w-full flex">
            <Sidebar 
              activeSection={activeSection}
              setActiveSection={setActiveSection}
              user={user}
              currentCampaign={currentCampaign}
            />
            <div className="absolute top-0 left-0 w-full h-full z-30 pointer-events-none">
              {/* Overlay para efeito de monitor */}
              <div className="scanlines"></div>
            </div>
            <div className="absolute top-0 right-0 w-1/4 h-full z-40 pointer-events-auto">
              <div className="bg-gray-900 bg-opacity-80 h-full p-6 overflow-auto border-l border-gray-700">
                {activeSection === 'campaigns' && (
                  <Campaigns
                    campaigns={campaigns}
                    setCampaigns={setCampaigns}
                    user={user}
                    currentCampaign={currentCampaign}
                    setCurrentCampaign={setCurrentCampaign}
                    initializeSampleData={initializeSampleData}
                  />
                )}
                
                {activeSection === 'arsenals' && (
                  <Arsenals
                    arsenals={arsenals}
                    setArsenals={setArsenals}
                    items={items}
                    user={user}
                    socket={socket}
                    currentCampaign={currentCampaign}
                  />
                )}
                
                {activeSection === 'characters' && (
                  <Characters
                    characters={characters}
                    setCharacters={setCharacters}
                    user={user}
                    socket={socket}
                    currentCampaign={currentCampaign}
                    arsenals={arsenals}
                  />
                )}
                
                {activeSection === 'vehicles' && (
                  <Vehicles
                    vehicles={vehicles}
                    setVehicles={setVehicles}
                    user={user}
                  />
                )}
                
                {activeSection === 'compendium' && (
                  <Compendium
                    items={items}
                    setItems={setItems}
                    user={user}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
        <Toaster />
      </div>
    </BrowserRouter>
  );
}

export default App;