import pandas as pd
import json

file_path = r"c:\ArihantAutoMobiles\JOLLY\NEW_ALL PARTS LIST PRICE & MRP LIST SHEET. UPDATE -16.08.2024.xlsx"

keywords = ["MSWDC", "SLTB", "SSWD", "TBOLT"]

try:
    xls = pd.ExcelFile(file_path)
    
    for keyword in keywords:
        print(f"\n\n=== Searching for {keyword} ===")
        found = False
        
        # Check Sheet Names
        for sheet in xls.sheet_names:
            if keyword in sheet.upper() or (keyword == "MSWDC" and "MS" in sheet.upper()) or (keyword == "SSWD" and "SS" in sheet.upper()): 
                # Broadening search for MS/SS as they might be named differently e.g. "MS CLAMP"
                print(f"  Found potential sheet: {sheet}")
                df = pd.read_excel(xls, sheet_name=sheet)
                print("  Columns:", df.columns.tolist())
                # Print more rows to see data structure
                print("  First 20 rows:", json.dumps(df.head(20).values.tolist(), default=str))
                found = True
                
        if not found:
            # Check columns in all sheets
            for sheet in xls.sheet_names:
                df = pd.read_excel(xls, sheet_name=sheet)
                cols = [col for col in df.columns if keyword in str(col).upper()]
                if cols:
                    print(f"  Found columns in {sheet}: {cols}")
                    print(df[cols].head().to_string())

except Exception as e:
    print(f"Error: {e}")
