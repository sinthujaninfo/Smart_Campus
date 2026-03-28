# Resource Catalog - Admin Features Quick Start

## 🎯 What's New

The Resource Catalog admin page now includes **Edit** and **Delete** buttons for managing resources.

---

## 📋 How to Use

### ✏️ Edit a Resource

```
1. Navigate to Resource Catalog (Admin page)
2. Find the resource you want to edit
3. Click the AMBER "Edit" button
4. The form opens with pre-filled data
5. Modify any fields:
   - Resource Name
   - Type (Lecture Hall, Lab, Meeting Room, Equipment)
   - Capacity (if applicable)
   - Location (if applicable)
   - Available From (time)
   - Available To (time)
   - Description
   - Status (Active/Inactive)
6. Click "Update Resource" to save
7. Success notification appears
8. Resource list refreshes automatically
```

### 🗑️ Delete a Resource

```
1. Find the resource you want to delete
2. Click the RED "Delete" button
3. Confirmation modal appears with warning
4. Review the message: "Are you sure you want to delete 
   this resource? This action cannot be undone."
5. Click "Delete" to confirm or "Cancel" to abort
6. If confirmed:
   - Success notification appears
   - Resource is removed from list
   - Page refreshes
```

### ➕ Add a New Resource (Existing Feature)

```
1. Click "+ Add Resource" button
2. Fill in all fields
3. Click "Create Resource"
4. Success notification appears
5. Resource added to list
```

---

## 🔐 Access Control

### Administrators See:
- ✏️ **Edit** button (Amber)
- 🗑️ **Delete** button (Red)
- ➕ **Add Resource** button
- 🔄 **Refresh** button

### Students See:
- 📖 Resource information only
- 📌 **Book Now** button (if resource is Active)
- No Edit/Delete access

---

## 🎨 Visual Guide

### Resource Card Layout (Admin View):
```
┌──────────────────────────────┐
│   [Resource Initials]         │ ← Header with avatar
├──────────────────────────────┤
│ Lecture Hall           ACTIVE │ ← Name & Status
│ Lecture Hall                  │ ← Type badge
│ 📍 Building A, Room 101       │ ← Location
│ 👥 Capacity: 50               │ ← Capacity
│ Modern lecture facility...    │ ← Description (truncated)
├──────────────────────────────┤
│ [Edit]      [Delete]          │ ← Action buttons (admin)
└──────────────────────────────┘
```

### Edit Form:
```
┌─────────────────────────────────────┐
│ Edit Resource                       │ ← Title changes based on action
├─────────────────────────────────────┤
│ Resource Name:  [_____________]    │
│ Type:           [Dropdown ↓]        │
│ Capacity:       [30______]          │
│ Location:       [Building A___]    │
│ Available From: [08:00]             │
│ Available To:   [18:00]             │
│ Description:    [Multi-line_____]  │
│                 [text box..._]      │
├─────────────────────────────────────┤
│ [Update Resource]  [Cancel]         │ ← Submit button changes
└─────────────────────────────────────┘
```

### Delete Confirmation Modal:
```
┌──────────────────────────────────────┐
│ Delete Resource                      │
├──────────────────────────────────────┤
│ Are you sure you want to delete      │
│ this resource? This action cannot    │
│ be undone.                           │
├──────────────────────────────────────┤
│ [Cancel]           [Delete]          │
└──────────────────────────────────────┘
```

---

## 📢 Notifications

### Success Messages:
- ✅ "Resource updated successfully."
- ✅ "Resource added successfully."
- ✅ "Resource deleted successfully."

### Error Messages:
- ❌ "Failed to update resource."
- ❌ "Failed to add resource."
- ❌ "Failed to delete resource."
- ❌ "Only admin can add resources."

---

## ⚙️ Technical Details

### API Endpoints Used:

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/resources` | Fetch all resources |
| POST | `/api/resources` | Create new resource |
| PUT | `/api/resources/{id}` | Update resource |
| DELETE | `/api/resources/{id}` | Delete resource |

### Required Permissions:
- Admin role required for Edit/Delete
- Backend validates authorization

### Data Persistence:
- MongoDB stores all changes
- Timestamps updated automatically
- Cascading effects handled

---

## 🐛 Troubleshooting

### Edit button not working?
- Check if you're logged in as administrator
- Verify backend is running on port 8080
- Check browser console for errors

### Delete confirmation not showing?
- Ensure modals are not hidden by CSS
- Check browser's popup settings
- Verify z-index values in stylesheet

### Changes not saving?
- Verify admin authentication token
- Check network requests in browser DevTools
- Ensure backend endpoints are implemented
- Check MongoDB connection

---

## 🔄 Backend Integration Required

For full functionality, ensure your backend has:

```java
// Update resource
PUT /api/resources/{id}
- Body: ResourceDTO with updated fields
- Returns: Updated resource or error

// Delete resource  
DELETE /api/resources/{id}
- Returns: Success message or error
```

Both endpoints should:
- ✅ Require @PreAuthorize("hasRole('ADMIN')")
- ✅ Handle missing resources (404)
- ✅ Validate input data
- ✅ Update MongoDB documents
- ✅ Return appropriate HTTP status codes

---

## 💡 Tips & Tricks

1. **Quick Edit**: Click Edit, change just the field you need
2. **Mass Update**: Edit multiple resources one by one
3. **Status Toggle**: Use Edit to switch resource between Active/Inactive
4. **Description**: Use description for special notes about resources
5. **Cancel Anytime**: Click Cancel or refresh page to discard changes

---

## 🚀 What's Next?

Planned enhancements:
- [ ] Bulk operations (edit/delete multiple)
- [ ] Undo functionality
- [ ] Resource history tracking
- [ ] Resource cloning
- [ ] Advanced filtering
- [ ] Export functionality

---

## ❓ FAQ

**Q: Can I edit a resource while it's booked?**  
A: Yes, you can edit resources at any time. Students' existing bookings remain valid.

**Q: What happens if I delete a resource with active bookings?**  
A: Delete succeeds; existing bookings may need reassignment (handle in backend).

**Q: Can I undo a deletion?**  
A: Not currently. Always confirm before deleting.

**Q: Can students see edit/delete buttons?**  
A: No, these buttons are admin-only and hidden for students.

**Q: How long do notifications stay visible?**  
A: Toast notifications typically disappear after 3-4 seconds.

---

For more information, see: `RESOURCE_MANAGEMENT_FEATURES.md`
