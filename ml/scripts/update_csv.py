import os
import csv
from pathlib import Path

def update_csv():
    project_root = Path(__file__).resolve().parents[2]
    data_dir = project_root / "data"
    
    real_dir = data_dir / "real"
    fake_dir = data_dir / "fake"
    
    data = []
    
    print("Scanning real images...")
    real_files = [f for f in os.listdir(real_dir) if f.endswith(".jpg")]
    for f in real_files:
        data.append({"images_id": Path(f).stem, "label": "real"})
        
    print("Scanning fake images...")
    fake_files = [f for f in os.listdir(fake_dir) if f.endswith(".jpg")]
    for f in fake_files:
        data.append({"images_id": Path(f).stem, "label": "fake"})
        
    csv_path = data_dir / "data.csv"
    with open(csv_path, 'w', newline='') as csvfile:
        fieldnames = ['images_id', 'label']
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(data)
        
    print(f"Updated {csv_path} with {len(data)} entries ({len(real_files)} real, {len(fake_files)} fake).")

if __name__ == "__main__":
    update_csv()
