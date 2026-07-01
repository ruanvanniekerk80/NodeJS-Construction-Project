That's exactly how it works. Think of a GitHub repository as a shared project stored in the cloud. Everyone works on their own copy of the project locally, and GitHub keeps everyone's work synchronized.

Here's a typical workflow.

Scenario 1: You create the repository (most common)
Step 1: You create a repository

On GitHub you create something like:

movie-library-app

It belongs to your account.

Step 2: Invite your teammate

Go to:

Repository
    ↓
Settings
    ↓
Collaborators
    ↓
Add people

Enter their GitHub username and send the invitation.

They accept it.

Now they have permission to push code directly to your repository.

Step 3: They clone the repository

On their computer they run:

git clone https://github.com/YourUsername/movie-library-app.git

Now they have the exact same project on their PC.

Your folder:

movie-library-app

Their folder:

movie-library-app

Both are connected to the same GitHub repository.

Step 4: Everyone works locally

Suppose you're building a React app.

You decide to build:

Navbar
Login

Your teammate builds:

Movie Cards
Search Bar

You both work independently on your own machines.

Step 5: Push your work

You:

git add .
git commit -m "Added login page"
git push

Your changes are now on GitHub.

Step 6: Your teammate pulls your changes

Before they continue working:

git pull

Now they receive your login page.

Likewise, when they push their work, you simply run:

git pull

to receive their changes.

Visual overview
          GitHub Repository
                 ▲
         push          push
          │              │
          │              │
    Your Computer   Teammate's Computer
          │              │
         pull          pull
          ▼              ▼

GitHub acts as the central hub between everyone's local copies.

What if both people edit the same file?

Suppose both of you edit:

App.js

You change line 20.

Your teammate changes line 80.

Git can usually merge these automatically.

If you both edit the exact same line, Git reports a merge conflict.

For example:

You changed:

const title = "Movie App";

Your teammate changed:

const title = "Film Library";

Git doesn't know which version to keep, so it asks you to resolve the conflict manually.

Best practice: Use branches

Professional teams rarely work directly on the main branch.

Instead:

main
│
├── login-feature
├── search-feature
├── navbar-feature
└── api-feature

For example:

You create:

git checkout -b login-feature

Your teammate creates:

git checkout -b api-feature

When a feature is complete:

Push the branch.
Open a Pull Request (PR).
Teammates review the code.
Merge it into main.

This keeps the main branch stable and makes collaboration much safer.

What if you're just two students?

If it's just the two of you, a simple workflow works well:

You create the repository.
Invite your teammate as a collaborator.
Both clone the repository.
Each creates a feature branch for their work.
Push changes regularly.
Pull before starting new work.
Merge completed features into main.

Even for small college projects, this is excellent practice because it's the same workflow used in many software teams.

Some commands you'll use frequently
# Clone the project (only once)
git clone <repo-url>

# See current changes
git status

# Download teammates' changes
git pull

# Stage files
git add .

# Commit changes
git commit -m "Added movie search"

# Upload changes
git push

# Create and switch to a new branch
git checkout -b feature-name

# Switch branches
git checkout main
A recommendation for your projects

Since I know you've been building React, Django, and full-stack projects for your portfolio, I'd recommend getting comfortable with the feature branch + pull request workflow now, even when working with just one teammate. It mirrors how many companies collaborate, gives you experience resolving merge conflicts, and looks good when discussing your Git experience in interviews.

If you'd like, I can also walk you through a complete example where you and a teammate build a React project together from start to finish, showing every Git command each person runs and what happens on GitHub at each step.

Perfect! You're actually at exactly the right place, and everything looks correct. 👍

From your screenshot I can see:

✅ The repository has been created.
✅ You have invited ArnoMostert27.
✅ The invitation has been sent successfully.
⏳ It is currently awaiting Arno's response.

The important line is:

Awaiting ArnoMostert27's response

and

Pending Invite

That means GitHub is simply waiting for your colleague to accept the invitation.

What happens next?
1. Your colleague accepts the invitation

