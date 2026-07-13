from io import BytesIO

import pandas as pd
from fastapi import APIRouter, File, HTTPException, UploadFile

from app.services.risk_engine import (
    analyze_individual_dataframe,
    analyze_individual_sample,
)
from app.services.couple_engine import (
    analyze_couple_dataframes,
    analyze_couple_sample,
)


router = APIRouter(prefix="/api/analyze", tags=["Analysis"])


@router.get("/individual/demo")
def analyze_demo_individual():
    try:
        return analyze_individual_sample()
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.post("/individual")
async def analyze_uploaded_individual(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        df = pd.read_csv(BytesIO(contents))
        return analyze_individual_dataframe(df)
    except Exception as error:
        raise HTTPException(status_code=400, detail=str(error))


@router.get("/couple/demo")
def analyze_demo_couple():
    try:
        return analyze_couple_sample()
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.post("/couple")
async def analyze_uploaded_couple(
    partner_a_file: UploadFile = File(...),
    partner_b_file: UploadFile = File(...)
):
    try:
        partner_a_contents = await partner_a_file.read()
        partner_b_contents = await partner_b_file.read()

        partner_a_df = pd.read_csv(BytesIO(partner_a_contents))
        partner_b_df = pd.read_csv(BytesIO(partner_b_contents))

        return analyze_couple_dataframes(partner_a_df, partner_b_df)

    except Exception as error:
        raise HTTPException(status_code=400, detail=str(error))