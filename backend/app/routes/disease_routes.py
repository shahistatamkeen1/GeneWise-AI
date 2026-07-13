from fastapi import APIRouter, HTTPException

from app.services.risk_engine import load_disease_rules


router = APIRouter(prefix="/api/diseases", tags=["Diseases"])


@router.get("/")
def get_diseases():
    return {
        "count": len(load_disease_rules()),
        "diseases": load_disease_rules()
    }


@router.get("/{disease_id}")
def get_disease_by_id(disease_id: str):
    diseases = load_disease_rules()

    for disease in diseases:
        if disease["id"] == disease_id:
            return disease

    raise HTTPException(status_code=404, detail="Disease not found")