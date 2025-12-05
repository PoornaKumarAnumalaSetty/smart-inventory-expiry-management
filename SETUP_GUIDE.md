# Smart Inventory Management System - Setup Guide

## ✅ Issues Fixed

### 1. **Backend Compilation Error - RESOLVED**
**Problem:** Java 25 incompatibility with Maven compiler plugin
**Solution:** 
- Updated `maven-compiler-plugin` to version 3.14.0
- Added explicit Java 17 source/target configuration
- Created missing `BackendApplication.java` main class

**To run the backend:**
```powershell
# Set Java 17 as the active version
$env:JAVA_HOME = "C:\Program Files\Java\jdk-17"
$env:PATH = "C:\Program Files\Java\jdk-17\bin;$env:PATH"

# Run the backend
cd backend
mvn spring-boot:run
```

### 2. **TailwindCSS Configuration Error - RESOLVED**
**Problem:** TailwindCSS v4 compatibility issues
**Solution:**
- Removed obsolete `tailwind.config.js`
- Updated CSS to use `@import "tailwindcss"` syntax
- Converted all `@apply` directives to standard CSS
- Maintained all glassmorphism effects and premium styling

### 3. **Manual Item Entry - IMPLEMENTED**
**New Feature:** Add items manually through a form
**Location:** Inventory page → "Add Item" button

**Features:**
- Comprehensive form with all item fields
- Category dropdown with predefined options
- Unit selection (pcs, kg, L, etc.)
- Date pickers for purchase and expiry dates
- Real-time validation
- Success/error feedback
- Auto-refresh inventory list after adding

### 4. **CSV Import/Export - ENHANCED**
**Location:** Import/Export page

**Improvements:**
- Better file validation
- Loading states during upload/download
- Success/error messages with icons
- CSV template download feature
- Automatic page refresh after import
- Improved UI with better instructions

## 📋 How to Use

### Adding Items Manually

1. Navigate to **Inventory** page
2. Click **"Add Item"** button (top right)
3. Fill in the form:
   - **Required fields:** Name, Category, Quantity
   - **Optional fields:** Unit, Purchase Date, Expiry Date, Location, Notes, Barcode, Image URL
4. Click **"Add Item"** to save
5. Item appears in the inventory table immediately

### Importing Items via CSV

1. Navigate to **Import / Export** page
2. Click **"Download Template"** to get a sample CSV file
3. Fill in your data following the template format
4. Click **"Select CSV File"** and choose your file
5. Click **"Upload CSV"** to import
6. Page will refresh automatically showing new items

**CSV Format:**
```
name,category,quantity,unit,purchaseDate,expiryDate,location,notes,barcode,imageUrl
Fresh Milk,Dairy,2,L,2025-12-01,2025-12-10,Refrigerator,Organic milk,,
Bread,Bakery,1,pcs,2025-12-04,2025-12-06,Pantry,Whole wheat,,
```

### Exporting Inventory

1. Navigate to **Import / Export** page
2. Click **"Download CSV"** button
3. File downloads as `inventory_YYYY-MM-DD.csv`

## 🚀 Running the Application

### Frontend (Already Running)
```powershell
cd frontend
npm run dev
# Access at: http://localhost:5173
```

### Backend
```powershell
# IMPORTANT: Use Java 17
$env:JAVA_HOME = "C:\Program Files\Java\jdk-17"
$env:PATH = "C:\Program Files\Java\jdk-17\bin;$env:PATH"

cd backend
mvn spring-boot:run
# Runs on: http://localhost:8080
```

## 📦 New Files Created

1. **Backend:**
   - `BackendApplication.java` - Main Spring Boot application class

2. **Frontend:**
   - `AddItemForm.jsx` - Form component for manual item entry
   - Updated `InventoryList.jsx` - Added "Add Item" button and form integration
   - Updated `ImportExport.jsx` - Enhanced with better UX and template download

## 🎯 Features Summary

✅ **Manual Item Entry** - Add items through an intuitive form
✅ **CSV Import** - Bulk import with template download
✅ **CSV Export** - Download inventory as CSV
✅ **Search & Filter** - Search items by name or category
✅ **Expiry Warnings** - Visual indicators for items expiring soon
✅ **Delete Items** - Remove items from inventory
✅ **Glassmorphism UI** - Premium, modern design
✅ **Responsive Design** - Works on all screen sizes

## 🔧 System Requirements

- **Java:** Version 17 (JDK 17)
- **Node.js:** Version 14+ 
- **PostgreSQL:** Running on localhost:5432
- **Database:** `smartinventory` database created
- **Maven:** Version 3.6+

## 📝 Notes

- Always use **Java 17** for the backend (not Java 25)
- Frontend uses **TailwindCSS v4** (different syntax than v3)
- All API calls require authentication (JWT token)
- CSV import automatically associates items with logged-in user
- Expiry date warnings show for items expiring within 7 days

## 🐛 Troubleshooting

**Backend won't start:**
```powershell
# Verify Java version
java -version  # Should show 17.x.x

# If showing Java 25, set Java 17:
$env:JAVA_HOME = "C:\Program Files\Java\jdk-17"
$env:PATH = "C:\Program Files\Java\jdk-17\bin;$env:PATH"
```

**CSV Import fails:**
- Check CSV format matches template
- Ensure all required columns are present
- Verify you're logged in
- Check backend is running

**Items not appearing:**
- Refresh the page
- Check browser console for errors
- Verify backend connection (http://localhost:8080)
