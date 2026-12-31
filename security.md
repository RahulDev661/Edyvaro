Security
Protections in place
Risk	Protection
Bad or malicious input	Server-side validation; only allowed fields are saved
SQL injection	Parameterized queries
Script injection in cards	Data is inserted with textContent
Unsafe portfolio links	Only http and https accepted
Spam applications	5 attempts per 15 minutes per IP
Oversized requests	JSON body limited to 10 KB
Common header attacks	Helmet on the API
Other websites calling the API from a browser	CORS allow-list
Unauthorised data changes	x-admin-key on create, update and delete
Duplicate applications	Unique internship and email pair

The admin key is stored in an environment variable, not in the code. CORS does not stop tools such as curl, so it is not authentication.

Known limits
One shared admin key; no user accounts or roles.
No email verification, so someone could apply with another person's address.
Rate limit counts reset when the server restarts.
Applicant data is stored unencrypted by the app. Use test data only.
SQLite data on the free Render plan is lost on restart or redeploy.
Helmet covers the API only, not the frontend pages on Vercel.