"""
Treatment service — manages treatment plans.
"""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.treatment_plan import TreatmentPlan
from app.models.scan import Scan
from app.utils.errors import NotFoundException
from app.utils.logger import logger


class TreatmentService:
    async def get_treatment_plan(self, db: AsyncSession, scan_id: str, user_id: str) -> dict:
        result = await db.execute(
            select(TreatmentPlan)
            .join(Scan, Scan.id == TreatmentPlan.scan_id)
            .where(TreatmentPlan.scan_id == scan_id, Scan.user_id == user_id)
            .options(selectinload(TreatmentPlan.steps))
        )
        plan = result.scalar_one_or_none()
        if not plan:
            raise NotFoundException("Treatment plan not found")

        return {
            "id": plan.id, "scan_id": plan.scan_id, "plant_name": plan.plant_name,
            "disease_name": plan.disease_name, "severity": plan.severity,
            "overview": plan.overview, "total_duration_weeks": plan.total_duration_weeks,
            "environmental_adjustments": plan.environmental_adjustments,
            "signs_of_recovery": plan.signs_of_recovery,
            "escalation_triggers": plan.escalation_triggers,
            "additional_notes": plan.additional_notes,
            "steps": [
                {"id": s.id, "week_number": s.week_number, "title": s.title,
                 "description": s.description, "dosage": s.dosage,
                 "frequency": s.frequency, "application_method": s.application_method,
                 "timing": s.timing, "priority": s.priority}
                for s in plan.steps
            ],
            "created_at": plan.created_at.isoformat(),
        }

    async def get_user_treatment_plans(self, db: AsyncSession, user_id: str) -> list:
        result = await db.execute(
            select(TreatmentPlan).join(Scan).where(Scan.user_id == user_id)
            .options(selectinload(TreatmentPlan.steps))
            .order_by(TreatmentPlan.created_at.desc())
        )
        plans = result.scalars().all()
        return [
            {
                "id": p.id, "scan_id": p.scan_id, "plant_name": p.plant_name,
                "disease_name": p.disease_name, "severity": p.severity,
                "overview": p.overview, "total_duration_weeks": p.total_duration_weeks,
                "environmental_adjustments": p.environmental_adjustments,
                "signs_of_recovery": p.signs_of_recovery,
                "escalation_triggers": p.escalation_triggers,
                "created_at": p.created_at.isoformat(),
                "steps": [
                    {"id": s.id, "week_number": s.week_number, "title": s.title,
                     "description": s.description, "dosage": s.dosage,
                     "frequency": s.frequency, "application_method": s.application_method,
                     "timing": s.timing, "priority": s.priority}
                    for s in p.steps
                ],
            }
            for p in plans
        ]

treatment_service = TreatmentService()
