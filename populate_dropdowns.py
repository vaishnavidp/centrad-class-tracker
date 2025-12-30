"""
Populate initial dropdown options for the Centrad system.
Run this script to add default schools, sections, topics, and kits.

Usage:
    python populate_dropdowns.py
"""

import os
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'centrad_project.settings')
django.setup()

from tracker.models import DropdownOption

def populate_dropdowns():
    """Populate all dropdown categories with initial data"""
    
    print("=" * 60)
    print("Populating Dropdown Options")
    print("=" * 60)
    
    # Schools
    schools = [
        ("npsKoramangala", "NPS Koramangala", 1),
        ("npsHsr", "NPS HSR", 2),
        ("npsIndiranagar", "NPS Indiranagar", 3),
        ("npsRajajinagar", "NPS Rajajinagar", 4),
        ("npsYeshwanthpur", "NPS Yeshwanthpur", 5),
    ]
    
    print("\n[SCHOOLS] Adding Schools...")
    for value, label, order in schools:
        obj, created = DropdownOption.objects.get_or_create(
            category='school',
            value=value,
            defaults={'label': label, 'order': order, 'is_active': True}
        )
        if created:
            print(f"  + Created: {label}")
        else:
            print(f"  * Exists: {label}")
    
    # Sections
    sections = [
        ("sectiona", "Section A", 1),
        ("sectionb", "Section B", 2),
        ("sectionc", "Section C", 3),
        ("sectiond", "Section D", 4),
        ("sectione", "Section E", 5),
    ]
    
    print("\n[SECTIONS] Adding Sections...")
    for value, label, order in sections:
        obj, created = DropdownOption.objects.get_or_create(
            category='section',
            value=value,
            defaults={'label': label, 'order': order, 'is_active': True}
        )
        if created:
            print(f"  + Created: {label}")
        else:
            print(f"  * Exists: {label}")
    
    # Topics
    topics = [
        ("topic1", "STEM Lab Experiment", 1),
        ("topic2", "Mathematics Workshop", 2),
        ("topic3", "Science Demonstration", 3),
        ("topic4", "Coding Exercise", 4),
        ("topic5", "Robotics Practice", 5),
        ("topic6", "Electronics & Circuits", 6),
        ("topic7", "3D Printing & Design", 7),
        ("topic8", "Physics Concepts", 8),
        ("topic9", "Chemistry Experiments", 9),
        ("topic10", "Biology Projects", 10),
    ]
    
    print("\n[TOPICS] Adding Topics...")
    for value, label, order in topics:
        obj, created = DropdownOption.objects.get_or_create(
            category='topic',
            value=value,
            defaults={'label': label, 'order': order, 'is_active': True}
        )
        if created:
            print(f"  + Created: {label}")
        else:
            print(f"  * Exists: {label}")
    
    # Kits
    kits = [
        ("kit1", "Kit Alpha - Basic Science", 1),
        ("kit2", "Kit Beta - Advanced Robotics", 2),
        ("kit3", "Kit Gamma - Electronics", 3),
        ("kit4", "Kit Delta - Chemistry Set", 4),
        ("kit5", "Kit Epsilon - Physics Tools", 5),
        ("kit6", "Kit Zeta - Coding Station", 6),
    ]
    
    print("\n[KITS] Adding Kits...")
    for value, label, order in kits:
        obj, created = DropdownOption.objects.get_or_create(
            category='kit',
            value=value,
            defaults={'label': label, 'order': order, 'is_active': True}
        )
        if created:
            print(f"  + Created: {label}")
        else:
            print(f"  * Exists: {label}")
    
    # Designations
    designations = [
        ("trainer", "Trainer", 1),
        ("senior_trainer", "Senior Trainer", 2),
        ("lead_trainer", "Lead Trainer", 3),
        ("coordinator", "Coordinator", 4),
        ("manager", "Manager", 5),
    ]
    
    print("\n[DESIGNATIONS] Adding Designations...")
    for value, label, order in designations:
        obj, created = DropdownOption.objects.get_or_create(
            category='designation',
            value=value,
            defaults={'label': label, 'order': order, 'is_active': True}
        )
        if created:
            print(f"  + Created: {label}")
        else:
            print(f"  * Exists: {label}")
    
    print("\n" + "=" * 60)
    print("[SUCCESS] Dropdown population complete!")
    print("=" * 60)
    print("\nYou can now:")
    print("1. Manage dropdowns at: http://127.0.0.1:8000/manage/dropdowns/")
    print("2. Add, edit, or remove options through the admin interface")
    print("3. The user forms will automatically use these options")
    print()

if __name__ == '__main__':
    try:
        populate_dropdowns()
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()

