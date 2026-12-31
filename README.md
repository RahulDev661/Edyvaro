# Internship board upto Assignmnet 3

Frontend: HTML, CSS, JavaScript
Backend: Node.js, Express
Database: SQLite (better-sqlite3)


A responsive, accessible internship board for a fictional organisation, built with HTML, CSS and plain JavaScript.
Next in this 

Set up SQLite with better-sqlite3.
Set up the Express server.
Separated database code (db.js) from routes (index.js).
Added list, detail, create, update and delete endpoints.
Added pagination, input validation and consistent error responses.
Connected the frontend to the API with fetch, using CORS.
## Live demo

- URL: https://github.com/RahulDev661/Edyvaro
- Two-minute walkthrough: https://edyvaro.vercel.app


Backend-https://edyvaro.onrender.com/
frontend - https://edyvaro-frontend.vercel.app/


Problems
________________________________________________

Frontend Started but was not functing due to backeend serviceas are blocked by chrome cors, 
For its Solution: Deployed the backend on render then it started


Loading/Failure: Implemented loading, empty, success, and error states with retry button on internship list fetch.

Validation: Same rules validated on client for instant feedback and re-validated on server as source of truth, with field-wise error messages and duplicate checks in DB.

Security: Helmet for secure headers, express-rate-limit for API/auth endpoints, 10kb JSON limit, and all SQLite queries parameterized with ? placeholders.