import jwt
import secrets

from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from psycopg.errors import UniqueViolation

from database import get_connection
from security import (
    hash_password,
    verify_password,
    create_access_token,
    decode_access_token
)
from schemas.auth import (
    RegisterRequest,
    LoginRequest,
    UserResponse,
    TokenResponse
)

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

bearer_scheme = HTTPBearer()


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=201
)
def register(data: RegisterRequest):

    email = data.email.lower()
    hashed_password = hash_password(data.password)

    try:
        with get_connection() as conn:

            user = conn.execute(
                """
                INSERT INTO users
                (full_name, email, phone, password_hash, role)
                VALUES (%s, %s, %s, %s, 'customer')
                RETURNING id, full_name, email, role
                """,
                (
                    data.full_name,
                    email,
                    data.phone,
                    hashed_password
                )
            ).fetchone()

            account_number = (
                "K3" + secrets.token_hex(8).upper()
            )

            conn.execute(
                """
                INSERT INTO accounts
                (user_id, account_number, account_type)
                VALUES (%s, %s, 'savings')
                """,
                (user["id"], account_number)
            )

            conn.execute(
                """
                INSERT INTO audit_logs
                (user_id, action, details)
                VALUES (%s, 'REGISTER', 'Customer registered')
                """,
                (user["id"],)
            )

        return user

    except UniqueViolation:
        raise HTTPException(
            status_code=409,
            detail="Registration conflict"
        )


@router.post("/login", response_model=TokenResponse)
def login(data: LoginRequest):

    with get_connection() as conn:

        user = conn.execute(
            """
            SELECT id, full_name, email,
                   password_hash, role, is_active
            FROM users
            WHERE email = %s
            """,
            (data.email.lower(),)
        ).fetchone()

        if not user or not verify_password(
            data.password,
            user["password_hash"]
        ):
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password"
            )

        if not user["is_active"]:
            raise HTTPException(
                status_code=403,
                detail="Account is inactive"
            )

        token = create_access_token(
            user["id"],
            user["role"]
        )

        conn.execute(
            """
            INSERT INTO audit_logs
            (user_id, action, details)
            VALUES (%s, 'LOGIN', 'Successful login')
            """,
            (user["id"],)
        )

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user["id"],
            "full_name": user["full_name"],
            "email": user["email"],
            "role": user["role"]
        }
    }


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(
        bearer_scheme
    )
):

    try:
        payload = decode_access_token(
            credentials.credentials
        )
        user_id = int(payload["sub"])

    except (jwt.InvalidTokenError, ValueError, KeyError):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    with get_connection() as conn:

        user = conn.execute(
            """
            SELECT id, full_name, email, role
            FROM users
            WHERE id = %s AND is_active = TRUE
            """,
            (user_id,)
        ).fetchone()

    if not user:
        raise HTTPException(
            status_code=401,
            detail="User not found or inactive"
        )

    return user


@router.get("/me", response_model=UserResponse)
def profile(user=Depends(get_current_user)):
    return user
