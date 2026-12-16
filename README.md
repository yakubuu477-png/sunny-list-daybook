# Sunny List Daybook

Build a complete, production-ready To-Do List web application for the ATF AI Challenge Cohort 2 Warmup Exercise.



TECH STACK:



- React and TypeScript.

- Tailwind CSS.

- Supabase for authentication and PostgreSQL database.

- Supabase Row Level Security (RLS) for strict user data isolation.



CORE REQUIREMENTS:



1. AUTHENTICATION



- User registration with email and password.

- User login and logout.

- Persistent authentication sessions.

- Protected application routes.

- Redirect signed-out users to login.

- Clear validation and error messages.



2. LIST MANAGEMENT



- Create a list with a name.

- Rename an existing list.

- Delete a list with a confirmation dialog.

- Display all lists belonging to the authenticated user only.



3. TASK MANAGEMENT



- Add tasks to a list.

- Edit task descriptions.

- Mark tasks as completed or incomplete.

- Display completed tasks differently using strikethrough.

- Delete tasks.

- Show the number of incomplete tasks in each list.



4. DATABASE AND SECURITY



- Store all lists and tasks in Supabase PostgreSQL.

- Associate every list with its authenticated user ID.

- Ensure tasks can only be accessed by their list owner.

- Implement and enable RLS policies for every relevant table.

- Prevent users from viewing or modifying other users' data, including through direct API requests.

- Never expose service-role keys or passwords.



5. DESIGN



- Clean, modern, professional interface.

- Fully responsive on mobile and desktop.

- Simple navigation and intuitive user experience.

- Include loading, empty, success and error states.

- Use accessible buttons and form labels.



IMPORTANT:

First inspect the connected Supabase integration. Set up the database schema, authentication and RLS policies correctly. Do not use localStorage as the primary database.



Do not claim that authentication or database functionality works until it has been implemented and tested.



Prioritize all required features in the ATF Warmup PDF. Do not spend time on optional features yet.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://sunny-list-daybook.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/0210ee1b-056f-4d78-9b57-67cebfda932a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
