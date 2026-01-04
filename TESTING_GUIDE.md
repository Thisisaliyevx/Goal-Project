# Testing Guide - Goal Project

## Quick Start Testing

### 1. Authentication Flow
```
1. Open the app → Should redirect to /auth
2. Click "Sign up" → Enter email, password, name
3. Create account → Should redirect to dashboard
4. Logout → Click logout in sidebar
5. Login → Enter credentials → Should return to dashboard
```

### 2. Goal → Milestone → Task Flow
```
1. Dashboard → Click "Planner" in sidebar
2. Click "Add Goal" button
   - Enter: "Launch Product" (title)
   - Set: Year 2026, Due date: Dec 31, 2026
   - Status: IN_PROGRESS
   - Save
3. Click chevron to expand goal
4. Click "Add Milestone" in goal card
   - Enter: "Complete MVP" (title)
   - Set: Due date in March 2026
   - Status: IN_PROGRESS
   - Save
5. Click chevron to expand milestone
6. Click "Add Task" in milestone card
   - Enter: "Design login page" (title)
   - Priority: High (2)
   - Status: TODO
   - Due date: Today
   - Start time: 09:00
   - End time: 11:00
   - Save
7. Verify task appears in milestone card
```

### 3. Kanban Board Testing
```
1. In Planner page → Click "Kanban Board" tab
2. Should see 3 columns: TODO, IN_PROGRESS, DONE
3. Find "Design login page" task in TODO column
4. Drag it to IN_PROGRESS column
5. Verify status updates (check count badge)
6. Drag it to DONE column
7. Verify status updates again
8. Filter by milestone using dropdown
9. Verify only tasks from selected milestone appear
```

### 4. Calendar Month View Testing
```
1. Click "Calendar" in sidebar
2. Should show current month view
3. Click on today's date (empty cell)
4. Task dialog should open with today pre-filled
5. Create a simple task
6. Verify small event block appears on calendar
7. Click the event block
8. Should open edit dialog
9. Navigate months using Previous/Next buttons
10. Click "Today" to return to current date
```

### 5. Calendar Week View Testing
```
1. In Calendar page → Click "Week" tab
2. Should show current week with time slots
3. Find the task created earlier (09:00-11:00)
4. Drag the event to a different time slot (e.g., 14:00)
5. Drop it → Verify time updates
6. Drag to a different day → Verify date updates
7. Create new event by clicking empty time slot
8. Verify current time indicator (red line) if today
```

### 6. Calendar Day View Testing
```
1. In Calendar page → Click "Day" tab
2. Should show today with hourly breakdown
3. All events for today should be visible
4. Drag event to different time
5. Click empty slot to create new event
6. Navigate days using Previous/Next buttons
```

### 7. Recurring Tasks Testing
```
1. Create a new task
2. Set recurrence: Daily
3. Set recurrence end date: 7 days from now
4. Save
5. Go to Calendar Week view
6. Verify 7 instances of the task appear
7. Click one instance → Edit → Verify it's a recurring task
```

### 8. Milestone Filtering in Calendar
```
1. In Calendar page (any view)
2. Look at right sidebar "Filter by Milestone"
3. Click "All Milestones" (should be selected)
4. Click a specific milestone name
5. Verify calendar only shows tasks from that milestone
6. Click another milestone
7. Verify calendar updates to show those tasks
8. Click "All Milestones" again
9. Verify all tasks appear
```

### 9. Priority and Status Testing
```
1. Create 4 tasks with different priorities:
   - Low (0) - Blue badge
   - Medium (1) - Yellow badge
   - High (2) - Orange badge
   - Urgent (3) - Red badge
2. View in Planner → Verify colors
3. View in Kanban → Verify colors
4. View in Calendar → Verify colors
5. Test "Mark as Done" quick action
6. Verify status updates across all views
```

### 10. Dashboard Overview Testing
```
1. Create several tasks with different statuses
2. Go to Dashboard
3. Verify "Active Tasks" count (IN_PROGRESS)
4. Mark a task as DONE today
5. Refresh dashboard
6. Verify "Completed Today" count increases
7. Check goal progress bars
8. Click on a goal progress card
9. Verify navigation to Planner
```

## Expected Behaviors

### ✅ Data Persistence
- All changes should persist after page refresh
- Tasks should maintain their status after drag-drop
- Calendar events should maintain their times after drag-drop
- Recurring tasks should expand properly

### ✅ Visual Feedback
- Toast notifications on all CRUD operations
- Loading states on buttons during API calls
- Hover effects on interactive elements
- Drag indicators (opacity, ring) during drag operations
- Status badges with correct colors

### ✅ Navigation
- Sidebar navigation works on all pages
- Protected routes redirect to /auth if not logged in
- Breadcrumb shows current page
- All links and buttons navigate correctly

### ✅ Forms
- Required field validation
- Date pickers work properly
- Time pickers accept HH:mm format
- All Day toggle disables time pickers
- Recurrence fields appear when pattern selected

### ✅ Real-time Updates
- Kanban board updates immediately after drag
- Calendar updates immediately after drag
- Task counts update in real-time
- Progress bars reflect current state

## Common Issues to Check

### 🔍 Authentication
- [ ] Can register new account
- [ ] Can login with credentials
- [ ] Can logout successfully
- [ ] Protected routes work
- [ ] Session persists on refresh

