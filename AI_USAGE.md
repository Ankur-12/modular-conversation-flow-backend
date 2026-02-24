# AI Usage Documentation

## 1. AI Tools Used

- ChatGPT (for architecture discussion and defensive design refinement)

No code was blindly copied without review or modification.

---

## 2. How AI Was Used

AI was used primarily during the design and planning phase to:

- Brainstorm possible data modeling approaches
- Compare single global user state vs per-module state designs
- Validate handling of checkpoint behavior
- Identify defensive edge cases
- Review controller-level logic for robustness

The AI served as a design assistant rather than a code generator.

---

## 3. Architectural Decisions Reviewed with AI

During development, I explored two main approaches:

### Approach A: Single UserState per user
This approach tracked only one active module at a time.

Issue:
- Switching modules would overwrite previous state.
- Returning to a previously visited module would lose progress.

### Approach B: Per-Module UserModuleState (Chosen)

Each (userId + moduleId) pair maintains independent state.

Advantages:
- Supports multiple module switching.
- Allows safe re-entry into previously visited modules.
- Avoids state overwriting.
- Matches assignment requirement of handling module switching and re-entry.

This approach was selected after comparing tradeoffs.

---

## 4. What Was Modified from AI Suggestions

- Reworked state model to ensure per-module tracking.
- Added ObjectId format validation before DB queries.
- Added module mismatch defensive checks.
- Standardized API response structure.
- Improved error handling for broken references.
- Ensured checkpoint logic clears only module context, not history.
- Strengthened deep link handling to always return latest valid state.

AI suggestions were refined to improve defensive design and architectural clarity.

---

## 5. What AI Got Wrong or Required Adjustment

- Initial suggestion used a single state model, which did not fully support returning to previously visited modules.
- Error handling did not initially validate ObjectId format before DB operations.
- Deep link handling required strengthening to prevent outdated flow re-entry.

These were corrected during manual review and implementation.

---

## 6. How Correctness Was Verified

Manual validation was performed using Postman:

- Started module flows for multiple users
- Tested branching between modules
- Verified checkpoint resets
- Tested back navigation behavior
- Attempted invalid option submissions
- Sent malformed ObjectIds to test defensive handling
- Tested resume endpoint with valid and invalid states
- Verified history integrity after multiple transitions

All flows were tested locally using seeded data.

---

## 7. Reflection

AI was used as a reasoning assistant, not as a replacement for understanding.

The final architecture, validation logic, and defensive safeguards were manually reviewed and refined to ensure correctness and alignment with assignment requirements.