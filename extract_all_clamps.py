import pandas as pd
import json
import re

file_path = r"c:\ArihantAutoMobiles\JOLLY\NEW_ALL PARTS LIST PRICE & MRP LIST SHEET. UPDATE -16.08.2024.xlsx"

# Mapping categories to potential sheet names or keywords
categories = {
    "MSWDC": ["MSWD", "M.S. WORM", "MILD STEEL"],
    "SLTB": ["SLTB", "SELF LOCKING"],
    "SSWD": ["SSWD", "SS CLAMP", "S.S.", "STAINLESS"],
    "TBOLT": ["TBOLT", "T-BOLT"],
    "VTB": ["VTB", "V-BAND"]
}

all_products = {}

try:
    xls = pd.ExcelFile(file_path)
    
    for category, keywords in categories.items():
        print(f"Processing {category}...")
        category_products = []
        
        # Find relevant sheets
        relevant_sheets = []
        for sheet in xls.sheet_names:
            if any(k in sheet.upper() for k in keywords):
                relevant_sheets.append(sheet)
        
        # If no sheet found, search columns
        if not relevant_sheets:
            print(f"  No sheet found for {category}, searching columns...")
            for sheet in xls.sheet_names:
                df = pd.read_excel(xls, sheet_name=sheet)
                if any(k in str(col).upper() for col in df.columns for k in keywords):
                    relevant_sheets.append(sheet)
                    print(f"  Found {category} in columns of {sheet}")
        
        print(f"  Sheets found: {relevant_sheets}")
        
        for sheet in relevant_sheets:
            df = pd.read_excel(xls, sheet_name=sheet)
            
            # Extraction Logic
            for index, row in df.iterrows():
                values = [str(v) for v in row.values if pd.notna(v)]
                
                price = None
                size = None
                part_no = None
                
                # Heuristic extraction
                for v in values:
                    # Clean value
                    v_clean = str(v).strip()
                    
                    # Check for Price
                    # Remove currency symbols or commas if any (though usually float in pandas)
                    # Check if it looks like a price (float > 10)
                    if v_clean.replace('.','',1).isdigit():
                        val_float = float(v_clean)
                        if val_float > 10 and val_float < 10000: # Reasonable price range
                             # Avoid picking up year or small integers
                             if price is None: # Pick first valid price
                                 price = val_float
                    
                    # Check for Part No / Size
                    # Usually alphanumeric
                    elif any(c.isdigit() for c in v_clean) and len(v_clean) > 2:
                        if not part_no:
                            part_no = v_clean
                        elif not size:
                            size = v_clean
                            
                if price and (part_no or size):
                    # Refine Size/PartNo assignment
                    final_size = size if size else part_no
                    final_part = part_no if size else "N/A"
                    
                    # Filter out obvious junk
                    if "TOTAL" in final_size.upper() or "AMOUNT" in final_size.upper():
                        continue
                        
                    category_products.append({
                        "part_no": final_part,
                        "size": final_size,
                        "price": price
                    })
        
        all_products[category] = category_products
        print(f"  Extracted {len(category_products)} items.")

    with open('clamps_data.json', 'w') as f:
        json.dump(all_products, f, indent=2)
    print("Successfully wrote clamps_data.json")

except Exception as e:
    print(f"Error: {e}")
