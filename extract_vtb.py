import pandas as pd
import json

file_path = r"c:\ArihantAutoMobiles\JOLLY\NEW_ALL PARTS LIST PRICE & MRP LIST SHEET. UPDATE -16.08.2024.xlsx"

try:
    # Read the file - assuming data might be in the first sheet or a specific one. 
    # Based on previous output, let's check all sheets for "VTB" in columns or values.
    xls = pd.ExcelFile(file_path)
    
    found_data = False
    
    # Check sheet names first
    for sheet in xls.sheet_names:
        if "VTB" in sheet.upper():
            print(f"--- Found VTB Sheet: {sheet} ---")
            df = pd.read_excel(xls, sheet_name=sheet)
            
            products = []
            for index, row in df.iterrows():
                # Convert row to list to easily check values
                values = [str(v) for v in row.values if pd.notna(v)]
                
                # Heuristic: Look for a row with a price-like number and a size-like string
                # Price is usually > 100
                # Size usually has digits
                
                price = None
                size = None
                part_no = None
                
                for v in values:
                    if v.replace('.','',1).isdigit():
                        val_float = float(v)
                        if val_float > 50: # Assuming price > 50
                            price = val_float
                    elif any(c.isdigit() for c in v):
                        if not part_no:
                            part_no = v # First alphanumeric is likely part no
                        else:
                            size = v # Second might be size
                            
                if price and (size or part_no):
                    products.append({
                        "part_no": part_no,
                        "size": size if size else part_no, # Fallback
                        "price": price
                    })
            
            with open('vtb_data.json', 'w') as f:
                json.dump(products, f, indent=2)
            print("Successfully wrote vtb_data.json")
            found_data = True
            break
            
    if not found_data:
        # Check columns in all sheets
        for sheet in xls.sheet_names:
            df = pd.read_excel(xls, sheet_name=sheet)
            vtb_cols = [col for col in df.columns if "VTB" in str(col).upper()]
            
            if vtb_cols:
                print(f"--- Found VTB Columns in {sheet} ---")
                # Print the VTB columns and maybe the one before it (usually Size)
                # Assuming structure: Size | VTB Price
                
                # Let's try to find a "Size" column or similar
                size_col = next((col for col in df.columns if "SIZE" in str(col).upper()), None)
                
                cols_to_print = []
                if size_col: cols_to_print.append(size_col)
                cols_to_print.extend(vtb_cols)
                
                print(df[cols_to_print].dropna(how='all').to_string())


except Exception as e:
    print(f"Error: {e}")
