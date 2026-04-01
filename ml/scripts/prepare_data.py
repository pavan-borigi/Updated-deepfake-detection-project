import os
import shutil
import csv
from pathlib import Path

def prepare_data():
    project_root = Path(__file__).resolve().parents[2]
    data_dir = project_root / "data"
    archive_dir = Path(r"c:\Users\pavan\OneDrive\Desktop\New dfd project\DeepFakeDetection-main\archive (9)\real_and_fake_face")
    
    real_src = archive_dir / "training_real"
    fake_src = archive_dir / "training_fake"
    
    real_dst = data_dir / "real"
    fake_dst = data_dir / "fake"
    
    # Ensure directories exist
    real_dst.mkdir(parents=True, exist_ok=True)
    fake_dst.mkdir(parents=True, exist_ok=True)
    
    print(f"Copying real images to {real_dst}...")
    real_files = [f for f in os.listdir(real_src) if f.endswith(".jpg")]
    for i, f in enumerate(real_files):
        shutil.copy2(real_src / f, real_dst / f)
        if (i+1) % 100 == 0:
            print(f"  Copied {i+1}/{len(real_files)} real images")
            
    print(f"Copying fake images to {fake_dst}...")
    fake_files = [f for f in os.listdir(fake_src) if f.endswith(".jpg")]
    for i, f in enumerate(fake_files):
        shutil.copy2(fake_src / f, fake_dst / f)
        if (i+1) % 100 == 0:
            print(f"  Copied {i+1}/{len(fake_files)} fake images")
            
    # Create CSV
    csv_path = data_dir / "data.csv"
    with open(csv_path, 'w', newline='') as csvfile:
        fieldnames = ['images_id', 'label']
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()
        for f in real_files:
            writer.writerow({"images_id": Path(f).stem, "label": "real"})
        for f in fake_files:
            writer.writerow({"images_id": Path(f).stem, "label": "fake"})
            
    print(f"Saved {len(real_files) + len(fake_files)} entries to {csv_path}")

if __name__ == "__main__":
    prepare_data()