### 🔍 Data Loading
- [ ] Goals load on dashboard
- [ ] Milestones load when goal expanded
- [ ] Tasks load when milestone expanded
- [ ] Calendar events load in all views
- [ ] Skeleton loaders appear during fetch

### 🔍 CRUD Operations
- [ ] Can create goals/milestones/tasks
- [ ] Can edit goals/milestones/tasks
- [ ] Can delete goals/milestones/tasks
- [ ] Cascading deletes work properly
- [ ] Toast notifications appear

### 🔍 Calendar Functionality
- [ ] Month view shows all events
- [ ] Week view shows events at correct times
- [ ] Day view shows events at correct times
- [ ] Drag-drop updates times correctly
- [ ] Current time indicator appears
- [ ] Recurring tasks expand properly
- [ ] Milestone filter works

### 🔍 Kanban Board
- [ ] All three columns render
- [ ] Task counts are accurate
- [ ] Drag between columns works
- [ ] Status updates in database
- [ ] Milestone filter works
- [ ] Empty state shows when no tasks

### 🔍 UI/UX
- [ ] Dark mode theme applied
- [ ] Responsive on mobile
- [ ] Sidebar collapsible
- [ ] Forms validate properly
- [ ] Error messages clear
- [ ] Success messages appear
- [ ] Animations smooth

## Performance Checks

### ⚡ Load Times
- [ ] Initial page load < 3 seconds
- [ ] Dashboard data loads quickly
- [ ] Calendar views render smoothly
- [ ] Drag operations responsive
- [ ] Form submissions instant

### ⚡ Data Efficiency
- [ ] No unnecessary API calls
- [ ] Queries cached properly
- [ ] Optimistic updates work
- [ ] Only fetches needed date range
- [ ] Filters work client-side when possible

## Browser Testing

### 🌐 Recommended Browsers
- [ ] Chrome/Chromium (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

### 📱 Device Testing
- [ ] Desktop (1920x1080)
- [ ] Laptop (1366x768)
- [ ] Tablet (768x1024)
- [ ] Mobile (375x667)

## Database Verification

### 🗄️ Supabase Console Checks
1. Open Supabase dashboard
2. Go to Table Editor
3. Check `goals` table → Should see created goals
4. Check `milestones` table → Should see created milestones
5. Check `tasks` table → Should see created tasks
6. Verify `start_time` and `end_time` stored as UTC timestamps
7. Check `profiles` table → Should see your profile
8. Try to view another user's data → Should fail (RLS)

### 🔒 Security Checks
1. Try accessing API without authentication → Should fail
2. Try creating task for another user's milestone → Should fail
3. Check browser console for no exposed secrets
4. Verify RLS policies block unauthorized access

## Known Limitations (Future Enhancements)

- ⏭️ Can't edit single instance of recurring task (edit all or none)
- ⏭️ Settings page not yet implemented (schema ready)
- ⏭️ Focus mode placeholder
- ⏭️ Analytics placeholder
- ⏭️ Knowledge graph placeholder
- ⏭️ No email notifications (yet)
- ⏭️ No task attachments (yet)
- ⏭️ No task comments/notes (yet)

## Debugging Tips

### 🐛 If tasks don't appear:
1. Check browser console for errors
2. Verify you created a goal first
3. Verify you created a milestone in the goal
4. Check Supabase table editor
5. Verify RLS policies are correct

### 🐛 If drag-drop doesn't work:
1. Check browser console for errors
2. Verify @dnd-kit packages installed
3. Try refreshing the page
4. Check if event has start_time set
5. Verify droppable zones rendering

### 🐛 If calendar events missing:
1. Check if tasks have start_time or due_date
2. Verify date range includes the event date
3. Check milestone filter (might be filtering out)
4. Verify recurring tasks have valid recurrence_end_date
5. Check browser console for expansion errors

### 🐛 If authentication fails:
1. Check Supabase project URL in .env
2. Verify Supabase anon key in .env
3. Check Supabase dashboard → Authentication → Users
4. Verify email confirmation disabled in Supabase
5. Check browser console for auth errors

## Success Criteria

✅ All CRUD operations work (Create, Read, Update, Delete)
✅ Drag-and-drop functional in Kanban and Calendar
✅ Recurring tasks expand properly
✅ Milestone filtering works
✅ Data persists correctly
✅ UI responsive and smooth
✅ Security (RLS) working properly
✅ No console errors
✅ Build completes successfully

---

## Quick Demo Script (5 minutes)

```
1. Register account (30 sec)
2. Create goal "Q1 Objectives" (20 sec)
3. Create milestone "January Targets" (20 sec)
4. Create 3 tasks with different priorities (1 min)
5. Go to Kanban board, drag one task to IN_PROGRESS (20 sec)
6. Go to Calendar Week view (10 sec)
7. Drag a task to different time slot (20 sec)
8. Filter calendar by milestone (20 sec)
9. Create recurring daily task (40 sec)
10. View in Calendar Week to see recurring instances (20 sec)
11. Go to Dashboard to see progress (20 sec)
```

**Total time**: ~5 minutes for complete feature demonstration

---

**Testing Status**: Ready for comprehensive testing
**Last Updated**: January 4, 2026
