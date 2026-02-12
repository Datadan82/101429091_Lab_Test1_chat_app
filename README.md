ScreenShots:
1. Server and Database Running

Shows MongoDB running and accepting connections

Shows Node.js server running on port 3000

Confirms backend and database are active

2. User Signup Page

Displays the styled signup page

Shows successful user registration

Confirms users can be created and stored

3. Login Page

Shows login form UI

Demonstrates successful login redirect to chat page

4. Chat Interface Layout

Shows updated chat UI layout

Displays room list, chat area, and controls

Confirms improved spacing and styling

5. Room Join Status

Shows user joining a chat room

Status indicator updates to show active room

Confirms room join logic works

6. Real-Time Group Chat

Two browser windows logged in as different users

Same room joined

Messages appear instantly in both windows

Confirms Socket.IO real-time messaging

7. Room Isolation

Users in different rooms

Message sent in one room does not appear in another

Confirms room-based broadcasting works

8. Typing Indicator

Shows live typing indicator when another user is typing

Confirms socket typing event works

9. Private Messaging

Shows private message labeled as PM

Message only appears for the intended recipient

Confirms private socket routing works

10. Database Message Storage

Browser opened to debug API endpoints:

/api/debug/users

/api/debug/groupmessages

/api/debug/privatemessages

Screenshots show stored records in MongoDB

Confirms message persistence

11. Logout Behavior

Shows logout action

localStorage cleared

User redirected to login page

Confirms session cleanup
