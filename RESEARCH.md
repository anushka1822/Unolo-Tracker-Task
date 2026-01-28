 # Research: Real-Time Location Tracking Architecture


## 1. Technology Comparison
I have researched on the real-time location tracking architecture and here are the technologies that I considered for comparision
| Technology | How it Works | Pros | Cons | When to Use It |
| :--- | :--- | :--- | :--- | :--- |
| **WebSockets** | A constant connection between client and server as it works on principle that both clients and server can send data without re - requesting and the whole websocket works on HTTP handshake. | this is fast and support two-way (bidirectional) data. | High battery drain; expensive to scale 10k connections. | Best for Live Chat or Multiplayer Games where everyone talks at once. |
| **SSE** | From client there will be only request and from server there will be only response which menas data will be sent only from server to client. | Battery friendly; stateless; auto-reconnects. | One-way only (Server to Dashboard). | Best for Dashboards, Trackers, and Scoreboards. |
| **Long Polling** | This service works the way to get data from server to clients with some protocols like when client will request than server will hold that response for that request for few timestamp and if data came within that time frame then it will give response and if not then it will send empty response and client will again request for the data. | Works on all old networks and firewalls. | High data overhead; laggier feel. | Use only as a fallback for very old systems or strict office firewalls. |


## 2. My Recommendation: Server-Sent Events (SSE)


For Unolo’s Field Force Tracker, I recommend **Server-Sent Events (SSE)**.  As the problem was related to tracker so I have considered main point to be stateful or stateless and budget friendly because working for 10,000 employee it is better to go with pros > cons as every service will have cons but we should consider that service whose cons could be acceptable.


**Why it wins for Unolo:**


*   **Scale (10,000+ Employees):** We have to maintain for 10,000 employee and "stateful" WebSockets would requires massive server memory. SSE is Stateless-friendly, which means our servers don't have to remember every connection. It is much cheaper to scale.
*   **Battery (Saving Energy):** Battery depends on fact that when connection is established it keeps the device awake and WebSockets stay "awake" constantly to send pings and we only need updates every 30 seconds so, SSE allows the phone to rest between updates.
*   **Reliability (Flaky Networks):** Since problem is related to tracker so flaky network is a major concern. Mobile signals drop often. WebSockets break and need complex code to fix. SSE has "Auto-Reconnect" built-in, so the tracker starts working immediately once signal returns.
*   **Cost (Startup Budget):** Keeping the budget in mind we should go with SSE as third-party services charge per connection. SSE is free and works on our existing servers.
*   **Development Time:** It is going to be easy for development team to implement SSE as it uses simple, standard web protocols.


## 3. Trade-offs


Every service has downsides, but for Unolo, the cons of SSE are acceptable for our current needs.


*   **What we sacrifice:** Since SSE is for Bi-directional data transfer, we are losing "Instant Two-Way" talking which means manager can't send messages instantly to the employee. However, we can consider to use Standard HTTP POST for the phone to send data.
*   **What would make me reconsider:** If we ever need a "Live Chat" feature where speed is more important than battery, we would switch to WebSockets.
*   **Scale Break:** If we reach 100,000+ users, the "write" speed to our database might slow down. We would then need a "Buffer" (like Redis) to handle the heavy traffic.


## 4. High-Level Implementation


**Backend Changes**
*   Create an API that receives location "pings" from phones.
*   Use Redis as a temporary "Notice Board." When a phone sends its location, the server "posts" it to Redis.
*   The SSE service "reads" the Redis board and pushes the update to the manager’s dashboard.


**Frontend/Mobile Changes**
*   **Mobile App:** A background task captures GPS every 30 seconds and sends it via a standard HTTP POST (Stateless).
*   **Dashboard:** Use the `EventSource` tool in JavaScript to listen for the server’s "broadcast" and move the dots on the map.


**Infrastructure Needed**
*   **Web Server:** Node.js or similar.
*   **Redis:** To handle the 10,000 updates quickly without crashing the main database.
*   **Database:** (MySQL) to save history for later reports.
