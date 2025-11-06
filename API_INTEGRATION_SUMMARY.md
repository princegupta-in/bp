# API Integration Summary

This document summarizes all the backend API endpoints and their integration with the frontend.

## Backend API Endpoints

### Base URL
- Default: `http://localhost:5000/api`
- Configurable via environment variable: `VITE_API_URL`

### Authentication Endpoints (`/api/auth`)

1. **POST /api/auth/register**
   - Register new user (patient or doctor)
   - Integrated in: `PatientRegistration.tsx`, `DoctorRegistration.tsx`
   - Returns: token, user ID, email, role

2. **POST /api/auth/login**
   - Login user
   - Integrated in: `Login.tsx`
   - Returns: token, user ID, email, role, fullName

3. **GET /api/auth/me**
   - Get current authenticated user
   - Integrated in: `App.tsx` (auto-login check)

### BP Readings Endpoints (`/api/bp-readings`)

1. **POST /api/bp-readings**
   - Create new BP reading
   - Integrated in: `BPEntry.tsx`
   - Body: { systolic, diastolic, heartRate, source?, notes? }

2. **GET /api/bp-readings**
   - Get all BP readings (with optional filters)
   - Integrated in: `MedicalHistory.tsx`, `Profile.tsx` (via trend endpoint)
   - Query params: startDate?, endDate?, limit?, patientId?

3. **GET /api/bp-readings/:id**
   - Get single BP reading
   - Available for future use

4. **PUT /api/bp-readings/:id**
   - Update BP reading
   - Available for future use

5. **DELETE /api/bp-readings/:id**
   - Delete BP reading
   - Available for future use

6. **GET /api/bp-readings/trend**
   - Get last 30 days BP trend and classification
   - Integrated in: `MedicalHistory.tsx`, `Profile.tsx`
   - Query params: patientId? (for doctors)

### Chatbot Endpoints (`/api/chatbot`)

1. **POST /api/chatbot/message**
   - Send message to chatbot and get AI response
   - Integrated in: `Chatbot.tsx`
   - Body: { message }

2. **GET /api/chatbot/history**
   - Get chat history for current patient
   - Integrated in: `Chatbot.tsx` (loads on mount)
   - Query params: limit?

3. **DELETE /api/chatbot/history**
   - Clear chat history
   - Available for future use

### Medical History Endpoints (`/api/medical-history`)

1. **POST /api/medical-history**
   - Create new medical record
   - Available for future use
   - Body: { type, title, description, status?, date? }

2. **GET /api/medical-history**
   - Get all medical records
   - Available for future use
   - Query params: type?, status?, patientId?

3. **GET /api/medical-history/:id**
   - Get single medical record
   - Available for future use

4. **PUT /api/medical-history/:id**
   - Update medical record
   - Available for future use

5. **DELETE /api/medical-history/:id**
   - Delete medical record
   - Available for future use

### Recommendations Endpoints (`/api/recommendations`)

1. **POST /api/recommendations/generate**
   - Generate new AI recommendation for patient
   - Integrated in: `BPEntry.tsx`
   - Body: { assignedDoctorIds? }

2. **GET /api/recommendations**
   - Get recommendations (for patient or doctor)
   - Integrated in: `AdviceHistory.tsx` (ready for integration)
   - Query params: status?, patientId?, assignedToMe?, limit?

3. **GET /api/recommendations/pending**
   - Get pending recommendations (for doctor dashboard)
   - Integrated in: `ReviewAdvice.tsx` (ready for integration)

4. **GET /api/recommendations/:id**
   - Get single recommendation
   - Available for future use

5. **PUT /api/recommendations/:id/approve**
   - Approve a recommendation
   - Integrated in: `ReviewAdvice.tsx` (ready for integration)
   - Body: { doctorNotes? }

6. **PUT /api/recommendations/:id/reject**
   - Reject a recommendation
   - Integrated in: `ReviewAdvice.tsx` (ready for integration)
   - Body: { doctorNotes }

7. **PUT /api/recommendations/:id/modify**
   - Approve with modifications
   - Integrated in: `ReviewAdvice.tsx` (ready for integration)
   - Body: { doctorNotes, medications? }

8. **POST /api/recommendations/:id/assign**
   - Assign recommendation to approved doctors
   - Integrated in: `BPEntry.tsx`
   - Body: { doctorIds }

