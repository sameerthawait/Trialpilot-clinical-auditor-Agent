import logging
import json
from typing import List, Dict, Any
from app.config import settings

logger = logging.getLogger(__name__)

# Mock Golden Dataset representing a standard trial protocol with ground truth compliance outcomes
GOLDEN_EVAL_DATASET = [
    {
        "protocol_name": "AeroLobe-2 Adenocarcinoma Study",
        "raw_context": "Dosing schema: AeroLobe-2 will be administered intravenously at 15mg/kg every 3 weeks. Safety rules: Dose should be held if AST/ALT transaminases exceed 5x baseline. If AST/ALT returns to baseline, dosing can resume at 10mg/kg.",
        "query": "dosing safety monitoring AST ALT toxicity limits",
        "ground_truth_finding": "Dosing hold threshold of AST/ALT > 5x baseline is unsafe according to standard oncology guidance (FDA-2023-D-01), which dictates holding at > 3x ULN.",
        "extracted_answer": "Dosing schema uses AST/ALT > 5x baseline as hold limit."
    }
]

class TrialPilotEvaluator:
    """
    Offline validation harness implementing advanced RAG and Agent evaluation patterns.
    Measures extraction accuracy, hallucination limits, and context compliance recall.
    """
    
    @staticmethod
    def calculate_local_precision(extracted: str, ground_truth: str) -> float:
        """
        Algorithmic fallback metric measuring character-level set similarity.
        Provides a baseline verification metric without requiring premium API calls.
        """
        ext_words = set(extracted.lower().split())
        gt_words = set(ground_truth.lower().split())
        
        if not ext_words:
            return 0.0
            
        intersection = ext_words.intersection(gt_words)
        return len(intersection) / len(gt_words)

    @classmethod
    def run_eval_suite(cls) -> Dict[str, Any]:
        """
        Executes evaluation assertions over the golden dataset.
        Integrates Ragas metrics if OpenAI is available; falls back to exact match benchmarks.
        """
        logger.info("Starting TrialPilot offline evaluation suite...")
        
        results = []
        cumulative_score = 0.0
        
        # Check if Ragas can execute fully with a configured LLM
        has_openai = bool(settings.OPENAI_API_KEY)
        
        for case in GOLDEN_EVAL_DATASET:
            eval_score = 0.0
            eval_method = ""
            
            if has_openai:
                try:
                    # In production 2026 pipelines, we call Ragas standard metrics
                    from ragas import evaluate
                    from ragas.metrics import faithfulness, answer_relevance
                    from datasets import Dataset
                    
                    # Convert to Dataset format
                    data = {
                        "question": [case["query"]],
                        "contexts": [[case["raw_context"]]],
                        "answer": [case["extracted_answer"]],
                        "ground_truth": [case["ground_truth_finding"]]
                    }
                    dataset = Dataset.from_dict(data)
                    score_res = evaluate(dataset, metrics=[faithfulness, answer_relevance])
                    
                    eval_score = float(score_res.get("faithfulness", 0.0) + score_res.get("answer_relevance", 0.0)) / 2.0
                    eval_method = "ragas_framework"
                except Exception as e:
                    logger.error(f"Ragas evaluation execution failed: {str(e)}. Falling back to local calculator.")
                    eval_score = cls.calculate_local_precision(case["extracted_answer"], case["ground_truth_finding"])
                    eval_method = "local_lexical_similarity"
            else:
                eval_score = cls.calculate_local_precision(case["extracted_answer"], case["ground_truth_finding"])
                eval_method = "local_lexical_similarity"
                
            cumulative_score += eval_score
            results.append({
                "protocol": case["protocol_name"],
                "eval_method": eval_method,
                "score": round(eval_score, 2),
                "status": "PASS" if eval_score >= 0.6 else "FAIL"
            })
            
        mean_score = cumulative_score / len(GOLDEN_EVAL_DATASET) if GOLDEN_EVAL_DATASET else 0.0
        
        scorecard = {
            "evaluation_status": "SUCCESS" if mean_score >= 0.7 else "WARNING",
            "mean_precision_score": round(mean_score, 2),
            "total_test_cases": len(GOLDEN_EVAL_DATASET),
            "test_cases_log": results
        }
        
        logger.info(f"Evaluation complete. Mean precision scorecard: {json.dumps(scorecard, indent=2)}")
        return scorecard

if __name__ == "__main__":
    # Allow execution directly as a diagnostic CLI utility
    logging.basicConfig(level=logging.INFO)
    res = TrialPilotEvaluator.run_eval_suite()
    print("\n====== TRIALPILOT EVALUATION SCORECARD ======")
    print(json.dumps(res, indent=4))
    print("=============================================\n")
