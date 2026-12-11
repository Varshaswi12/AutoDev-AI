from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel

class ProjectCreate(BaseModel):
    name: str
    prompt: str

class ProjectOut(BaseModel):
    id: int
    name: str
    prompt: str
    status: str
    architecture_plan: Optional[Any] = None
    workspace_path: Optional[str] = None
    preview_url: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
