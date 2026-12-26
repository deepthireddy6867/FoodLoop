
from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Literal
from datetime import datetime


# ============================================================
#                       USER SCHEMAS
# ============================================================

class UserCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)

    email: EmailStr

    phone: str = Field(
        min_length=10,
        max_length=15,
        pattern=r"^\+?[0-9]{10,15}$"
    )

    organisation: str | None = Field(
        default=None,
        max_length=150
    )

    password: str = Field(
        min_length=8,
        max_length=128
    )

    role: Literal["donor", "ngo"]


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    phone: str
    organisation: str | None
    role: str
    is_active: bool

    model_config = ConfigDict(from_attributes=True)


class UserLogin(BaseModel):
    email: EmailStr

    password: str = Field(
        min_length=1,
        max_length=128
    )


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


# ============================================================
#                     DONATION SCHEMAS
# ============================================================

class DonationCreate(BaseModel):
    food_name: str = Field(
        min_length=2,
        max_length=150
    )

    category: Literal[
        "Cooked meals",
        "Fruits and vegetables",
        "Bakery items",
        "Packaged food",
        "Other"
    ]

    quantity: int = Field(gt=0)

    servings: int = Field(gt=0)

    prepared_time: datetime

    expiry_time: datetime

    address: str = Field(
        min_length=5,
        max_length=500
    )

    description: str = Field(
        min_length=3,
        max_length=2000
    )


class DonationResponse(BaseModel):
    id: int
    donor_id: int
    food_name: str
    category: str
    quantity: int
    servings: int
    prepared_time: datetime
    expiry_time: datetime
    address: str
    description: str
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ============================================================
#                  PICKUP REQUEST SCHEMAS
# ============================================================

class PickupRequestResponse(BaseModel):
    id: int
    donation_id: int
    ngo_id: int
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class PickupRequestDecision(BaseModel):
    status: Literal["Accepted", "Rejected"]


# ============================================================
#                  PICKUP TRACKING SCHEMAS
# ============================================================

class DonationStatusUpdate(BaseModel):
    status: Literal["Picked Up", "Completed"]


class PickupRequestTrackingResponse(BaseModel):
    id: int
    donation_id: int
    ngo_id: int
    status: str
    donation_status: str
    created_at: datetime


# ============================================================
#                       ADMIN SCHEMAS
# ============================================================

class AdminDonationResponse(BaseModel):
    id: int
    donor_id: int
    donor_name: str
    donor_email: EmailStr
    food_name: str
    category: str
    quantity: int
    servings: int
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AdminStatsResponse(BaseModel):

    # USER STATISTICS
    total_users: int
    total_donors: int
    total_ngos: int
    total_admins: int
    active_users: int
    inactive_users: int

    # DONATION STATISTICS
    total_donations: int
    available_donations: int
    requested_donations: int
    accepted_donations: int
    picked_up_donations: int
    completed_donations: int
    expired_donations: int

    # PICKUP REQUEST STATISTICS
    pending_pickup_requests: int
    accepted_pickup_requests: int
