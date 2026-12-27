
import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
OUTPUT_DIR = BASE_DIR / "outputs"

# Load anomaly results
df = pd.read_csv(OUTPUT_DIR / "anomaly_results.csv")

print("=" * 50)
print("INVESTIGATE ENRON - MODEL EVALUATION")
print("=" * 50)

# Count normal and anomalous employees
counts = df["anomaly_status"].value_counts()

print("\nAnomaly Distribution:")
print(counts)

# Calculate percentages
percentages = df["anomaly_status"].value_counts(normalize=True) * 100

print("\nPercentage Distribution:")
print(percentages.round(2))

# Bar chart
plt.figure(figsize=(8, 5))
counts.plot(kind="bar")
plt.title("Employee Anomaly Distribution")
plt.xlabel("Employee Status")
plt.ylabel("Number of Employees")
plt.xticks(rotation=0)
plt.tight_layout()

plt.savefig(OUTPUT_DIR / "anomaly_distribution.png")
plt.show()

# Pie chart
plt.figure(figsize=(7, 7))
counts.plot(kind="pie", autopct="%1.1f%%")
plt.title("Normal vs Anomalous Employees")
plt.ylabel("")

plt.savefig(OUTPUT_DIR / "anomaly_pie_chart.png")
plt.show()

print("\nEvaluation completed!")
print("Charts saved in outputs folder.")
