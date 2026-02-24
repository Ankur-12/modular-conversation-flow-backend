# Modular Conversation Flow Backend

## 1. Introduction

This project implements a modular conversation flow backend system.

The system allows users to navigate through structured question flows where:

- Each module contains multiple questions
- Each question contains multiple selectable options
- Each option determines the next question or module
- Users may switch modules dynamically
- Users may re-enter the flow via deep links
- Certain questions act as checkpoints
- Complete conversation history is preserved
- Active user state is maintained separately from history
- Defensive validation ensures flow integrity

The implementation prioritizes correctness, clean state separation, and defensive backend design.

---

## 2. Core Requirements Addressed

This implementation satisfies the following functional expectations:

✔ A user can start a module and begin answering questions  
✔ Each question presents options that determine the next step  
✔ Options can move within the same module or switch to another module  
✔ System maintains complete conversation history  
✔ System maintains active per-module user state  
✔ Checkpoint questions reset module context without deleting history  
✔ Deep link resume returns the latest valid state  
✔ Defensive handling for invalid options and broken flows  
✔ Bonus: Back navigation within module context  

---

## 3. Technology Stack

- Node.js
- Express.js
- MongoDB
- Mongoose

MongoDB was selected due to its flexible document model, which is well-suited for hierarchical and branching question flows.

---

## 4. Architecture Overview

The system strictly separates:

### 4.1 Active State
Collection: `UserModuleState`

Stores:

- userId
- moduleId
- currentQuestionId
- moduleContextStack

This tracks where the user currently is within a specific module.

Each state is uniquely identified by:

(userId + moduleId)

This allows:

- Switching between modules
- Returning to previously visited modules
- Independent progress tracking
- No overwriting of other module states

---

### 4.2 Conversation History
Collection: `ConversationHistory`

Append-only log storing:

- userId
- moduleId
- questionId
- optionId
- timestamp

This history:

- Is never modified
- Is never deleted
- Preserves full audit trail
- Remains unaffected by checkpoint resets

---

### 4.3 Flow Structure

Collections:

- Module
- Question
- Option

Each Option can contain:

- nextQuestionId (same module)
OR
- nextModuleId (switch module)

Never both.

This constraint is validated at schema level.

---

## 5. State vs History Separation

This is the most critical design decision.

Active state is dynamic and can change frequently.

Conversation history is immutable and must never be altered.

Checkpoint behavior resets only the state context, not the history.

This separation ensures:

- Safe recovery
- Flow isolation
- Audit integrity
- Debug capability

---

## 6. Checkpoint Logic

If a question has:

isCheckpoint: true

Then:

- moduleContextStack is cleared
- ConversationHistory remains untouched
- User cannot navigate back beyond this point

This ensures old context does not affect future flow decisions while preserving historical data.

---

## 7. Module Switching

When an option contains nextModuleId:

- The system creates or resumes a UserModuleState for that module
- Resets context stack
- Loads first question of new module
- Preserves previous module state

This allows:

- Multiple module transitions
- Re-entry into old modules
- Independent state continuity

---

## 8. Deep Link Resume Handling

Endpoint: `/api/flow/resume`

Behavior:

- Fetches active state for user + module
- Returns the latest valid question
- Prevents outdated or invalid question links
- Maintains flow consistency

This ensures safe re-entry via notifications or old links.

---

## 9. Defensive Backend Design

The system validates:

- Invalid ObjectId formats before DB queries
- Option belongs to current question
- Question belongs to module
- Broken question references
- Broken module references
- Back navigation beyond stack
- Resume without active state
- Module mismatch tampering

All errors return structured and clean HTTP responses.

---

## 10. API Endpoints

### Start Module

POST /api/flow/start

Request:

{
  "userId": "user1",
  "moduleId": "MODULE_OBJECT_ID"
}

---

### Answer Question

POST /api/flow/answer

Request:

{
  "userId": "user1",
  "moduleId": "MODULE_OBJECT_ID",
  "optionId": "OPTION_OBJECT_ID"
}

---

### Resume Flow

GET /api/flow/resume?userId=user1&moduleId=MODULE_OBJECT_ID

---

### Go Back (Bonus)

POST /api/flow/back

Request:

{
  "userId": "user1",
  "moduleId": "MODULE_OBJECT_ID"
}

---

## 11. Setup Instructions

1. Clone repository
2. Install dependencies

npm install

3. Create .env file

MONGO_URI=mongodb://127.0.0.1:27017/conversation-flow  
PORT=5000

4. Seed database

node seed.js

5. Start server

npm run dev

---

## 12. Database Seeding

The seed script creates:

- 2 modules
- Multiple branching questions
- Checkpoint example
- Module switching example
- Flow completion example

This allows full validation of:

- State updates
- Checkpoint resets
- Module switching
- Back navigation
- Defensive validations

---

## 13. Design Tradeoffs

- Per-module state chosen over global user state to avoid overwriting context
- Append-only history ensures immutability
- MongoDB chosen for flexible branching model
- Defensive validations done prior to database operations where possible
- Clean separation between structural data and operational state

---

## 14. Scalability Considerations

Potential improvements:

- Transaction support for atomic updates
- Flow versioning
- Authentication layer
- Circular reference detection
- Rate limiting
- Automated test suite
- Analytics aggregation on history

---

## 15. Conclusion

This implementation focuses on:

- Correct state management
- Defensive engineering
- Clean modular design
- Separation of state and history
- Extensibility
- Production-readiness mindset

The system safely manages dynamic conversation flows while preserving full historical traceability.