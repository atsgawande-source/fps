from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import enum

import models, database, auth, schemas, google_sheets
from database import get_db

app = FastAPI(title="FPS Service API", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency
def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.on_event("startup")
async def startup_event():
    # Create tables
    models.Base.metadata.create_all(bind=database.engine)
    
    # Create default admin user if not exists
    db = database.SessionLocal()
    try:
        user = db.query(models.User).filter(models.User.username == "admin").first()
        if not user:
            hashed_password = auth.get_password_hash("admin")
            db_user = models.User(
                username="admin",
                email="admin@example.com",
                full_name="Admin User",
                hashed_password=hashed_password,
                role=models.UserRole.ADMIN,
                wallet_balance=1000.0
            )
            db.add(db_user)
            db.commit()
            print("Default admin user created: username=admin, password=admin")
        
        # Create default staff user if not exists
        # staff = db.query(models.User).filter(models.User.username == "staff").first()
        # if not staff:
        #     hashed_password = auth.get_password_hash("staff")
        #     db_staff = models.User(
        #         username="staff",
        #         email="staff@example.com",
        #         full_name="Staff User",
        #         hashed_password=hashed_password,
        #         role=models.UserRole.STAFF,
        #         wallet_balance=0.0
        #     )
        #     db.add(db_staff)
        #     db.commit()
        #     print("Default staff user created: username=staff, password=staff")
            
        # Create default regular user if not exists
        # normal_user = db.query(models.User).filter(models.User.username == "user").first()
        # if not normal_user:
        #     hashed_password = auth.get_password_hash("user")
        #     db_normal_user = models.User(
        #         username="user",
        #         email="user@example.com",
        #         full_name="Regular User",
        #         hashed_password=hashed_password,
        #         role=models.UserRole.USER,
        #         wallet_balance=5000.0
        #     )
        #     db.add(db_normal_user)
        #     db.commit()
        #     print("Default regular user created: username=user, password=user")
    finally:
        db.close()

# Authentication endpoints
@app.post("/token", response_model=schemas.Token)
async def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    user = auth.authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/users/me", response_model=schemas.User)
async def read_users_me(current_user: models.User = Depends(auth.get_current_active_user)):
    return current_user

# User management endpoints (Admin only)
@app.post("/users/", response_model=schemas.User)
async def create_user(
    user: schemas.UserCreate,
    current_user: models.User = Depends(auth.get_current_admin_user),
    db: Session = Depends(get_db)
):
    # Check if username or email already exists
    db_user = db.query(models.User).filter(
        (models.User.username == user.username) | (models.User.email == user.email)
    ).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username or email already registered")
    
    # Create new user
    hashed_password = auth.get_password_hash(user.password)
    db_user = models.User(
        username=user.username,
        email=user.email,
        full_name=user.full_name,
        hashed_password=hashed_password,
        role=user.role
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.get("/users/", response_model=list[schemas.User])
async def read_users(
    skip: int = 0,
    limit: int = 100,
    current_user: models.User = Depends(auth.get_current_admin_user),
    db: Session = Depends(get_db)
):
    users = db.query(models.User).offset(skip).limit(limit).all()
    return users

@app.get("/users/{user_id}", response_model=schemas.User)
async def read_user(
    user_id: int,
    current_user: models.User = Depends(auth.get_current_admin_user),
    db: Session = Depends(get_db)
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@app.put("/users/{user_id}", response_model=schemas.User)
async def update_user(
    user_id: int,
    user_update: schemas.UserUpdate,
    current_user: models.User = Depends(auth.get_current_admin_user),
    db: Session = Depends(get_db)
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    
    for field, value in user_update.dict(exclude_unset=True).items():
        setattr(user, field, value)
    
    db.commit()
    db.refresh(user)
    return user

@app.delete("/users/{user_id}")
async def delete_user(
    user_id: int,
    current_user: models.User = Depends(auth.get_current_admin_user),
    db: Session = Depends(get_db)
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    
    db.delete(user)
    db.commit()
    return {"message": "User deleted successfully"}

# Service request endpoints
@app.post("/services/", response_model=schemas.ServiceRequest)
async def create_service_request(
    service: schemas.ServiceRequestCreate,
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    # Check if user has enough balance
    if current_user.wallet_balance < service.amount:
        raise HTTPException(status_code=400, detail="Insufficient wallet balance")
    
    # Create service request
    db_service = models.ServiceRequest(
        user_id=current_user.id,
        service_name=service.service_name,
        description=service.description,
        amount=service.amount
    )
    
    # Deduct amount from user's wallet
    current_user.wallet_balance -= service.amount
    
    # Create transaction record
    transaction = models.Transaction(
        user_id=current_user.id,
        service_request_id=None,  # Will be set after commit
        amount=service.amount,
        transaction_type="debit",
        description=f"Service request: {service.service_name}"
    )
    
    db.add(db_service)
    db.add(transaction)
    db.commit()
    db.refresh(db_service)
    
    # Update transaction with service request ID
    transaction.service_request_id = db_service.id
    db.commit()
    
    return db_service

@app.get("/services/", response_model=list[schemas.ServiceRequest])
async def read_service_requests(
    skip: int = 0,
    limit: int = 100,
    current_user: models.User = Depends(auth.get_current_staff_user),
    db: Session = Depends(get_db)
):
    if current_user.role == models.UserRole.STAFF:
        # Staff can only see pending requests
        services = db.query(models.ServiceRequest).filter(
            models.ServiceRequest.status == models.ServiceStatus.PENDING
        ).offset(skip).limit(limit).all()
    else:
        # Admin can see all requests
        services = db.query(models.ServiceRequest).offset(skip).limit(limit).all()
    return services

@app.get("/services/my-requests", response_model=list[schemas.ServiceRequest])
async def read_my_service_requests(
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    services = db.query(models.ServiceRequest).filter(
        models.ServiceRequest.user_id == current_user.id
    ).all()
    return services

@app.get("/services/assigned", response_model=list[schemas.ServiceRequest])
async def read_assigned_services(
    current_user: models.User = Depends(auth.get_current_staff_user),
    db: Session = Depends(get_db)
):
    if current_user.role == models.UserRole.STAFF:
        services = db.query(models.ServiceRequest).filter(
            models.ServiceRequest.assigned_to_id == current_user.id
        ).all()
    else:
        services = db.query(models.ServiceRequest).filter(
            models.ServiceRequest.assigned_to_id.isnot(None)
        ).all()
    return services

@app.put("/services/{service_id}/assign")
async def assign_service(
    service_id: int,
    current_user: models.User = Depends(auth.get_current_staff_user),
    db: Session = Depends(get_db)
):
    service = db.query(models.ServiceRequest).filter(models.ServiceRequest.id == service_id).first()
    if service is None:
        raise HTTPException(status_code=404, detail="Service request not found")
    
    if service.status != models.ServiceStatus.PENDING:
        raise HTTPException(status_code=400, detail="Service request is not pending")
    
    service.status = models.ServiceStatus.ACCEPTED
    service.assigned_to_id = current_user.id
    db.commit()
    
    return {"message": "Service assigned successfully"}

@app.put("/services/{service_id}/complete")
async def complete_service(
    service_id: int,
    service_update: schemas.ServiceRequestUpdate,
    current_user: models.User = Depends(auth.get_current_staff_user),
    db: Session = Depends(get_db)
):
    service = db.query(models.ServiceRequest).filter(models.ServiceRequest.id == service_id).first()
    if service is None:
        raise HTTPException(status_code=404, detail="Service request not found")
    
    if service.assigned_to_id != current_user.id and current_user.role != models.UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Not authorized to complete this service")
    
    if service.status != models.ServiceStatus.ACCEPTED:
        raise HTTPException(status_code=400, detail="Service is not accepted")
    
    # Update service
    for field, value in service_update.dict(exclude_unset=True).items():
        setattr(service, field, value)
    
    service.status = models.ServiceStatus.COMPLETED
    service.completed_at = datetime.utcnow()
    
    # Create Google Sheet if data is provided
    if service_update.data and not service.google_sheet_url:
        sheet_url = google_sheets.google_sheets_service.create_sheet(
            f"Service_{service_id}",
            ["Service Name", "Description", "Amount", "Data", "Completed At"]
        )
        if sheet_url:
            service.google_sheet_url = sheet_url
            # Append the service data to the sheet
            google_sheets.google_sheets_service.append_data(
                sheet_url,
                [
                    service.service_name,
                    service.description,
                    str(service.amount),
                    service_update.data,
                    datetime.utcnow().isoformat()
                ]
            )
    
    # Calculate commissions
    staff_commission = service.amount * 0.1  # 10% to staff
    admin_commission = service.amount * 0.05  # 5% to admin
    user_refund = service.amount - staff_commission - admin_commission
    
    # Update balances
    service.user.wallet_balance += user_refund
    
    if service.assigned_to_id:
        staff_user = db.query(models.User).filter(models.User.id == service.assigned_to_id).first()
        staff_user.wallet_balance += staff_commission
    
    # Create transactions
    # Refund to user
    user_transaction = models.Transaction(
        user_id=service.user_id,
        service_request_id=service.id,
        amount=user_refund,
        transaction_type="credit",
        description=f"Refund for completed service: {service.service_name}"
    )
    
    # Commission to staff
    if service.assigned_to_id:
        staff_transaction = models.Transaction(
            user_id=service.assigned_to_id,
            service_request_id=service.id,
            amount=staff_commission,
            transaction_type="credit",
            description=f"Commission for service: {service.service_name}"
        )
        db.add(staff_transaction)
    
    # Commission to admin (deducted from user's original payment)
    admin_user = db.query(models.User).filter(models.User.role == models.UserRole.ADMIN).first()
    if admin_user:
        admin_transaction = models.Transaction(
            user_id=admin_user.id,
            service_request_id=service.id,
            amount=admin_commission,
            transaction_type="credit",
            description=f"Admin commission for service: {service.service_name}"
        )
        db.add(admin_transaction)
    
    db.add(user_transaction)
    db.commit()
    
    return {"message": "Service completed successfully"}

@app.get("/wallet/balance")
async def get_wallet_balance(
    current_user: models.User = Depends(auth.get_current_active_user)
):
    return {"balance": current_user.wallet_balance}

@app.get("/wallet/transactions")
async def get_wallet_transactions(
    skip: int = 0,
    limit: int = 100,
    current_user: models.User = Depends(auth.get_current_active_user),
    db: Session = Depends(get_db)
):
    transactions = db.query(models.Transaction).filter(
        models.Transaction.user_id == current_user.id
    ).offset(skip).limit(limit).all()
    return transactions

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)