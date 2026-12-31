5
## API

| # | Test | Expected |
|---|---|---|---|---|
| 1 | GET /health | 200, database ok 
| 2 | GET /internships?page=1&limit=2 | 200, 2 records 
| 3 | GET /internships?page=0 | 400 
| 4 | GET /internships/INT-101 | 200 
| 5 | GET /internships/NO | 404 
| 6 | POST /internships without key | 401 
| 7 | POST /internships with key, valid body | 201 
| 8 | PUT that record with empty title | 400 
| 9 | DELETE that record with key | 200 

## Applications

Restart the local server if you reach the rate limit early.

| # | Test | Expected |
|---|---|---|---|---|
| 10 | Valid application | 201 
| 11 | Same email and internship again | 409 
| 12 | Invalid email | 400 
| 13 | Portfolio `javascript:alert(1)` | 400 
| 14 | Unknown internship ID | 404 
| 15 | Sixth attempt within 15 minutes | 429 

## Frontend and quality

| # | Test | Expected |
|---|---|---|---|---|
| 16 | Cards load | All records shown 
| 17 | Search with no match | Empty message 
| 18 | Backend stopped, then retry | Error, then cards 
| 19 | Keyboard only | Search, apply and close work 
| 20 | 360 px width and 200% zoom | No sideways scroll 
| 21 | Lighthouse accessibility (mobile) | 90 or higher 
| 22 | Lighthouse performance (mobile) | 90 or higher 
| 23 | npm audit | No high or critical issues 

## Issues found and fixed

-