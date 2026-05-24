from pydantic import BaseModel, Field
from typing import List, Optional
from enum import Enum

class SafetyLevel(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

class AuditStatus(str, Enum):
    APPROVED = "APPROVED"
    NEEDS_REVISION = "NEEDS_REVISION"
    REJECTED = "REJECTED"

class EligibilityCriteria(BaseModel):
    minimum_age_years: Optional[float] = Field(default=None, description="Minimum age allowed for trial participants.")
    maximum_age_years: Optional[float] = Field(default=None, description="Maximum age allowed for trial participants.")
    gender: str = Field(default="ALL", description="Gender criteria, e.g., MALE, FEMALE, ALL.")
    inclusion_criteria: List[str] = Field(default_factory=list, description="List of concrete inclusion conditions.")
    exclusion_criteria: List[str] = Field(default_factory=list, description="List of explicit exclusion conditions (e.g., chronic liver disease, prior malignancies).")

class DosingSchema(BaseModel):
    drug_name: str = Field(..., description="Name of the therapeutic agent or drug under test.")
    administration_route: str = Field(..., description="Route of administration, e.g., ORAL, INTRAVENOUS, SUBCUTANEOUS.")
    dosage_amount: str = Field(..., description="The amount of dose administered (e.g., 50mg, 5mg/kg).")
    frequency: str = Field(..., description="Dosing frequency, e.g., ONCE_DAILY, BID, EVERY_3_WEEKS.")
    cycle_length_days: Optional[int] = Field(default=None, description="Duration of a treatment cycle in days.")
    safety_monitoring_thresholds: List[str] = Field(default_factory=list, description="Rules for pausing or reducing dose (e.g., hold if AST/ALT > 3x ULN).")

class ClinicalTrialProtocol(BaseModel):
    trial_id: Optional[str] = Field(default=None, description="The official identifier (NCT number or protocol ID).")
    official_title: str = Field(..., description="The full technical title of the protocol.")
    phase: str = Field(..., description="Clinical Trial Phase, e.g., PHASE_I, PHASE_II, PHASE_III, PHASE_IV.")
    primary_objectives: List[str] = Field(..., description="List of primary clinical objectives or questions being researched.")
    target_sample_size: Optional[int] = Field(default=None, description="The planned cohort size or sample size of participants.")
    primary_endpoints: List[str] = Field(..., description="Primary endpoints or efficacy measures of the study.")
    secondary_endpoints: List[str] = Field(default_factory=list, description="Secondary endpoints or safety measures.")
    eligibility: EligibilityCriteria = Field(..., description="Extracted enrollment eligibility criteria.")
    dosing: List[DosingSchema] = Field(default_factory=list, description="The treatment regimens under test.")

class FDAComplianceFinding(BaseModel):
    regulation_id: str = Field(..., description="The FDA citation code or guidance paragraph ID (e.g., 21 CFR 50.20, FDA-2023-D-01).")
    finding_title: str = Field(..., description="Short descriptive title of the compliance finding.")
    severity: SafetyLevel = Field(..., description="Risk or severity classification (LOW, MEDIUM, HIGH, CRITICAL).")
    description: str = Field(..., description="Detailed explanation of the safety or compliance oversight.")
    missing_requirement: str = Field(..., description="What was missing or violated in the protocol according to the guidance.")
    recommended_correction: str = Field(..., description="Actionable recommendation on how the medical writer can resolve this issue.")

class ProtocolAuditReport(BaseModel):
    protocol_metadata: ClinicalTrialProtocol = Field(..., description="The extracted structured data of the protocol under review.")
    compliance_findings: List[FDAComplianceFinding] = Field(default_factory=list, description="Individual safety or regulatory audit findings.")
    compliance_score: int = Field(..., description="Overall compliance safety score from 0 (failed) to 100 (fully compliant).")
    status: AuditStatus = Field(..., description="Overall protocol recommendation status.")
    executive_summary: str = Field(..., description="A high-level synthesis of findings for medical directors and auditors.")
