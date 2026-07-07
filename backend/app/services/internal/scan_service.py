"""
Scan service — THE MOST CRITICAL FILE.
Orchestrates the full plant scan flow:
1. Receive image from frontend
2. Upload to Cloudinary
3. Call Plant.id API (async)
4. Call OpenWeatherMap with user coordinates (async, parallel)
5. Combine results and build Claude prompt
6. Call Claude API and parse treatment plan
7. Save scan + result + treatment plan to MySQL
8. Return structured response
"""

import asyncio
import json
from typing import Optional
from fastapi import BackgroundTasks

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.scan import Scan
from app.models.scan_result import ScanResult
from app.models.treatment_plan import TreatmentPlan
from app.models.treatment_step import TreatmentStep
from app.models.user import User
from app.models.user_preference import UserPreference
from app.services.external.plantid_service import plantid_service
from app.services.external.openai_service import openai_service
from app.services.external.climate_service import climate_service
from app.services.external.geocoding_service import geocoding_service
from app.services.external.cloudinary_service import cloudinary_service
from app.config.settings import get_settings
from app.utils.image import base64_to_bytes, compress_image, bytes_to_base64
from app.utils.prompt_builder import build_treatment_prompt
from app.utils.errors import BadRequestException, ExternalServiceException
from app.utils.logger import logger
from app.utils.pagination import paginate