He'll either:

receive an email from GitHub
or see a notification (bell icon) on GitHub.

Once he clicks Accept, your screen will change from:

Pending Invite

to something like:

Write

or

Admin

depending on the permissions.

2. The repository appears on his GitHub

Once accepted, he'll see your repository under his repositories (or at least under repositories he has access to).

So if your repo is:

NodeJS-Construction-Project

he'll now see that repository on his GitHub account.

He does not need to create another repository.

There is only one repository, shared between both of you.

3. He clones YOUR repository

On his computer he runs something like:

git clone https://github.com/ruanvanniekerk80/NodeJS-Construction-Project.git

Now he has the exact same project on his PC.

After that...

Let's say you have this structure:

NodeJS-Construction-Project/

├── index.html
├── styles.css
├── script.js
└── README.md

Both of you now have identical copies.

Example workflow
You

Add a login page.

git add .
git commit -m "Added login page"
git push
Arno

Before he starts coding:

git pull

He immediately receives your login page.

Arno adds a dashboard
git add .
git commit -m "Added dashboard"
git push
You

Simply run

git pull

and you'll receive his work.

I would recommend one extra thing

Since this is a college project, I'd recommend that both of you don't work directly on main.

Instead:

main
├── ruan-feature
└── arno-feature

For example:

You:

git checkout -b ruan-feature

Arno:

git checkout -b arno-feature

This greatly reduces the chance of merge conflicts and is the workflow used by most professional development teams.

From your screenshot

Everything is set up correctly. The only thing left is for Arno to accept the invitation.

Once he accepts:

✅ The repository will appear on his GitHub.
✅ He can clone it to his computer.
✅ Both of you can start working on the same project.

Since you're starting to collaborate on GitHub, I can also show you a professional team workflow (using feature branches and Pull Requests) that will make your project look much more like real industry practice. It's straightforward to learn and excellent experience for internships and job interviews.

I have a readme file that I want the both of us to see, can I create that readme file directly in github, or would it be best to create it in vscode, and the push it to github

For your situation, I would recommend creating the README in VS Code and then pushing it to GitHub.

Here's why.

Option 1: Create it in VS Code (Recommended ✅)

Since you're already developing the project locally, your README becomes part of the project.

Your folder would look something like this:

NodeJS-Construction-Project/
│
├── README.md
├── package.json
├── server.js
├── public/
└── ...

You edit it like any other file.

Then simply commit and push:

git add README.md
git commit -m "Added project README"
git push

As soon as you push it:

✅ It appears on GitHub.
✅ Your colleague gets it the next time they run git pull.
✅ Everyone always has the latest version.

This also means the README is version-controlled, so if someone changes it later, Git keeps a history of those changes.

Option 2: Create it directly on GitHub

GitHub lets you create or edit a README in the browser.

This is perfectly fine if:

the repository is brand new
you're fixing a typo
you're making a quick documentation update
you don't have your development machine available

However, if you've already cloned the repository and are working locally, it can complicate things slightly.

For example:

You create the README on GitHub.

Meanwhile, your local repository doesn't have that file yet.

The next time you work, you'll need to:

git pull

before continuing so your local copy matches GitHub.

It's not difficult, but it introduces an extra synchronization step.

What I'd recommend for your project

Since this is a Node.js project that both you and Arno will be working on, I'd do everything from VS Code:

✅ Create the README in VS Code.
✅ Commit it.
✅ Push it.
✅ Let GitHub display it automatically.

This keeps GitHub as the central repository and VS Code as your main editing environment, which is how most professional teams work.

A small tip

I actually recommend making the README one of the first files in the project. Include sections like:

# NodeJS Construction Project

## Team Members
- Ruan van Niekerk
- Arno Mostert

## Project Description

## Features

## Technologies Used

## Installation

## Running the Project

## Folder Structure

## Git Workflow

## Future Improvements

Since I know you're building your portfolio and applying for developer roles, a well-written README is something recruiters and lecturers often notice. It makes your projects look much more polished and professional.