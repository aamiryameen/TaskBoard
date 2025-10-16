# TaskBoard App

## Quick Start Guide

Follow these steps to get TaskBoard up and running:

### 1. Install Dependencies


yarn or npm install
```

If you're on Mac and want to run on iOS:
```bash
cd ios && pod install && cd ..
```

### 2. Start the Mock API Server

**IMPORTANT:** The API server must be running before you launch the app.

Open a new terminal window and run:

npm or yarn run api
```

Keep this terminal open. The server will run on http://localhost:3000

You should see output like:
```
JSON Server started on PORT :3000
```

### 3. Configure API URL for Physical Devices (Optional)

If you're testing on a physical device, update the API URL:

**File:** `src/services/api.ts`

Replace:
```typescript
const API_BASE_URL = 'http://localhost:3000';
```

With your computer's local IP address:
```typescript
const API_BASE_URL = 'http://YOUR_LOCAL_IP:3000';
```

For example:
- **iOS Simulator:** Use `http://localhost:3000` (default)
- **Android Emulator:** Use `http://10.0.2.2:3000`
- **Physical Device:** Use `http://192.168.1.100:3000` (your actual IP)


```

### 5. Run the App

#### For iOS (Mac only):
In a third terminal:
```bash
npm or yarn run ios
```


#### For Android:
Make sure you have an Android emulator running or a device connected, then:
```bash
npm or yarn run android
```

## Testing the App

### Login
Use these demo credentials:
- **Email:** demo@taskboard.com
- **Password:** password123

### Features to Test

1. **Authentication**
   - Try invalid credentials (should show error)
   - Login with demo credentials
   - Logout and login again (session should persist)

2. **Theme Toggle**
   - Tap the moon/sun icon in the top right to switch themes
   - Close and reopen the app (theme preference should persist)

3. **Task List**
   - See the list of existing tasks
   - Pull down to refresh
   - Scroll to load more tasks (pagination)
   - Tap on filter buttons (All, Pending, Completed)

4. **Create Task**
   - Tap "Add New Task" button
   - Fill in title and description
   - Try submitting with empty fields (should show validation errors)
   - Create a valid task

5. **View Task Details**
   - Tap on any task card
   - View full task details
   - Toggle completion status
   - Note the timestamps

6. **Edit Task**
   - From task detail screen, tap "Edit"
   - Modify the title or description
   - Save changes

7. **Delete Task**
   - From task detail screen, tap "Delete"
   - Confirm deletion
   - Task should be removed from the list

## Running Tests

The project includes unit tests for components, validation logic, and API services.

### Run all tests:
```bash
npm test
```

### Run tests in watch mode:
```bash
npm test -- --watch
```

### Run tests with coverage:
```bash
npm test -- --coverage
```

### Test Files:
- `__tests__/components/Button.test.tsx` - Button press test

#

