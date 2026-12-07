import os
import sys
import asyncio
from pathlib import Path
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent.parent
load_dotenv(ROOT_DIR / ".env")

MONGO_URL = os.environ.get("MONGO_URL")
DB_NAME = os.environ.get("DB_NAME", "aurelio")

if not MONGO_URL:
    print("Erro: MONGO_URL não encontrada no arquivo .env")
    sys.exit(1)

async def promote_user(email: str, role: str = "admin"):
    email_clean = email.strip().lower()
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DB_NAME]

    user = await db.users.find_one({"email": email_clean})
    if not user:
        print(f"[-] Usuário com e-mail '{email_clean}' não foi encontrado no banco de dados.")
        print("    Cadastre a conta primeiro no app e execute o script novamente.")
        return False

    user_id = str(user["_id"])
    now_iso = datetime.now(timezone.utc).isoformat()

    # 1. Atualiza o usuário com a role especificada
    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {"role": role, "is_superadmin": (role in ("admin", "superadmin")), "updated_at": now_iso}}
    )
    print(f"[+] Usuário {email_clean} promovido para role: '{role}'.")

    # 2. Atualiza/concede assinatura ilimitada do plano Mentor
    admin_sub = {
        "user_id": user_id,
        "plan_id": "mentor",
        "plan_name": "Aurélio Mentor (Admin Supremo)",
        "status": "active",
        "price": 0.0,
        "payment_method": "admin",
        "started_at": now_iso,
        "expires_at": "2099-12-31T23:59:59Z",
        "last_payment_at": now_iso,
        "canceled_at": None,
        "cancel_at_period_end": False,
        "daily_message_limit": 999999,
        "messages_used_today": 0,
        "usage_date": datetime.now().strftime("%Y-%m-%d"),
        "provider_payment_id": "admin-unlimited",
        "provider_subscription_id": "admin-unlimited",
        "updated_at": now_iso,
    }
    await db.subscriptions.update_one(
        {"user_id": user_id},
        {"$set": admin_sub},
        upsert=True
    )
    print(f"[+] Assinatura ilimitada (Mentor) ativada para {email_clean}.")
    client.close()
    return True

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Uso: python scripts/promote_admin.py <email> [role]")
        print("Exemplo: python scripts/promote_admin.py nickclipas@gmail.com admin")
        sys.exit(1)

    target_email = sys.argv[1]
    target_role = sys.argv[2] if len(sys.argv) > 2 else "admin"

    asyncio.run(promote_user(target_email, target_role))