class ScanService:
    """
    Core scan orchestration service.
    Handles the entire scan flow from image capture to treatment plan.
    """

    async def perform_scan(
        self,
        db: AsyncSession,
        user: User,
        image_base64: str,
        latitude: Optional[float] = None,
        longitude: Optional[float] = None,
        user_plant_id: Optional[str] = None,
        background_tasks: Optional[BackgroundTasks] = None,
    ) -> dict:
        """
        Full scan pipeline — the heart of the application.
        All external API calls run in parallel where possible.
        """
        settings = get_settings()

        # ── Step 1: Process image ────────────────────────
        logger.info(f"Starting scan for user {user.id}")
        image_bytes = base64_to_bytes(image_base64)
        compressed_bytes = compress_image(image_bytes)
        compressed_base64 = bytes_to_base64(compressed_bytes)

        # ── Step 2: Create scan record (pending) ─────────
        scan = Scan(
            user_id=user.id,
            user_plant_id=user_plant_id,
            image_url="",  # Will be updated after upload
            status="processing",
            latitude=latitude,
            longitude=longitude,
        )
        db.add(scan)
        await db.flush()

        try:
            # ── Step 3: Parallel async calls ─────────────
            tasks = []
            # Check if Cloudinary is configured
            if settings.CLOUDINARY_API_KEY and settings.CLOUDINARY_API_SECRET:
                logger.info("Uploading image to Cloudinary...")
                tasks.append(cloudinary_service.upload_image(compressed_bytes))
            else:
                logger.info("Cloudinary keys missing, saving to local uploads folder instead.")
                import os
                os.makedirs("uploads", exist_ok=True)
                local_path = f"uploads/{scan.id}.jpg"
                with open(local_path, "wb") as f:
                    f.write(compressed_bytes)
                # Ensure the url is pointing to the local static directory
                tasks.append(asyncio.create_task(asyncio.to_thread(lambda: {"url": f"http://localhost:8000/{local_path}", "public_id": scan.id})))

            # Add weather & geocoding if coordinates available
            if latitude and longitude:
                tasks.append(climate_service.get_weather(latitude, longitude))
                tasks.append(geocoding_service.reverse_geocode(latitude, longitude))
            else:
                # Add placeholders if no coordinates
                tasks.append(asyncio.create_task(asyncio.to_thread(lambda: None)))
                tasks.append(asyncio.create_task(asyncio.to_thread(lambda: None)))

            # Execute OpenAI and other tasks
            
            logger.info(f"Calling OpenAI {settings.OPENAI_MODEL} for identification and diagnosis...")
            
            # Run everything together
            results = await asyncio.gather(
                *tasks, 
                openai_service.identify_and_diagnose(compressed_bytes),
                return_exceptions=True
            )

            logger.info(f"Gathered {len(results)} results from external services")

            cloud_result = results[0]
            weather_result = results[1] if not isinstance(results[1], Exception) else None
            geo_result = results[2] if not isinstance(results[2], Exception) else None
            openai_result = results[3]

            if isinstance(openai_result, Exception):
                logger.error(f"OpenAI Vision failed: {openai_result}")
                scan.status = "failed"
                await db.flush()
                raise ExternalServiceException("OpenAI", str(openai_result))

            # Handle upload result
            if isinstance(cloud_result, Exception):
                logger.error(f"Cloudinary upload failed: {cloud_result}")
                # Fallback to base64 so user can see their image even without Cloudinary
                import base64
                img_b64 = base64.b64encode(compressed_bytes).decode('utf-8')
                scan.image_url = f"data:image/jpeg;base64,{img_b64}"
            else:
                scan.image_url = cloud_result.get("url", "")
                scan.image_public_id = cloud_result.get("public_id")

            # Handle weather result (parallel task)
            if weather_result:
                scan.temperature = weather_result.get("temperature")
                scan.humidity = weather_result.get("humidity")
                scan.season = weather_result.get("season")

            # Handle geocoding result (parallel task)
            if geo_result:
                scan.city = geo_result.get("city")
                scan.region = geo_result.get("region")

            # ── Step 4: Parse OpenAI results ─────────────
            id_data = openai_result.get("identification", {})
            health_data = openai_result.get("health", {})
            care_data = openai_result.get("care_requirements", {})
            diag_points = openai_result.get("diagnostic_points", [])

            # Create scan result
            scan_result = ScanResult(
                scan_id=scan.id,
                identified_plant_name=id_data.get("plant_name"),
                identified_scientific_name=id_data.get("scientific_name"),
                plant_confidence=id_data.get("confidence", 0.98),
                is_healthy=health_data.get("is_healthy", True),
                disease_name=health_data.get("disease_name"),
                disease_confidence=health_data.get("disease_confidence", 0.95),
                disease_severity=health_data.get("severity", "mild"),
                disease_description=", ".join(health_data.get("symptoms", [])),
                disease_cause=", ".join(health_data.get("remedies", [])),
                raw_api_response=json.dumps(openai_result),
                extra_data=json.dumps({
                    "care": care_data,
                    "care_advice": openai_result.get("care_advice", []),
                    "diagnostic_points": diag_points,
                    "symptoms": health_data.get("symptoms", []),
                    "remedies": health_data.get("remedies", []),
                    "prevention": health_data.get("prevention", [])
                })
            )
            db.add(scan_result)

            # ── Step 6: Finalize ─────────────────────────
            scan.status = "completed"
            await db.flush()
            await db.commit()

            logger.info(f"SUCCESS: OpenAI Scan completed for {scan_result.identified_plant_name}")

            return self._build_response(scan, scan_result, None)

        except ExternalServiceException:
            scan.status = "failed"
            await db.flush()
            raise
        except Exception as e:
            logger.error(f"Scan failed: {e}", exc_info=True)
            scan.status = "failed"
            await db.flush()
            raise BadRequestException(f"Scan processing failed: {str(e)}")

    async def _generate_treatment(
        self,
        db: AsyncSession,
        scan: Scan,
        plant_name: str,
        disease_name: str,
        severity: str,
        user: User,
        weather: Optional[dict],
        geo: Optional[dict],
    ) -> dict:
        """Generate treatment plan using Claude API."""
        try:
            # Get user preferences
            pref_result = await db.execute(
                select(UserPreference).where(UserPreference.user_id == user.id)
            )
            preferences = pref_result.scalar_one_or_none()

            # Build Claude prompt
            prompt = build_treatment_prompt(
                plant_name=plant_name,
                disease_name=disease_name,
                severity=severity,
                temperature=weather.get("temperature") if weather else None,
                humidity=weather.get("humidity") if weather else None,
                season=weather.get("season") if weather else None,
                city=geo.get("city") if geo else scan.city,
                region=geo.get("region") if geo else scan.region,
                plant_environment=preferences.plant_environment if preferences else None,
                soil_type=preferences.soil_type if preferences else None,
                has_pets=preferences.has_pets if preferences else None,
                has_children=preferences.has_children if preferences else None,
            )

            # Call OpenAI API
            treatment_data = await openai_service.generate_treatment_plan(prompt)

            # Save treatment plan to database
            treatment_plan = TreatmentPlan(
                scan_id=scan.id,
                plant_name=plant_name,
                disease_name=disease_name,
                severity=severity,
                overview=treatment_data.get("overview"),
                total_duration_weeks=treatment_data.get("total_duration_weeks"),
                environmental_adjustments=treatment_data.get("environmental_adjustments"),
                signs_of_recovery=treatment_data.get("signs_of_recovery"),
                escalation_triggers=treatment_data.get("escalation_triggers"),
                additional_notes=treatment_data.get("additional_notes"),
                raw_ai_response=treatment_data.get("raw_response"),
            )
            db.add(treatment_plan)
            await db.flush()

            # Save treatment steps
            steps = treatment_data.get("steps", [])
            for i, step_data in enumerate(steps):
                step = TreatmentStep(
                    treatment_plan_id=treatment_plan.id,
                    week_number=step_data.get("week_number", i + 1),
                    title=step_data.get("title", f"Step {i + 1}"),
                    description=step_data.get("description"),
                    dosage=step_data.get("dosage"),
                    frequency=step_data.get("frequency"),
                    application_method=step_data.get("application_method"),
                    timing=step_data.get("timing"),
                    priority=step_data.get("priority", "medium"),
                    order_index=i,
                )
                db.add(step)

            await db.flush()
            logger.info(f"Treatment plan generated for scan {scan.id}")

            return treatment_data

        except Exception as e:
            logger.error(f"Treatment plan generation failed: {e}")
            return None

    def _build_response(self, scan: Scan, result: ScanResult, treatment) -> dict:
        """Build the final scan response — shaped to match what the frontend expects."""
        response = {
            "id": scan.id,
            "image_url": scan.image_url,
            "status": scan.status,
            # Flat location fields (matches scan.city, scan.region in JS)
            "city": scan.city,
            "region": scan.region,
            "latitude": scan.latitude,
            "longitude": scan.longitude,
            # Flat climate fields (matches scan.temperature etc. in JS)
            "temperature": scan.temperature,
            "humidity": scan.humidity,
            "season": scan.season,
            # Nested result — matches scan.result.identified_plant_name etc.
            "result": {
                "identified_plant_name": result.identified_plant_name,
                "identified_scientific_name": result.identified_scientific_name,
                "plant_confidence": result.plant_confidence,
                "is_healthy": result.is_healthy,
                "disease_name": result.disease_name,
                "disease_confidence": result.disease_confidence,
                "disease_severity": result.disease_severity,
                "disease_cause": result.disease_cause,
                "disease_description": result.disease_description,
                "extra_data": result.extra_data,
            } if result else None,
            "treatment_plan": treatment,
            "created_at": scan.created_at.isoformat() if scan.created_at else None,
        }
        return response

    async def get_scan_history(
        self, db: AsyncSession, user_id: str, page: int = 1, page_size: int = 20
    ) -> dict:
        """Get user's scan history with pagination."""
        query = (
            select(Scan)
            .where(Scan.user_id == user_id)
            .options(selectinload(Scan.result))
            .order_by(Scan.created_at.desc())
        )

        items, total = await paginate(db, query, page, page_size)

        scans = []
        for scan in items:
            scans.append({
                "id": scan.id,
                "image_url": scan.image_url,
                "status": scan.status,
                "plant_name": scan.result.identified_plant_name if scan.result else None,
                "disease_name": scan.result.disease_name if scan.result else None,
                "disease_severity": scan.result.disease_severity if scan.result else None,
                "is_healthy": scan.result.is_healthy if scan.result else True,
                "created_at": scan.created_at.isoformat(),
            })

        return {"scans": scans, "total": total, "page": page, "page_size": page_size}

    async def get_scan_detail(self, db: AsyncSession, scan_id: str, user_id: str) -> dict:
        """Get detailed scan result including treatment plan."""
        result = await db.execute(
            select(Scan)
            .where(Scan.id == scan_id, Scan.user_id == user_id)
            .options(
                selectinload(Scan.result),
                selectinload(Scan.treatment_plan).selectinload(TreatmentPlan.steps),
            )
        )
        scan = result.scalar_one_or_none()

        if not scan:
            raise BadRequestException("Scan not found")

        response = {
            "id": scan.id,
            "image_url": scan.image_url,
            "status": scan.status,
            "city": scan.city,
            "region": scan.region,
            "temperature": scan.temperature,
            "humidity": scan.humidity,
            "season": scan.season,
            "created_at": scan.created_at.isoformat(),
            "result": None,
            "treatment_plan": None,
        }

        if scan.result:
            response["result"] = {
                "identified_plant_name": scan.result.identified_plant_name,
                "identified_scientific_name": scan.result.identified_scientific_name,
                "plant_confidence": scan.result.plant_confidence,
                "is_healthy": scan.result.is_healthy,
                "disease_name": scan.result.disease_name,
                "disease_confidence": scan.result.disease_confidence,
                "disease_severity": scan.result.disease_severity,
                "disease_cause": scan.result.disease_cause,
                "disease_description": scan.result.disease_description,
                "extra_data": scan.result.extra_data,
            }

        if scan.treatment_plan:
            tp = scan.treatment_plan
            response["treatment_plan"] = {
                "id": tp.id,
                "plant_name": tp.plant_name,
                "disease_name": tp.disease_name,
                "severity": tp.severity,
                "overview": tp.overview,
                "total_duration_weeks": tp.total_duration_weeks,
                "environmental_adjustments": tp.environmental_adjustments,
                "signs_of_recovery": tp.signs_of_recovery,
                "escalation_triggers": tp.escalation_triggers,
                "additional_notes": tp.additional_notes,
                "steps": [
                    {
                        "id": s.id,
                        "week_number": s.week_number,
                        "title": s.title,
                        "description": s.description,
                        "dosage": s.dosage,
                        "frequency": s.frequency,
                        "application_method": s.application_method,
                        "timing": s.timing,
                        "priority": s.priority,
                    }
                    for s in tp.steps
                ],
            }

        return response


# Singleton
scan_service = ScanService()
