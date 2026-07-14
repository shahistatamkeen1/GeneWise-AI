from sqlalchemy import Column, DateTime, Integer, String, Text
from sqlalchemy.sql import func

from app.database import Base


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(String, unique=True, index=True, nullable=False)
    report_type = Column(String, index=True, nullable=False)
    title = Column(String, nullable=False)
    source = Column(String, nullable=False)
    report_json = Column(Text, nullable=False)
    ai_explanation_json = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())