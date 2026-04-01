import os
import shutil
import csv
from pathlib import Path

def incorporate_new_fakes():
    project_root = Path(__file__).resolve().parents[2]
    data_dir = project_root / "data"
    new_fakes_src = Path(r"c:\Users\pavan\OneDrive\Desktop\New dfd project\DeepFakeDetection-main\ai gen images data")
    
    fake_dst = data_dir / "fake"
    
    # Copy images
    print(f"Copying new fake images to {fake_dst}...")
    new_files = [f for f in os.listdir(new_fakes_src) if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
    for f in new_files:
        # Sanitize filename (remove spaces and special chars if necessary, but here I'll just copy)
        # Using a prefix to avoid collisions
        dst_name = f"new_ai_{f.replace(' ', '_')}"
        shutil.copy2(new_fakes_src / f, fake_dst / dst_name)
    
    print(f"Copied {len(new_files)} new images.")
    
    # Update CSV (using the existing update_csv logic)
    real_dir = data_dir / "real"
    fake_dir = data_dir / "fake"
    
    data = []
    print("Re-scanning all images for data.csv...")
    real_files = [f for f in os.listdir(real_dir) if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
    for f in real_files:
        data.append({"images_id": Path(f).stem, "label": "real"})
        
    fake_files = [f for f in os.listdir(fake_dir) if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
    for f in fake_files:
        data.append({"images_id": Path(f).stem, "label": "fake"})
        
    csv_path = data_dir / "data.csv"
    with open(csv_path, 'w', newline='', encoding='utf-8') as csvfile:
        fieldnames = ['images_id', 'label']
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(data)
        
    print(f"Updated {csv_path} with {len(data)} total entries.")

if __name__ == "__main__":
    incorporate_new_fakes()
