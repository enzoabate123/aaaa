from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import socketio
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create Socket.IO server
sio = socketio.AsyncServer(async_mode='asgi', cors_allowed_origins="*")

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Auth scheme
security = HTTPBearer()

# Enums
class UserRole(str, Enum):
    MESTRE = "mestre"
    JOGADOR = "jogador"

class ItemType(str, Enum):
    WEAPON = "weapon"
    ARMOR = "armor"
    CONSUMABLE = "consumable"
    ATTACHMENT = "attachment"

class WeaponType(str, Enum):
    PRIMARY = "primary"
    SECONDARY = "secondary"

# Data Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    role: UserRole
    session_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    username: str
    role: UserRole = UserRole.JOGADOR

class Campaign(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    level: int = 1
    description: Optional[str] = None
    master_id: str
    players: List[str] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CampaignCreate(BaseModel):
    name: str
    description: Optional[str] = None

class Attribute(BaseModel):
    strength: int = 10
    dexterity: int = 10
    constitution: int = 10
    intelligence: int = 10
    wisdom: int = 10
    charisma: int = 10
    sanity: int = 100

class Character(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    campaign_id: str
    name: str
    race: str
    character_class: str
    level: int = 1
    attributes: Attribute
    hp: int = 100
    hp_temp: int = 0
    initiative: int = 0
    armor: int = 0
    speed: int = 30
    proficiency: int = 2
    features: List[str] = []
    primary_weapon_id: Optional[str] = None
    secondary_weapon_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CharacterCreate(BaseModel):
    name: str
    race: str
    character_class: str
    campaign_id: str

class InventoryItem(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    item_type: ItemType
    weapon_type: Optional[WeaponType] = None
    width: int = 1
    height: int = 1
    damage: Optional[str] = None
    range: Optional[int] = None
    description: Optional[str] = None
    attachments: List[str] = []
    stats: Dict[str, Any] = {}

class Arsenal(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    name: str
    items: List[Dict[str, Any]] = []  # {item_id, x, y, rotation}
    primary_weapon_id: Optional[str] = None
    secondary_weapon_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ArsenalCreate(BaseModel):
    name: str

class Vehicle(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    vehicle_type: str
    user_id: str
    parts: Dict[str, Any] = {}
    stats: Dict[str, Any] = {}
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class VehicleCreate(BaseModel):
    name: str
    vehicle_type: str

class Session(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    campaign_id: str
    master_id: str
    players: List[str] = []
    active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# WebSocket Events
@sio.event
async def connect(sid, environ):
    print(f"Client {sid} connected")

@sio.event
async def disconnect(sid):
    print(f"Client {sid} disconnected")

@sio.event
async def join_campaign(sid, data):
    campaign_id = data.get('campaign_id')
    user_id = data.get('user_id')
    
    if campaign_id and user_id:
        await sio.enter_room(sid, f"campaign_{campaign_id}")
        await sio.emit('user_joined', {
            'user_id': user_id,
            'message': f'User {user_id} joined the campaign'
        }, room=f"campaign_{campaign_id}")

@sio.event
async def update_character(sid, data):
    campaign_id = data.get('campaign_id')
    character_data = data.get('character')
    
    if campaign_id and character_data:
        # Update character in database
        await db.characters.update_one(
            {"id": character_data['id']},
            {"$set": {**character_data, "updated_at": datetime.now(timezone.utc).isoformat()}}
        )
        
        # Broadcast to all users in the campaign
        await sio.emit('character_updated', {
            'character': character_data
        }, room=f"campaign_{campaign_id}")

@sio.event
async def update_arsenal(sid, data):
    campaign_id = data.get('campaign_id')
    arsenal_data = data.get('arsenal')
    
    if campaign_id and arsenal_data:
        # Update arsenal in database
        await db.arsenals.update_one(
            {"id": arsenal_data['id']},
            {"$set": {**arsenal_data, "updated_at": datetime.now(timezone.utc).isoformat()}}
        )
        
        # Broadcast to all users in the campaign
        await sio.emit('arsenal_updated', {
            'arsenal': arsenal_data
        }, room=f"campaign_{campaign_id}")

# API Routes
@api_router.post("/users", response_model=User)
async def create_user(user_data: UserCreate):
    user = User(**user_data.dict())
    await db.users.insert_one(user.dict())
    return user

@api_router.get("/users/{user_id}", response_model=User)
async def get_user(user_id: str):
    user_data = await db.users.find_one({"id": user_id})
    if not user_data:
        raise HTTPException(status_code=404, detail="User not found")
    return User(**user_data)

@api_router.post("/campaigns", response_model=Campaign)
async def create_campaign(campaign_data: CampaignCreate, master_id: str):
    campaign = Campaign(**campaign_data.dict(), master_id=master_id)
    await db.campaigns.insert_one(campaign.dict())
    return campaign

@api_router.get("/campaigns", response_model=List[Campaign])
async def get_campaigns():
    campaigns = await db.campaigns.find().to_list(1000)
    return [Campaign(**campaign) for campaign in campaigns]

@api_router.get("/campaigns/{campaign_id}", response_model=Campaign)
async def get_campaign(campaign_id: str):
    campaign_data = await db.campaigns.find_one({"id": campaign_id})
    if not campaign_data:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return Campaign(**campaign_data)

@api_router.post("/campaigns/{campaign_id}/join")
async def join_campaign(campaign_id: str, user_id: str):
    await db.campaigns.update_one(
        {"id": campaign_id},
        {"$addToSet": {"players": user_id}}
    )
    return {"message": "Joined campaign successfully"}

@api_router.post("/characters", response_model=Character)
async def create_character(character_data: CharacterCreate, user_id: str):
    character = Character(**character_data.dict(), user_id=user_id)
    await db.characters.insert_one(character.dict())
    return character

@api_router.get("/characters/user/{user_id}", response_model=List[Character])
async def get_user_characters(user_id: str):
    characters = await db.characters.find({"user_id": user_id}).to_list(1000)
    return [Character(**character) for character in characters]

@api_router.get("/characters/campaign/{campaign_id}", response_model=List[Character])
async def get_campaign_characters(campaign_id: str):
    characters = await db.characters.find({"campaign_id": campaign_id}).to_list(1000)
    return [Character(**character) for character in characters]

@api_router.put("/characters/{character_id}", response_model=Character)
async def update_character(character_id: str, character_updates: dict):
    character_updates["updated_at"] = datetime.now(timezone.utc)
    await db.characters.update_one(
        {"id": character_id},
        {"$set": character_updates}
    )
    character_data = await db.characters.find_one({"id": character_id})
    return Character(**character_data)

@api_router.post("/arsenals", response_model=Arsenal)
async def create_arsenal(arsenal_data: ArsenalCreate, user_id: str):
    arsenal = Arsenal(**arsenal_data.dict(), user_id=user_id)
    await db.arsenals.insert_one(arsenal.dict())
    return arsenal

@api_router.get("/arsenals/user/{user_id}", response_model=List[Arsenal])
async def get_user_arsenals(user_id: str):
    arsenals = await db.arsenals.find({"user_id": user_id}).to_list(1000)
    return [Arsenal(**arsenal) for arsenal in arsenals]

@api_router.put("/arsenals/{arsenal_id}", response_model=Arsenal)
async def update_arsenal(arsenal_id: str, arsenal_updates: dict):
    arsenal_updates["updated_at"] = datetime.now(timezone.utc)
    await db.arsenals.update_one(
        {"id": arsenal_id},
        {"$set": arsenal_updates}
    )
    arsenal_data = await db.arsenals.find_one({"id": arsenal_id})
    return Arsenal(**arsenal_data)

@api_router.get("/items", response_model=List[InventoryItem])
async def get_items():
    items = await db.items.find().to_list(1000)
    return [InventoryItem(**item) for item in items]

@api_router.post("/items", response_model=InventoryItem)
async def create_item(item: InventoryItem):
    await db.items.insert_one(item.dict())
    return item

@api_router.put("/items/{item_id}", response_model=InventoryItem)
async def update_item(item_id: str, item_updates: dict):
    await db.items.update_one(
        {"id": item_id},
        {"$set": item_updates}
    )
    item_data = await db.items.find_one({"id": item_id})
    return InventoryItem(**item_data)

@api_router.delete("/items/{item_id}")
async def delete_item(item_id: str):
    await db.items.delete_one({"id": item_id})
    return {"message": "Item deleted successfully"}

@api_router.post("/vehicles", response_model=Vehicle)
async def create_vehicle(vehicle_data: VehicleCreate, user_id: str):
    vehicle = Vehicle(**vehicle_data.dict(), user_id=user_id)
    await db.vehicles.insert_one(vehicle.dict())
    return vehicle

@api_router.get("/vehicles/user/{user_id}", response_model=List[Vehicle])
async def get_user_vehicles(user_id: str):
    vehicles = await db.vehicles.find({"user_id": user_id}).to_list(1000)
    return [Vehicle(**vehicle) for vehicle in vehicles]

@api_router.put("/vehicles/{vehicle_id}", response_model=Vehicle)
async def update_vehicle(vehicle_id: str, vehicle_updates: dict):
    vehicle_updates["updated_at"] = datetime.now(timezone.utc)
    await db.vehicles.update_one(
        {"id": vehicle_id},
        {"$set": vehicle_updates}
    )
    vehicle_data = await db.vehicles.find_one({"id": vehicle_id})
    return Vehicle(**vehicle_data)

# Initialize sample data
@api_router.post("/init-sample-data")
async def init_sample_data():
    # Sample weapons
    sample_weapons = [
        {
            "id": "weapon_1",
            "name": "M4A1 Carbine",
            "item_type": "weapon",
            "weapon_type": "primary",
            "width": 4,
            "height": 1,
            "damage": "5d6",
            "range": 150,
            "description": "Assault rifle with high accuracy and moderate damage",
            "attachments": [],
            "stats": {"accuracy": 85, "damage": 75, "range": 90}
        },
        {
            "id": "weapon_2", 
            "name": "Glock 17",
            "item_type": "weapon",
            "weapon_type": "secondary",
            "width": 2,
            "height": 1,
            "damage": "2d6",
            "range": 50,
            "description": "Reliable sidearm with good stopping power",
            "attachments": [],
            "stats": {"accuracy": 70, "damage": 50, "range": 40}
        },
        {
            "id": "weapon_3",
            "name": "Barrett M82",
            "item_type": "weapon", 
            "weapon_type": "primary",
            "width": 5,
            "height": 1,
            "damage": "12d6",
            "range": 300,
            "description": "Heavy sniper rifle with devastating damage",
            "attachments": [],
            "stats": {"accuracy": 95, "damage": 100, "range": 100}
        }
    ]
    
    # Sample attachments
    sample_attachments = [
        {
            "id": "att_1",
            "name": "Red Dot Sight",
            "item_type": "attachment",
            "width": 1,
            "height": 1,
            "description": "Improves accuracy for close to medium range",
            "stats": {"accuracy": 10}
        },
        {
            "id": "att_2",
            "name": "Extended Magazine",
            "item_type": "attachment", 
            "width": 1,
            "height": 2,
            "description": "Increases ammunition capacity",
            "stats": {"capacity": 20}
        },
        {
            "id": "att_3",
            "name": "Tactical Grip",
            "item_type": "attachment",
            "width": 1,
            "height": 1,
            "description": "Reduces recoil and improves handling",
            "stats": {"stability": 15}
        }
    ]
    
    # Sample equipment
    sample_equipment = [
        {
            "id": "eq_1",
            "name": "Combat Armor",
            "item_type": "armor",
            "width": 3,
            "height": 3,
            "description": "Heavy protective armor",
            "stats": {"armor": 5, "weight": 15}
        },
        {
            "id": "eq_2",
            "name": "Med Kit",
            "item_type": "consumable",
            "width": 2,
            "height": 1,
            "description": "Restores 50 HP",
            "stats": {"healing": 50}
        },
        {
            "id": "eq_3",
            "name": "Energy Drink",
            "item_type": "consumable",
            "width": 1,
            "height": 2,
            "description": "Increases speed for 10 minutes",
            "stats": {"speed_boost": 10, "duration": 600}
        }
    ]
    
    all_items = sample_weapons + sample_attachments + sample_equipment
    
    # Clear existing items and insert new ones
    await db.items.delete_many({})
    for item in all_items:
        await db.items.insert_one(item)
    
    # Sample campaign
    sample_campaign = {
        "id": "camp_1",
        "name": "Wasteland Survivors",
        "level": 3,
        "description": "A post-apocalyptic survival campaign in the year 2089",
        "master_id": "master_1",
        "players": [],
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.campaigns.insert_one(sample_campaign)
    
    return {"message": "Sample data initialized successfully"}

# Include the router in the main app
app.include_router(api_router)

# Add Socket.IO to the app
socket_app = socketio.ASGIApp(sio, app)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_event():
    logger.info("VTT Backend starting up...")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

# Export the socket app for uvicorn
app = socket_app