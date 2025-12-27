---
description: How to deploy the PMP Portal to Vercel
---

# Deploying PMP Portal to Vercel

Vercel is the easiest way to deploy a Vite+React application for free.

## Option 1: Drag and Drop (Easiest)

1.  Run the build command locally to create the production files:
    ```bash
    npm run build
    ```
    This will create a `dist` folder in your project directory.

2.  Go to [https://vercel.com/new](https://vercel.com/new) (Sign up if you haven't).
3.  Drag and drop the `dist` folder into the deployment area.
4.  Vercel will give you a live URL immediately.

## Option 2: Git Integration (Recommended for updates)

1.  Push your code to a GitHub repository (if you haven't already).
    *   Create a repo on GitHub.
    *   Run:
        ```bash
        git remote add origin <your-repo-url>
        git add .
        git commit -m "Ready for deploy"
        git push -u origin main
        ```

2.  Go to [https://vercel.com/new](https://vercel.com/new).
3.  Select your GitHub repository.
4.  Vercel detects `Vite` automatically.
5.  Click **Deploy**.

## Option 3: Command Line (Vercel CLI)

1.  Install Vercel CLI globally:
    ```bash
    npm i -g vercel
    ```
2.  Run deploy:
    ```bash
    vercel
    ```
3.  Follow the prompts (logging in, accepting defaults).

## Notes
- Ensure your `dist` folder is NOT in `.gitignore` if you use Option 1, but usually `dist` IS ignored for Option 2 (Vercel builds it for you).
- Access the link provided by Vercel on your mobile device.
