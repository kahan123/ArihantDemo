import pandas as pd
import os

file_path = r"c:\ArihantAutoMobiles\JOLLY\NEW_ALL PARTS LIST PRICE & MRP LIST SHEET. UPDATE -16.08.2024.xlsx"

try:
    print(f"Attempting to read: {file_path}")
    if not os.path.exists(file_path):
        print("Error: File not found at path.")
        exit(1)

    xls = pd.ExcelFile(file_path)
    print("Sheet names:", xls.sheet_names)

    for sheet_name in xls.sheet_names:
        print(f"\n--- Sheet: {sheet_name} ---")
        df = pd.read_excel(xls, sheet_name=sheet_name, nrows=0) # Read 0 rows to get columns
        print("Columns:", list(df.columns))
        
except Exception as e:
    print(f"Error reading excel file: {e}")
