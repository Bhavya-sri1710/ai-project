import joblib
import numpy as np
import os

class PhishingDetector:
    def __init__(self):
        self.xgboost_model = self._load_model("xgboost_model.pkl")

    def _load_model(self, model_filename: str):
        model_path = os.path.join(os.path.dirname(__file__), '../../models', model_filename)
        try:
            return joblib.load(model_path)
        except FileNotFoundError:
            print(f"Model file not found at: {model_path}")
            return None

    def predict(self, features: dict):
        if not self.xgboost_model:
            # Fallback for when the model is not loaded
            return {"is_phishing": False, "confidence": 0.0, "threat_level": "Safe"}

        # Convert features to a NumPy array for prediction
        try:
            feature_array = np.array(list(features.values())).reshape(1, -1)

            # Use the real model to get prediction probabilities
            xgboost_pred_proba = self.xgboost_model.predict_proba(feature_array)
            # The confidence score for the 'phishing' class is the second column
            confidence_score = xgboost_pred_proba[0, 1]
        except Exception as e:
            print(f"Prediction failed: {e}")
            return {"is_phishing": False, "confidence": 0.0, "threat_level": "Safe"}

        # Define a threshold to classify the URL
        threat_level_threshold = 0.8
        is_phishing_threshold = 0.5

        is_phishing = bool(confidence_score > is_phishing_threshold)
        threat_level = "High" if confidence_score > threat_level_threshold else "Safe"

        return {
            "is_phishing": is_phishing,
            "confidence": float(confidence_score),
            "threat_level": threat_level
        }