# Part 3.3: Questions

## Technical Questions

**1. If this app had 10,000 employees checking in simultaneously, what would break first? How would you fix it?**

The Database would break first because it can't handle 10,000 people saving data at the exact same time. To fix it, use a Queue (like Redis) to hold the data in a "waiting line" so the database can save them one by one without crashing.

**2. The current JWT implementation has a security issue. What is it and how would you improve it?**

The main issue is that JWTs cannot be cancelled once they are given out (like a key that can't be changed). To fix it, make the keys expire very quickly (short-lived tokens) and keep a "blacklist" of logged-out keys in a fast memory like Redis.

**3. How would you implement offline check-in support? (Employee has no internet, checks in, syncs later)**

I am not sure about this but we can save the check-in data inside the phone's own memory (SQLite) while there is no internet. As soon as the phone find a signal, a background worker will automatically send that saved data to the server.

---

## Theory/Research Questions

**4. Explain the difference between SQL and NoSQL databases. For this Field Force Tracker application, which would you recommend and why? Consider factors like data structure, scaling, and query patterns.**

SQL (PostgreSQL) is better. SQL is like an organized filing cabinet that is great for connecting "Employees" to "Check-ins." It also has a special tool called PostGIS which is the best at calculating map distances and locations.

**5. What is the difference between authentication and authorization? Identify where each is implemented in this codebase.**

Authentication is checking "Who are you?" (like showing your ID card at the door).

Authorization is checking "What are you allowed to do?" (like having a key that only opens the employee room, not the manager's office).

**6. Explain what a race condition is. Can you identify any potential race conditions in this codebase? How would you prevent them?**

A race condition happens when two requests try to update the same thing at the exact same time . We can prevent this by implementing middleware or using Database Constraints
