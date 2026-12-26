
from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    DateTime,
    Text,
    ForeignKey,
    CheckConstraint,
    func
)

from database import Base


class User(Base):
    __tablename__ = "users"

    __table_args__ = (
        CheckConstraint(
            "role IN ('donor', 'ngo', 'admin')",
            name="check_user_role"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    phone = Column(String(15), unique=True, nullable=False)
    organisation = Column(String(150), nullable=True)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )


class Donation(Base):
    __tablename__ = "donations"

    __table_args__ = (
        CheckConstraint(
            "quantity > 0",
            name="check_donation_quantity"
        ),
        CheckConstraint(
            "servings > 0",
            name="check_donation_servings"
        ),
        CheckConstraint(
            "status IN ('Available', 'Requested', 'Accepted', "
            "'Picked Up', 'Completed', 'Expired')",
            name="check_donation_status"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    donor_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    food_name = Column(String(150), nullable=False)
    category = Column(String(100), nullable=False)
    quantity = Column(Integer, nullable=False)
    servings = Column(Integer, nullable=False)

    prepared_time = Column(DateTime(timezone=True), nullable=False)
    expiry_time = Column(DateTime(timezone=True), nullable=False)

    address = Column(String(500), nullable=False)
    description = Column(Text, nullable=False)

    status = Column(
        String(30),
        default="Available",
        nullable=False,
        index=True
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )


# NGO PICKUP REQUEST MODEL
class PickupRequest(Base):
    __tablename__ = "pickup_requests"

    __table_args__ = (
        CheckConstraint(
            "status IN ('Pending', 'Accepted', 'Rejected')",
            name="check_pickup_request_status"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    donation_id = Column(
        Integer,
        ForeignKey("donations.id"),
        nullable=False,
        index=True
    )

    ngo_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    status = Column(
        String(20),
        default="Pending",
        nullable=False,
        index=True
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )
