"""Treatment controller."""
from sqlalchemy.ext.asyncio import AsyncSession
from app.services.internal.treatment_service import treatment_service
from app.utils.response import success_response


class TreatmentController:
    async def get_treatment_plan(self, db: AsyncSession, scan_id: str, user_id: str):
        result = await treatment_service.get_treatment_plan(db, scan_id, user_id)
        return success_response(data=result)

    async def get_user_treatments(self, db: AsyncSession, user_id: str):
        result = await treatment_service.get_user_treatment_plans(db, user_id)
        return success_response(data=result)

treatment_controller = TreatmentController()
