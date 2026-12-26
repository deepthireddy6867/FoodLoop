
from datetime import datetime, timezone

import jwt

from fastapi import (
    FastAPI,
    Depends,
    HTTPException,
    status
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from sqlalchemy import text
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from database import engine, Base, get_db
import models

from schemas import (
    UserCreate,
    UserResponse,
    UserLogin,
    Token,
    DonationCreate,
    DonationResponse,
    DonationStatusUpdate,
    PickupRequestResponse,
    PickupRequestDecision,
    PickupRequestTrackingResponse,
    AdminDonationResponse,
    AdminStatsResponse
)

from security import (
    hash_password,
    verify_password,
    create_access_token,
    SECRET_KEY,
    ALGORITHM
)


# ---------------- DATABASE INITIALIZATION ----------------

Base.metadata.create_all(bind=engine)


# ---------------- FASTAPI APPLICATION ----------------

app = FastAPI(
    title="FoodLoop API",
    description="AI-powered food redistribution platform",
    version="1.0.0"
)


# ---------------- CORS CONFIGURATION ----------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://foodloop-frontend-6l8h.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------- JWT AUTHENTICATION ----------------

bearer_scheme = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db)
):
    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("sub")

        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication token"
            )

        user_id = int(user_id)

    except (jwt.InvalidTokenError, ValueError, TypeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )

    user = db.query(models.User).filter(
        models.User.id == user_id
    ).first()

    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account not found or inactive"
        )

    return user


# ---------------- HOME ROUTE ----------------

@app.get("/")
def home():
    return {
        "message": "Welcome to FoodLoop API"
    }


# ---------------- HEALTH CHECK ----------------

@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


# ---------------- DATABASE CONNECTION CHECK ----------------

@app.get("/database-check")
def database_check(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))

        return {
            "database": "connected"
        }

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database connection failed"
        )


# ---------------- USER REGISTRATION ----------------

@app.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register_user(
    user: UserCreate,
    db: Session = Depends(get_db)
):

    # SECURITY: Only donors and NGOs can register publicly
    if user.role not in ("donor", "ngo"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid registration role"
        )

    # CHECK EXISTING EMAIL
    existing_email = db.query(models.User).filter(
        models.User.email == str(user.email).lower()
    ).first()

    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    # CHECK EXISTING PHONE
    existing_phone = db.query(models.User).filter(
        models.User.phone == user.phone
    ).first()

    if existing_phone:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Phone number already registered"
        )

    # HASH PASSWORD
    hashed_password = hash_password(user.password)

    # CREATE NEW USER
    new_user = models.User(
        full_name=user.full_name,
        email=str(user.email).lower(),
        phone=user.phone,
        organisation=user.organisation,
        hashed_password=hashed_password,
        role=user.role
    )

    db.add(new_user)

    try:
        db.commit()
        db.refresh(new_user)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email or phone number already registered"
        )

    return new_user


# ---------------- USER LOGIN ----------------

@app.post("/login", response_model=Token)
def login_user(
    user: UserLogin,
    db: Session = Depends(get_db)
):

    db_user = db.query(models.User).filter(
        models.User.email == str(user.email).lower()
    ).first()

    if not db_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    if not verify_password(
        user.password,
        db_user.hashed_password
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    if not db_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is inactive"
        )

    access_token = create_access_token(
        data={
            "sub": str(db_user.id),
            "role": db_user.role
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": db_user
    }


# ---------------- CREATE DONATION ----------------

@app.post(
    "/donations",
    response_model=DonationResponse,
    status_code=status.HTTP_201_CREATED
)
def create_donation(
    donation: DonationCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):

    if current_user.role != "donor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only donors can create donations"
        )

    if donation.expiry_time <= donation.prepared_time:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Expiry time must be later than prepared time"
        )

    if donation.expiry_time <= datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Expiry time must be in the future"
        )

    new_donation = models.Donation(
        donor_id=current_user.id,
        food_name=donation.food_name,
        category=donation.category,
        quantity=donation.quantity,
        servings=donation.servings,
        prepared_time=donation.prepared_time,
        expiry_time=donation.expiry_time,
        address=donation.address,
        description=donation.description,
        status="Available"
    )

    db.add(new_donation)
    db.commit()
    db.refresh(new_donation)

    return new_donation


# ---------------- GET DONATIONS ----------------

