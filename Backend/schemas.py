from pydantic import BaseModel
from typing import Optional
from datetime import datetime
import enum

class UserRole(str, enum.Enum):
    ADMIN = "admin"
    STAFF = "staff"
    USER = "user"

class ServiceStatus(str, enum.Enum):
    PENDING = "pending"
    ACCEPTED = "accepted"
    COMPLETED = "completed"
    REJECTED = "rejected"

# User Schemas
class UserBase(BaseModel):
    username: str
    email: str
    full_name: str
    role: UserRole

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None

class User(UserBase):
    id: int
    wallet_balance: float
    is_active: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# Service Request Schemas
class ServiceRequestBase(BaseModel):
    service_name: str
    description: str
    amount: float

class ServiceRequestCreate(ServiceRequestBase):
    pass

class ServiceRequestUpdate(BaseModel):
    status: Optional[ServiceStatus] = None
    data: Optional[str] = None
    google_sheet_url: Optional[str] = None

class ServiceRequest(ServiceRequestBase):
    id: int
    user_id: int
    assigned_to_id: Optional[int] = None
    status: ServiceStatus
    data: Optional[str] = None
    google_sheet_url: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    completed_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

# Transaction Schemas
class TransactionBase(BaseModel):
    amount: float
    transaction_type: str
    description: str

class TransactionCreate(TransactionBase):
    user_id: int
    service_request_id: Optional[int] = None

class Transaction(TransactionBase):
    id: int
    user_id: int
    service_request_id: Optional[int] = None
    created_at: datetime
    
    class Config:
        from_attributes = True