import pandas as pd
from xgboost import XGBClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
import joblib
import os
import numpy as np

# Load your real dataset from a CSV file. Make sure this file exists in your project root.
try:
    # The on_bad_lines='skip' parameter handles rows with too many or too few columns
    data = pd.read_csv('phishing_dataset.csv', encoding='latin1', on_bad_lines='skip')
    print("Dataset loaded successfully.")
except FileNotFoundError:
    print("Error: 'phishing_dataset.csv' not found. Please place your real dataset file in the project root.")
    exit()

# Identify the feature columns (X) and the label column (y)
# These names now match the header row of your provided data.
features_list = [
    'URLLength',
    'DomainLength',
    'NoOfSubDomain',
    'TLDLength',
    'NoOfLettersInURL',
    'LetterRatioInURL',
    'NoOfDegitsInURL',
    'DegitRatioInURL',
    'NoOfEqualsInURL',
    'NoOfQMarkInURL',
    'NoOfAmpersandInURL',
    'NoOfOtherSpecialCharsInURL',
    'SpacialCharRatioInURL',
    'IsHTTPS'
]
label_column = 'label'

# Ensure the columns exist in your dataset
if not all(col in data.columns for col in features_list):
    print("Error: Dataset is missing required feature columns. Please check your CSV file.")
    exit()

if label_column not in data.columns:
    print("Error: Dataset is missing the 'label' column.")
    exit()

# Drop any rows with missing values to prevent errors
data = data.dropna(subset=features_list + [label_column])

X = data[features_list]
y = data[label_column]

# Split data into training and testing sets
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Create and train the XGBoost model
model = XGBClassifier(n_estimators=100, learning_rate=0.1, random_state=42)
model.fit(X_train, y_train)

# Evaluate model performance on the test set
y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)
print(f"Model accuracy on test set: {accuracy:.2f}")

# Ensure the 'models' directory exists and save the trained model
models_dir = 'models'
if not os.path.exists(models_dir):
    os.makedirs(models_dir)

joblib.dump(model, os.path.join(models_dir, 'xgboost_model.pkl'))
print("XGBoost model trained and saved to models/xgboost_model.pkl")