@app.get(
    "/donations",
    response_model=list[DonationResponse]
)
def get_donations(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):

    query = db.query(models.Donation)

    if current_user.role == "donor":

        query = query.filter(
            models.Donation.donor_id == current_user.id
        )

    elif current_user.role == "ngo":

        query = query.filter(
            models.Donation.status == "Available",
            models.Donation.expiry_time > datetime.now(timezone.utc)
        )

    elif current_user.role != "admin":

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )

    return query.order_by(
        models.Donation.created_at.desc()
    ).all()


# ---------------- GET MY DONATIONS ----------------

@app.get(
    "/donations/my",
    response_model=list[DonationResponse]
)
def get_my_donations(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):

    if current_user.role != "donor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only donors can view their donation history"
        )

    return db.query(models.Donation).filter(
        models.Donation.donor_id == current_user.id
    ).order_by(
        models.Donation.created_at.desc()
    ).all()


# ---------------- CREATE PICKUP REQUEST ----------------

@app.post(
    "/pickup-requests",
    response_model=PickupRequestResponse,
    status_code=status.HTTP_201_CREATED
)
def create_pickup_request(
    donation_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):

    if current_user.role != "ngo":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only NGOs can request pickups"
        )

    donation = db.query(models.Donation).filter(
        models.Donation.id == donation_id
    ).with_for_update().first()

    if not donation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Donation not found"
        )

    if donation.status != "Available":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This donation is no longer available"
        )

    if donation.expiry_time <= datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This donation has expired"
        )

    new_request = models.PickupRequest(
        donation_id=donation.id,
        ngo_id=current_user.id,
        status="Pending"
    )

    donation.status = "Requested"

    db.add(new_request)
    db.commit()
    db.refresh(new_request)

    return new_request


# ---------------- NGO: VIEW MY PICKUP REQUESTS ----------------

@app.get(
    "/pickup-requests/my",
    response_model=list[PickupRequestTrackingResponse]
)
def get_my_pickup_requests(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):

    if current_user.role != "ngo":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only NGOs can view their pickup requests"
        )

    results = db.query(
        models.PickupRequest,
        models.Donation.status
    ).join(
        models.Donation,
        models.PickupRequest.donation_id == models.Donation.id
    ).filter(
        models.PickupRequest.ngo_id == current_user.id
    ).order_by(
        models.PickupRequest.created_at.desc()
    ).all()

    return [
        {
            "id": request.id,
            "donation_id": request.donation_id,
            "ngo_id": request.ngo_id,
            "status": request.status,
            "donation_status": donation_status,
            "created_at": request.created_at
        }
        for request, donation_status in results
    ]


# ---------------- DONOR: VIEW INCOMING PICKUP REQUESTS ----------------

@app.get(
    "/pickup-requests/incoming",
    response_model=list[PickupRequestResponse]
)
def get_incoming_pickup_requests(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):

    if current_user.role != "donor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only donors can view incoming requests"
        )

    return db.query(models.PickupRequest).join(
        models.Donation,
        models.PickupRequest.donation_id == models.Donation.id
    ).filter(
        models.Donation.donor_id == current_user.id
    ).order_by(
        models.PickupRequest.created_at.desc()
    ).all()


# ---------------- DONOR: ACCEPT OR REJECT PICKUP REQUEST ----------------

@app.patch(
    "/pickup-requests/{request_id}/respond",
    response_model=PickupRequestResponse
)
def respond_to_pickup_request(
    request_id: int,
    decision: PickupRequestDecision,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):

    if current_user.role != "donor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only donors can respond to pickup requests"
        )

    pickup_request = db.query(models.PickupRequest).filter(
        models.PickupRequest.id == request_id
    ).with_for_update().first()

    if not pickup_request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pickup request not found"
        )

    donation = db.query(models.Donation).filter(
        models.Donation.id == pickup_request.donation_id
    ).with_for_update().first()

    if not donation or donation.donor_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot respond to this request"
        )

    if pickup_request.status != "Pending":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This request has already been processed"
        )

    if donation.status != "Requested":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This donation is no longer awaiting a response"
        )

    pickup_request.status = decision.status

    if decision.status == "Accepted":
        donation.status = "Accepted"

    else:
        donation.status = "Available"

    db.commit()
    db.refresh(pickup_request)

    return pickup_request


# ---------------- NGO: UPDATE PICKUP STATUS ----------------