9. **PUT /api/recommendations/:id/select-medications**
   - Patient selects affordable meds subset
   - Available for future use
   - Body: { selectedMedications, doctorIds? }

### Users Endpoints (`/api/users`)

1. **GET /api/users/me**
   - Get current user profile
   - Integrated in: `Profile.tsx` (ready for integration)

2. **PUT /api/users/me**
   - Update current user profile
   - Integrated in: `Profile.tsx` (ready for integration)
   - Body: { ...userData }

3. **GET /api/users/patients**
   - Get all patients (for doctor dashboard)
   - Available for future use

4. **GET /api/users/patients/:id**
   - Get patient details (for doctor)
   - Available for future use

5. **POST /api/users/doctor-requests**
   - Patient requests to link with up to 4 doctors
   - Available for future use
   - Body: { doctorIds }

6. **GET /api/users/my-doctors**
   - Patient views approved doctors and request statuses
   - Integrated in: `BPEntry.tsx`, `App.tsx`
   - Returns: { approved, requested, declined }

### Doctor Dashboard Endpoints (`/api/doctor-dashboard`)

1. **GET /api/doctor-dashboard/stats**
   - Get dashboard statistics
   - Available for future use
   - Returns: { pendingReviews, approvedToday, modifiedToday, totalPatients }

2. **GET /api/doctor-dashboard/patient-overview/:patientId**
   - Get comprehensive patient overview
   - Integrated in: `AssignedPatients.tsx` (ready for integration)
   - Returns: { patient, bpStats, recommendations }

3. **GET /api/doctor-dashboard/requests**
   - View incoming patient link requests
   - Integrated in: `PatientRequests.tsx` (ready for integration)

4. **PUT /api/doctor-dashboard/requests/:id/accept**
   - Accept a patient link request
   - Integrated in: `PatientRequests.tsx` (ready for integration)

5. **PUT /api/doctor-dashboard/requests/:id/decline**
   - Decline a patient link request
   - Integrated in: `PatientRequests.tsx` (ready for integration)

6. **GET /api/doctor-dashboard/assigned-patients**
   - List patients with approved link to this doctor
   - Integrated in: `AssignedPatients.tsx` (ready for integration)

### Health Check

- **GET /api/health**
  - Health check endpoint
  - Available for future use

## Frontend Services

### API Service (`frontend/src/services/api.ts`)
- Centralized API client with authentication token handling
- All API endpoints organized by feature (authAPI, bpReadingsAPI, chatbotAPI, etc.)
- Automatic token injection from localStorage
- Error handling and response parsing

### Auth Service (`frontend/src/services/auth.ts`)
- Token management (set, get, remove)
- User data management (set, get, remove)
- Authentication state checking
- Login/logout helpers

## Integration Status

### ✅ Fully Integrated
- Authentication (register, login, auto-login)
- BP Readings (create, get trend)
- Chatbot (send message, get history)
- Recommendations (generate, assign)

### 🔄 Ready for Integration (API calls prepared, UI needs updates)
- Recommendations (get all, approve, reject, modify)
- Medical History (all CRUD operations)
- User Profile (get, update)
- Doctor Dashboard (stats, patient overview, requests, assigned patients)
- Advice History (display recommendations)

### 📝 Notes

1. **Token Storage**: All tokens are stored in localStorage and automatically included in API requests
2. **Error Handling**: All API calls include try-catch blocks with user-friendly error messages
3. **Loading States**: Components show loading indicators during API calls
4. **Auto-login**: App checks for existing token on mount and restores session
5. **Doctor Selection**: Patients can select doctors during registration or after (via profile)

## Environment Variables

Create a `.env` file in the frontend directory:

```
VITE_API_URL=http://localhost:5000/api
```

## Next Steps

1. Update remaining components to use API calls:
   - `AdviceHistory.tsx` - Fetch recommendations
   - `MedicalHistory.tsx` - Fetch and manage medical records
   - `Profile.tsx` - Fetch and update user profile
   - `ReviewAdvice.tsx` - Fetch pending recommendations and handle approvals
   - `PatientRequests.tsx` - Fetch and handle patient requests
   - `AssignedPatients.tsx` - Fetch assigned patients

2. Add error boundaries for better error handling
3. Add loading skeletons for better UX
4. Add toast notifications for success/error messages
5. Implement refresh token mechanism if needed