@app.patch(
    "/pickup-requests/{request_id}/status",
    response_model=DonationResponse
)
def update_pickup_status(
    request_id: int,
    status_update: DonationStatusUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):

    if current_user.role != "ngo":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only NGOs can update pickup status"
        )

    pickup_request = db.query(models.PickupRequest).filter(
        models.PickupRequest.id == request_id
    ).with_for_update().first()

    if not pickup_request:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pickup request not found"
        )

    if pickup_request.ngo_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You cannot update this pickup request"
        )

    if pickup_request.status != "Accepted":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only accepted requests can be updated"
        )

    donation = db.query(models.Donation).filter(
        models.Donation.id == pickup_request.donation_id
    ).with_for_update().first()

    if not donation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Donation not found"
        )

    if status_update.status == "Picked Up":

        if donation.status != "Accepted":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Donation must be accepted before pickup"
            )

        donation.status = "Picked Up"

    elif status_update.status == "Completed":

        if donation.status != "Picked Up":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Donation must be picked up before completion"
            )

        donation.status = "Completed"

    db.commit()
    db.refresh(donation)

    return donation


# ============================================================
#                      ADMIN ENDPOINTS
# ============================================================


# ---------------- ADMIN: VIEW ALL USERS ----------------

@app.get(
    "/admin/users",
    response_model=list[UserResponse]
)
def get_all_users(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):

    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can view users"
        )

    return db.query(models.User).order_by(
        models.User.created_at.desc()
    ).all()


# ---------------- ADMIN: VIEW ALL DONATIONS ----------------

@app.get(
    "/admin/donations",
    response_model=list[AdminDonationResponse]
)
def get_all_donations(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):

    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can view all donations"
        )

    results = db.query(
        models.Donation,
        models.User.full_name,
        models.User.email
    ).join(
        models.User,
        models.Donation.donor_id == models.User.id
    ).order_by(
        models.Donation.created_at.desc()
    ).all()

    return [
        {
            "id": donation.id,
            "donor_id": donation.donor_id,
            "donor_name": donor_name,
            "donor_email": donor_email,
            "food_name": donation.food_name,
            "category": donation.category,
            "quantity": donation.quantity,
            "servings": donation.servings,
            "status": donation.status,
            "created_at": donation.created_at
        }
        for donation, donor_name, donor_email in results
    ]


# ---------------- ADMIN: PLATFORM STATISTICS ----------------

@app.get(
    "/admin/stats",
    response_model=AdminStatsResponse
)
def get_admin_stats(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):

    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can view platform statistics"
        )

    # USER STATISTICS

    total_users = db.query(models.User).count()

    total_donors = db.query(models.User).filter(
        models.User.role == "donor"
    ).count()

    total_ngos = db.query(models.User).filter(
        models.User.role == "ngo"
    ).count()

    total_admins = db.query(models.User).filter(
        models.User.role == "admin"
    ).count()

    active_users = db.query(models.User).filter(
        models.User.is_active.is_(True)
    ).count()

    inactive_users = db.query(models.User).filter(
        models.User.is_active.is_(False)
    ).count()

    # DONATION STATISTICS

    total_donations = db.query(models.Donation).count()

    available = db.query(models.Donation).filter(
        models.Donation.status == "Available"
    ).count()

    requested = db.query(models.Donation).filter(
        models.Donation.status == "Requested"
    ).count()

    accepted = db.query(models.Donation).filter(
        models.Donation.status == "Accepted"
    ).count()

    picked_up = db.query(models.Donation).filter(
        models.Donation.status == "Picked Up"
    ).count()

    completed = db.query(models.Donation).filter(
        models.Donation.status == "Completed"
    ).count()

    expired = db.query(models.Donation).filter(
        models.Donation.status == "Expired"
    ).count()

    # PICKUP REQUEST STATISTICS

    pending_requests = db.query(models.PickupRequest).filter(
        models.PickupRequest.status == "Pending"
    ).count()

    accepted_requests = db.query(models.PickupRequest).filter(
        models.PickupRequest.status == "Accepted"
    ).count()

    return {
        "total_users": total_users,
        "total_donors": total_donors,
        "total_ngos": total_ngos,
        "total_admins": total_admins,
        "active_users": active_users,
        "inactive_users": inactive_users,

        "total_donations": total_donations,
        "available_donations": available,
        "requested_donations": requested,
        "accepted_donations": accepted,
        "picked_up_donations": picked_up,
        "completed_donations": completed,
        "expired_donations": expired,

        "pending_pickup_requests": pending_requests,
        "accepted_pickup_requests": accepted_requests
    }
